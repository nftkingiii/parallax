// Validator reward assurance and incidents (use cases #45 and #47), from the public beacon API, no key.
// Public beacon nodes keep reward data only for the last epoch or two, so this records every epoch as it finalizes:
//   tsx src/validators.ts watch  [--size 6000] [--epochs N] [--out runs/validators]
//   tsx src/validators.ts report [--buy] [--out runs/validators]
// watch: for a fixed sample of active validators, ideal vs actual attestation rewards per epoch (what each missed
// vote cost, in gwei), plus every proposer slot of the epoch network-wide (missed blocks and their proposers).
// report: lost rewards per validator, incidents, the sample's consensus-layer APR, and (with --buy) Telegraph's
// VALIDATOR_PERFORMANCE_VERIFY answers for the worst validators and two controls, checked before they are compared.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argv, env, exit } from "node:process";
import { Budget } from "./budget.ts";
import { investigate, type Finding } from "./investigate.ts";
import { fetchMiners, ledgerAvailableUsd, signerFromEnv } from "./telegraph.ts";

const args = argv.slice(2);
const mode = args[0];
const opt = (n: string, d?: string) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};
const OUT = opt("out", "runs/validators")!;
const NODES = (env.BEACON_URLS ?? "https://lodestar-mainnet.chainsafe.io,https://ethereum-beacon-api.publicnode.com").split(",");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const GWEI = 1e9;
const EPOCHS_PER_YEAR = (365.25 * 24 * 3600) / 384;

/** GET or POST against the first beacon node that answers; 404 is returned as null (a missed slot), not an error. */
export async function beacon(path: string, body?: unknown, nodes = NODES): Promise<{ data: any; node: string } | null> {
  let last = "";
  for (const node of nodes) {
    for (let t = 0; t < 2; t++) {
      try {
        const r = await fetch(node + path, {
          method: body === undefined ? "GET" : "POST",
          headers: body === undefined ? undefined : { "content-type": "application/json" },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: AbortSignal.timeout(90_000),
        });
        if (r.status === 404) return null;
        if (r.ok) return { data: ((await r.json()) as any).data, node };
        last = `${node} ${r.status} ${(await r.text()).slice(0, 120)}`;
        if (r.status !== 429) break;
        await sleep(5000);
      } catch (e) {
        last = `${node} ${(e as Error).message}`;
      }
    }
  }
  throw new Error(`beacon ${path}: ${last}`);
}

export interface VoteLoss { i: number; eb: number; head: number; target: number; source: number; inactivity: number; lost: number }

/** Ideal minus actual attestation reward per validator. Validators with nothing lost are counted, not listed. */
export function losses(ideal: any[], total: any[], eb: Map<number, number>): { n: number; ebSum: number; idealSum: number; actualSum: number; missedHead: number; missedTarget: number; missedSource: number; rows: VoteLoss[] } {
  const byEb = new Map<number, any>(ideal.map((x) => [Number(x.effective_balance), x]));
  let n = 0, ebSum = 0, idealSum = 0, actualSum = 0, missedHead = 0, missedTarget = 0, missedSource = 0;
  const rows: VoteLoss[] = [];
  for (const t of total) {
    const i = Number(t.validator_index);
    const b = eb.get(i);
    if (!b) continue;
    const id = byEb.get(b);
    if (!id) continue;
    n++;
    ebSum += b;
    const want = Number(id.head) + Number(id.target) + Number(id.source);
    const got = Number(t.head) + Number(t.target) + Number(t.source) + Number(t.inactivity ?? 0);
    idealSum += want;
    actualSum += got;
    const mh = Number(t.head) <= 0, mt = Number(t.target) <= 0, ms = Number(t.source) <= 0;
    missedHead += +mh; missedTarget += +mt; missedSource += +ms;
    if (want - got > 0) rows.push({ i, eb: b, head: Number(t.head), target: Number(t.target), source: Number(t.source), inactivity: Number(t.inactivity ?? 0), lost: want - got });
  }
  return { n, ebSum, idealSum, actualSum, missedHead, missedTarget, missedSource, rows };
}

/** A fixed, spread-out sample of validator indices, kept to those active now (effective balance > 0). */
async function sampleSet(size: number): Promise<Map<number, number>> {
  const head = await beacon("/eth/v1/beacon/headers/head");
  const probe = await beacon("/eth/v1/beacon/states/head/validators", { ids: ["2300000", "2200000", "2100000", "2000000"] });
  const maxIdx = Math.max(...(probe?.data ?? []).map((v: any) => Number(v.index)), 1_900_000);
  // Many low indices have exited (withdrawals and consolidations), so read 4x as many and keep the active ones.
  const stride = Math.floor(maxIdx / (size * 4));
  const ids = Array.from({ length: size * 4 }, (_, k) => String(k * stride + 7));
  const eb = new Map<number, number>();
  for (let k = 0; k < ids.length; k += 1000) {
    const r = await beacon("/eth/v1/beacon/states/head/validators", { ids: ids.slice(k, k + 1000) });
    for (const v of r?.data ?? []) if (v.status === "active_ongoing" && Number(v.validator.effective_balance) > 0) eb.set(Number(v.index), Number(v.validator.effective_balance));
  }
  console.log(`sample: ${eb.size} active of ${ids.length} indices read (stride ${stride}, head slot ${head?.data?.header?.message?.slot})`);
  return eb;
}

const dutyCache = new Map<number, any[]>();
/** Consensus-layer rewards of recent blocks, sampled at the head (older blocks leave fork choice and are not served). */
const blockSamples: { slot: number; total: number }[] = [];
/** Cache proposer duties for the head epoch and the next one, from whichever node serves them. */
async function cacheDuties() {
  const head = await beacon("/eth/v1/beacon/headers/head").catch(() => null);
  const he = Math.floor(Number(head?.data?.header?.message?.slot) / 32);
  if (!Number.isFinite(he)) return;
  for (const e of [he, he + 1]) {
    if (dutyCache.has(e)) continue;
    const d = await beacon(`/eth/v1/validator/duties/proposer/${e}`).catch(() => null);
    if (d?.data?.length) dutyCache.set(e, d.data);
  }
  for (const k of dutyCache.keys()) if (k < he - 8) dutyCache.delete(k);
}

async function epochRecord(e: number, eb: Map<number, number>) {
  const ids = [...eb.keys()].map(String);
  let ideal: any[] = [], total: any[] = [], node = "";
  for (let k = 0; k < ids.length; k += 2000) {
    const r = await beacon(`/eth/v1/beacon/rewards/attestations/${e}`, ids.slice(k, k + 2000));
    if (!r) throw new Error(`no rewards for epoch ${e}`);
    ideal = r.data.ideal_rewards; total = total.concat(r.data.total_rewards); node = r.node;
  }
  const att = losses(ideal, total, eb);
  // Proposer duties are only served for the current and next epoch, so the watcher caches them ahead (dutyCache).
  const duty = new Map<number, number>((dutyCache.get(e) ?? []).map((d: any) => [Number(d.slot), Number(d.validator_index)]));
  const proposals: { slot: number; proposer: number | null; missed: boolean; reward?: number }[] = [];
  for (let slot = e * 32; slot < e * 32 + 32; slot++) {
    const h = await beacon(`/eth/v1/beacon/headers/${slot}`);
    const p = { slot, proposer: h ? Number(h.data.header.message.proposer_index) : (duty.get(slot) ?? null), missed: !h } as (typeof proposals)[number];
    proposals.push(p);
    await sleep(80);
  }
  return { epoch: e, at: new Date().toISOString(), node, n: att.n, ebSum: att.ebSum, idealSum: att.idealSum, actualSum: att.actualSum, missedHead: att.missedHead, missedTarget: att.missedTarget, missedSource: att.missedSource, rows: att.rows, proposals, blockRewards: blockSamples.splice(0) };
}

async function watch() {
  mkdirSync(OUT, { recursive: true });
  const size = Number(opt("size", "6000"));
  const maxEpochs = Number(opt("epochs", "0")) || Infinity;
  const file = join(OUT, "epochs.jsonl");
  const done = new Set<number>(existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l).epoch) : []);
  let eb = await sampleSet(size);
  let refreshed = Date.now();
  let recorded = 0;
  while (recorded < maxEpochs) {
    try {
      if (Date.now() - refreshed > 6 * 3600_000) { eb = await sampleSet(size); refreshed = Date.now(); }
      await cacheDuties();
      const br = await beacon("/eth/v1/beacon/rewards/blocks/head").catch(() => null);
      if (br?.data?.total) blockSamples.push({ slot: Number(br.data.slot ?? 0), total: Number(br.data.total) });
      const fin = Number((await beacon("/eth/v1/beacon/states/head/finality_checkpoints"))!.data.finalized.epoch);
      const e = fin - 1;
      if (!done.has(e)) {
        const rec = await epochRecord(e, eb);
        appendFileSync(file, JSON.stringify(rec) + "\n");
        done.add(e); recorded++;
        const missedBlocks = rec.proposals.filter((p) => p.missed).length;
        console.log(`${rec.at} epoch ${e}: ${rec.n} validators, missed target ${rec.missedTarget}, lost ${(rec.idealSum - rec.actualSum) / GWEI} ETH; blocks missed ${missedBlocks}/${rec.proposals.length}`);
      }
    } catch (err) {
      console.error(`${new Date().toISOString()} ${(err as Error).message.slice(0, 200)}`);
    }
    if (recorded < maxEpochs) await sleep(60_000);
  }
}

const median = (xs: number[]) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };

async function ethUsd(): Promise<{ usd: number; source: string } | null> {
  try {
    const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd", { signal: AbortSignal.timeout(20_000) });
    const j = (await r.json()) as any;
    return j?.ethereum?.usd ? { usd: j.ethereum.usd, source: `CoinGecko simple/price at ${new Date().toISOString()}` } : null;
  } catch { return null; }
}

async function lidoApr(): Promise<number | null> {
  try {
    const r = await fetch("https://eth-api.lido.fi/v1/protocol/steth/apr/sma", { signal: AbortSignal.timeout(20_000) });
    return Number(((await r.json()) as any).data.smaApr) || null;
  } catch { return null; }
}

async function report() {
  const file = join(OUT, "epochs.jsonl");
  if (!existsSync(file)) { console.error(`no ${file}; run watch first`); exit(2); }
  const recs = readFileSync(file, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)).sort((a, b) => a.epoch - b.epoch);
  const per = new Map<number, { eb: number; lost: number; epochs: number; head: number; target: number; source: number }>();
  for (const r of recs) for (const x of r.rows as VoteLoss[]) {
    const p = per.get(x.i) ?? { eb: x.eb, lost: 0, epochs: 0, head: 0, target: 0, source: 0 };
    p.lost += x.lost; p.epochs++; p.head += +(x.head <= 0); p.target += +(x.target <= 0); p.source += +(x.source <= 0);
    per.set(x.i, p);
  }
  const ideal = recs.reduce((a, r) => a + r.idealSum, 0), actual = recs.reduce((a, r) => a + r.actualSum, 0);
  const votes = recs.reduce((a, r) => a + r.n, 0);
  const missedT = recs.reduce((a, r) => a + r.missedTarget, 0), missedS = recs.reduce((a, r) => a + r.missedSource, 0), missedH = recs.reduce((a, r) => a + r.missedHead, 0);
  const avgN = votes / recs.length;
  const ebSum = recs.every((r) => r.ebSum) ? recs.reduce((a, r) => a + r.ebSum, 0) / recs.length : median(recs.map((r) => r.n)) * 32 * GWEI;
  const props = recs.flatMap((r) => r.proposals);
  const missedProps = props.filter((p: any) => p.missed);
  const unknownProposer = missedProps.filter((p: any) => p.proposer === null).length;
  const blockReward = median(recs.flatMap((r) => (r.blockRewards ?? []).map((b: any) => b.total)));
  const blockSampleN = recs.reduce((a, r) => a + (r.blockRewards?.length ?? 0), 0);
  const offline = [...per.entries()].filter(([, p]) => p.target === recs.length);
  const worst = [...per.entries()].sort((a, b) => b[1].lost - a[1].lost).slice(0, 15);
  const price = await ethUsd();
  const lido = await lidoApr();
  const usd = (gwei: number) => (price ? ` ($${((gwei / GWEI) * price.usd).toFixed(2)})` : "");
  const eth = (gwei: number) => `${(gwei / GWEI).toFixed(6)} ETH`;
  const sampleApr = (actual / recs.length) * EPOCHS_PER_YEAR / ebSum * 100;
  const span = `${recs[0].epoch}–${recs.at(-1).epoch} (${recs.length} epochs, ${recs[0].at} to ${recs.at(-1).at})`;

  let findings: Finding[] = [];
  let spent = 0;
  if (args.includes("--buy")) {
    const signer = await signerFromEnv(env);
    if ((await ledgerAvailableUsd(signer.address)) < 0.05) { console.error("escrow balance below $0.05; not buying"); exit(1); }
    const budget = new Budget(join(OUT, "spend.json"), { runCapUsd: Number(opt("run-cap", "0.12")) });
    const miners = await fetchMiners();
    const targets = worst.slice(0, 3).map(([i]) => ({ i, why: "among the sample's largest reward losses" }));
    // Controls: effective balances a miner can't get right by assuming 32 ETH.
    const ctrl = await beacon("/eth/v1/beacon/states/head/validators", { ids: ["0", "5", "100", "1000", "50000", "2000000", "2050000"] });
    const odd = (ctrl?.data ?? []).filter((v: any) => Number(v.validator.effective_balance) !== 32 * GWEI);
    const zero = odd.find((v: any) => Number(v.validator.effective_balance) === 0);
    const big = odd.find((v: any) => Number(v.validator.effective_balance) > 32 * GWEI);
    for (const v of [zero, big].filter(Boolean)) targets.push({ i: Number(v.index), why: `control: effective balance ${Number(v.validator.effective_balance) / GWEI} ETH, not the default 32` });
    for (const t of targets) {
      const now = await beacon("/eth/v1/beacon/states/head/validators", { ids: [String(t.i)] });
      const ebNow = Number(now?.data?.[0]?.validator?.effective_balance);
      findings.push(await investigate({
        intent: "VALIDATOR_PERFORMANCE_VERIFY_GENERAL", params: { validator_index: t.i }, field: "effective_balance", why: `validator ${t.i}: ${t.why}`,
        rpc: { value: ebNow, unit: "gwei", basis: `beacon state head, ${now?.node}`, tolerance: { kind: "abs", max: 1 } }, dissent: [],
      }, { signer, miners, budget, maxTries: 2, log: console.log }));
    }
    spent = budget.runSpent;
    writeFileSync(join(OUT, "telegraph.json"), JSON.stringify({ at: new Date().toISOString(), spentUsd: spent, findings }, null, 1));
  } else if (existsSync(join(OUT, "telegraph.json"))) {
    const t = JSON.parse(readFileSync(join(OUT, "telegraph.json"), "utf8"));
    findings = t.findings; spent = t.spentUsd;
  }

  const L: string[] = [];
  L.push("# Validator rewards and incidents", "", `Epochs ${span}. Sample: about ${Math.round(avgN)} active validators spread evenly across the index range, read from the public beacon API (${[...new Set(recs.map((r) => r.node))].join(", ")}). ${price ? `ETH at $${price.usd} (${price.source}).` : "No ETH price."}`, "");
  L.push("## Sample totals", "",
    `- Attestation duties observed: ${votes}. Missed target votes: ${missedT} (${((missedT / votes) * 100).toFixed(2)}%), missed source: ${missedS}, missed or late head: ${missedH} (${((missedH / votes) * 100).toFixed(2)}%).`,
    `- Attestation rewards: ideal ${eth(ideal)}, actual ${eth(actual)}, lost ${eth(ideal - actual)}${usd(ideal - actual)} (${(((ideal - actual) / ideal) * 100).toFixed(2)}% of the ideal).`,
    `- Validators that lost anything: ${per.size} of about ${Math.round(avgN)}. Offline for every epoch watched (target missed each time): ${offline.length}.`,
    `- Consensus-layer attestation APR of the sample, annualised from this window: ${sampleApr.toFixed(2)}%. Lido's reported 7-day SMA: ${lido === null ? "n/a" : `${lido.toFixed(2)}%`}. They are not the same quantity: Lido's includes execution-layer rewards and proposals and is net of its 10% fee, so they cannot be reconciled one for one.`, "");
  L.push("## Largest losses in the sample", "", "| Validator | Effective balance | Epochs with a loss | Missed target | Missed head | Lost | Annualised at this rate |", "|---|---|---|---|---|---|---|");
  for (const [i, p] of worst) L.push(`| ${i} | ${p.eb / GWEI} ETH | ${p.epochs}/${recs.length} | ${p.target} | ${p.head} | ${eth(p.lost)}${usd(p.lost)} | ${eth((p.lost / recs.length) * EPOCHS_PER_YEAR)}${usd((p.lost / recs.length) * EPOCHS_PER_YEAR)} |`);
  L.push("", "## Missed block proposals (network-wide, every slot in the watched epochs)", "",
    `${missedProps.length} of ${props.length} proposer slots had no block (${((missedProps.length / props.length) * 100).toFixed(2)}%). Median consensus-layer reward of a proposed block in the window (${blockSampleN} blocks sampled at the head): ${Number.isFinite(blockReward) ? eth(blockReward) + usd(blockReward) : "n/a"}; that is the estimated loss per missed proposal, before execution-layer tips and MEV, which are not counted.`, "",
    "| Slot | Proposer | Estimated consensus-layer loss |", "|---|---|---|");
  for (const p of missedProps) L.push(`| ${p.slot} | ${p.proposer ?? "unknown (duties not cached)"} | ${Number.isFinite(blockReward) ? eth(blockReward) + usd(blockReward) : "n/a"} |`);
  if (findings.length) {
    L.push("", `## Telegraph check: VALIDATOR_PERFORMANCE_VERIFY_GENERAL (effective balance), $${spent.toFixed(2)} test USDC`, "", "| Validator | Why asked | Beacon state | Miner (rank) | Answer | Check | Matches |", "|---|---|---|---|---|---|---|");
    for (const f of findings) for (const a of f.attempts) L.push(`| ${f.params.validator_index} | ${f.why.replace(/^validator \d+: /, "")} | ${f.rpc ? f.rpc.value / GWEI + " ETH" : "-"} | ${a.minerId} ${a.slug ?? ""} (${a.rank}) | ${a.value === null || a.value === undefined ? "-" : a.value / GWEI + " ETH"} | ${a.error ? a.error.slice(0, 80) : a.checkFailure ? "failed: " + a.checkFailure.slice(0, 90) : "passed"} | ${a.agreesWithRpc === true ? "yes" : a.agreesWithRpc === false ? "**no**" : "-"} |`);
  }
  L.push("", "## Limits", "",
    "- A sample, not every validator: rewards for all ~1M validators per epoch are too large for a public node. Missed proposals are network-wide.",
    "- Public nodes keep reward data for the last epoch or two only, so this is recorded live; the window is only as long as the watcher ran.",
    "- No operator labels: public operator attribution needs a keyed API (beaconcha.in now requires one). Losses are per validator index.",
    "- Lost value is consensus-layer only. A missed proposal also loses execution tips and MEV, which are larger and not estimated here.");
  const md = L.join("\n") + "\n";
  writeFileSync(join(OUT, "report.md"), md);
  writeFileSync(join(OUT, "report.json"), JSON.stringify({ span, epochs: recs.length, votes, missedTarget: missedT, missedHead: missedH, idealGwei: ideal, actualGwei: actual, price, lidoSmaApr: lido, sampleApr, worst, offline: offline.map(([i]) => i), missedProposals: missedProps, blockRewardMedianGwei: blockReward, telegraph: findings }, null, 1));
  console.log(md);
}

const main = import.meta.url === (await import("node:url")).pathToFileURL(argv[1] ?? "").href;
if (!main) { /* imported (tests) */ } else if (mode === "watch") await watch();
else if (mode === "report") await report();
else { console.error("usage: tsx src/validators.ts watch|report [--size N] [--epochs N] [--buy] [--out DIR]"); exit(2); }
