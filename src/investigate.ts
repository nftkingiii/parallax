// Independent checks bought from Telegraph: the same facts Parallax reads over RPC, asked of the miners Telegraph ranks
// best for each intent. Every answer is checked against Telegraph's own record before it counts, then compared with
// the RPC majority. When a provider disagrees with the majority, the bought answer says which side it supports.
import type { ChainRound } from "./probe.ts";
import type { ChainScore } from "./score.ts";
import type { Budget } from "./budget.ts";
import { judge, type Requirement } from "./check.ts";
import { askPaid, intentSpec, lookupSignal, rankFor, DEVNODE, type IntentSpec, type Signer } from "./telegraph.ts";
import { DEPOSIT_CONTRACT } from "./providers.ts";

export type Tolerance = { kind: "ratio"; max: number } | { kind: "rel"; max: number } | { kind: "abs"; max: number };

export interface Question extends Requirement {
  /** Answer field holding the number we compare. */
  field: string;
  why: string;
  /** What our RPC majority says, in the answer field's unit. */
  rpc: { value: number; unit: string; basis: string; tolerance: Tolerance } | null;
  /** Provider answers that disagreed with the majority on this fact, in the same unit, for arbitration. */
  dissent: { provider: string; value: number }[];
}

export interface Attempt {
  minerId: string;
  slug?: string;
  rank: number;
  score?: number;
  epoch?: number;
  paidUsd?: number;
  receipt?: string;
  signal?: string;
  rail?: string;
  /** Null when the answer passed the record check, else why it failed. */
  checkFailure?: string | null;
  value?: number | null;
  agreesWithRpc?: boolean | null;
  sidesWith?: string | null;
  error?: string;
  answer?: Record<string, unknown>;
  recordedResponse?: unknown;
}

export interface Finding {
  intent: string;
  params: Record<string, unknown>;
  why: string;
  rpc: Question["rpc"];
  attempts: Attempt[];
  outcome: "confirmed_rpc" | "contradicted_rpc" | "split" | "not_comparable" | "no_trusted_answer" | "not_asked";
  verify?: string;
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN;
};

const scaled = (decimal: string | null, exp: number) => (decimal === null ? null : Number(BigInt(decimal)) / 10 ** exp);

function dissentFor(score: ChainScore | undefined, read: string, exp: number) {
  return (score?.discrepancies ?? [])
    .filter((d) => d.kind === "value_mismatch" && d.what === read)
    .map((d) => ({ provider: d.provider, value: scaled(String(d.evidence.got), exp)! }));
}

/** What to ask Telegraph this round, built from the round's own readings. */
export function plan(rounds: ChainRound[], scores: ChainScore[]): Question[] {
  const qs: Question[] = [];
  const byChain = (c: string) => ({ round: rounds.find((r) => r.chain === c), score: scores.find((s) => s.chain === c) });

  for (const chain of ["ethereum", "base"]) {
    const { round } = byChain(chain);
    if (!round) continue;
    const gas = round.providers.filter((o) => o.gasPriceWei?.ok).map((o) => Number(o.gasPriceWei!.value) / 1e9);
    qs.push({
      intent: "GAS_PRICE_GENERAL",
      params: { chain },
      field: "gas_price_gwei",
      why: `independent gas price for ${chain}; also re-checks the rank-1 gas miner`,
      rpc: gas.length ? { value: median(gas), unit: "gwei", basis: `median eth_gasPrice of ${gas.length} providers`, tolerance: { kind: "ratio", max: 3 } } : null,
      dissent: [],
    });
  }

  const eth = byChain("ethereum");
  if (eth.score) {
    const supply = scaled(eth.score.majorityReads.usdcTotalSupply ?? null, 6);
    qs.push({
      intent: "TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL",
      params: { token: "USDC on Ethereum" },
      field: "total_supply",
      why: "USDC total supply on Ethereum, which every provider is asked at the common height",
      rpc: supply === null ? null : { value: supply, unit: "USDC", basis: `majority totalSupply() at block ${eth.score.commonHeight}`, tolerance: { kind: "rel", max: 0.005 } },
      dissent: dissentFor(eth.score, "usdcTotalSupply", 6),
    });
    const bal = scaled(eth.score.majorityReads.depositContractBalance ?? null, 9);
    if (eth.score.commonHeight !== null) {
      qs.push({
        intent: "ONCHAIN_METRIC_VERIFY_GENERAL",
        params: { address: DEPOSIT_CONTRACT, block: eth.score.commonHeight, chain: "ethereum", metric: "balance" },
        field: "balance_gwei",
        why: "an exact historical read: the deposit contract balance at the common height every provider was asked",
        rpc: bal === null ? null : { value: bal, unit: "gwei", basis: `majority eth_getBalance at block ${eth.score.commonHeight}`, tolerance: { kind: "abs", max: 1 } },
        dissent: dissentFor(eth.score, "depositContractBalance", 9),
      });
    }
  }

  // Bought only when a Base provider disagreed on USDC supply: the RPC side needs an outside opinion.
  const base = byChain("base");
  const baseDissent = dissentFor(base.score, "usdcTotalSupply", 6);
  if (baseDissent.length) {
    const supply = scaled(base.score!.majorityReads.usdcTotalSupply ?? null, 6);
    qs.push({
      intent: "TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL",
      params: { token: "USDC on Base" },
      field: "total_supply",
      why: "a Base provider disagreed with the majority on USDC supply",
      rpc: supply === null ? null : { value: supply, unit: "USDC", basis: `majority totalSupply() at block ${base.score!.commonHeight}`, tolerance: { kind: "rel", max: 0.005 } },
      dissent: baseDissent,
    });
  }
  return qs;
}

export function agrees(a: number, b: number, t: Tolerance): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  if (t.kind === "abs") return Math.abs(a - b) <= t.max;
  if (t.kind === "rel") return Math.abs(a - b) <= t.max * Math.max(Math.abs(a), Math.abs(b));
  if (a <= 0 || b <= 0) return a === b;
  return Math.max(a / b, b / a) <= t.max;
}

export function numberOf(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && /^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(v.trim())) return Number(v);
  return null;
}

export interface Deps {
  signer: Signer;
  miners: any[];
  budget: Budget;
  /** Paid asks per question (miners skipped by `skip` do not count). */
  maxTries?: number;
  /** A reason not to ask this miner now (e.g. it failed the record check recently), or null. */
  skip?: (intent: string, minerId: string) => string | null;
  ask?: typeof askPaid;
  lookup?: typeof lookupSignal;
  spec?: (intent: string) => Promise<IntentSpec | null>;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
}

async function signalWithRetry(hash: string, lookup: typeof lookupSignal, sleep: (ms: number) => Promise<void>) {
  for (let i = 0; i < 5; i++) {
    await sleep(i === 0 ? 2500 : 4000);
    const s = await lookup(hash).catch(() => null);
    if (s) return s;
  }
  return null;
}

export async function investigate(q: Question, deps: Deps): Promise<Finding> {
  const ask = deps.ask ?? askPaid;
  const lookup = deps.lookup ?? lookupSignal;
  const sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const log = deps.log ?? (() => {});
  let spec: IntentSpec | null = null;
  for (let i = 0; i < 3 && !spec; i++) spec = await (deps.spec ?? intentSpec)(q.intent).catch(() => null);
  const ranked = rankFor(q.intent, deps.miners);
  const maxTries = deps.maxTries ?? 2;
  const attempts: Attempt[] = [];
  let verify: string | undefined;
  let tries = 0;
  for (const r of ranked) {
    if (tries >= maxTries) break;
    const base: Attempt = { minerId: r.minerId, slug: r.slug, rank: r.rank, score: r.score, epoch: r.epoch };
    const held = deps.skip?.(q.intent, r.minerId);
    if (held) {
      attempts.push({ ...base, error: `not asked: ${held}` });
      continue;
    }
    tries++;
    const allowance = deps.budget.allowance();
    if (!allowance) {
      attempts.push({ ...base, error: "spend cap reached; not asked" });
      break;
    }
    try {
      log(`  ask ${q.intent} ${JSON.stringify(q.params)} -> miner ${r.minerId} (${r.slug ?? "?"}, rank ${r.rank}), max $${allowance}`);
      const b = await ask(deps.signer, r.minerId, q.intent, q.params, allowance);
      deps.budget.record({ at: new Date().toISOString(), intent: q.intent, minerId: r.minerId, usd: b.costUsd, receipt: b.receiptHash, signal: b.signalHash });
      const signal = b.signalHash ? await signalWithRetry(b.signalHash, lookup, sleep) : null;
      const failure = judge(q, b, signal, spec);
      const value = numberOf(b.result[q.field]);
      const agreesWithRpc = value === null || !q.rpc ? null : agrees(value, q.rpc.value, q.rpc.tolerance);
      let sidesWith: string | null = null;
      if (!failure && value !== null && q.dissent.length && q.rpc) {
        const t = q.rpc.tolerance;
        const withDissent = q.dissent.filter((d) => agrees(value, d.value, t)).map((d) => d.provider);
        sidesWith = agreesWithRpc && !withDissent.length ? "majority" : withDissent.length && !agreesWithRpc ? withDissent.join(",") : "neither";
      }
      attempts.push({
        ...base,
        paidUsd: b.costUsd,
        receipt: b.receiptHash,
        signal: b.signalHash,
        rail: b.rail,
        checkFailure: failure,
        value,
        agreesWithRpc,
        sidesWith,
        answer: b.result,
        recordedResponse: truncate(signal?.payload?.response),
      });
      log(`    paid $${b.costUsd} receipt ${b.receiptHash} -> ${failure ? `FAILED check: ${failure}` : `passed check, ${q.field}=${value}, agrees with RPC: ${agreesWithRpc}`}`);
      if (!failure) {
        verify ??= `${DEVNODE}/engine/v1/signal/${b.signalHash}`;
        // A checked answer that disagrees with the RPC majority is worth a second miner's view; otherwise stop.
        if (agreesWithRpc !== false) break;
      }
    } catch (e) {
      attempts.push({ ...base, error: (e as Error).message.slice(0, 240) });
      log(`    error: ${(e as Error).message.slice(0, 160)}`);
    }
  }
  return { intent: q.intent, params: q.params, why: q.why, rpc: q.rpc, attempts, outcome: outcomeOf(attempts), verify };
}

/** Over the answers that passed the record check: did they confirm the RPC majority, contradict it, or split? */
export function outcomeOf(attempts: Attempt[]): Finding["outcome"] {
  if (!attempts.some((a) => a.receipt)) return "not_asked";
  const passed = attempts.filter((a) => a.receipt && a.checkFailure === null);
  if (!passed.length) return "no_trusted_answer";
  const yes = passed.some((a) => a.agreesWithRpc === true);
  const no = passed.some((a) => a.agreesWithRpc === false);
  return yes && no ? "split" : yes ? "confirmed_rpc" : no ? "contradicted_rpc" : "not_comparable";
}

function truncate(v: unknown): unknown {
  if (v === undefined) return undefined;
  const t = typeof v === "string" ? v : JSON.stringify(v);
  return t.length > 1500 ? `${t.slice(0, 1500)}…(${t.length} chars)` : v;
}
