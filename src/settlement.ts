// Cross-chain settlement intelligence (use case #54): what a USDC transfer costs on each route, and whether recent
// bridge transfers actually settled, checked on chain from public RPCs rather than taken from the bridge's own API.
//   tsx src/settlement.ts run [--filled 20] [--expired 10] [--refunded 10] [--buy] [--out runs/settlement]
// Quotes: Across (suggested-fees) and LI.FI (best route) for three USDC corridors at three sizes.
// Audit: Across deposits by reported status. Filled: the fill transaction succeeded on the destination chain and moved
// the promised output amount to the recipient. Refunded: the refund moved the input back on the origin chain.
// Expired: past the fill deadline with no fill; refund seen or not yet.
// With --buy: Telegraph CROSS_CHAIN_STATE_VERIFY_GENERAL asked about some of the same transfers, checked, compared.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argv, env, exit } from "node:process";
import { Budget } from "./budget.ts";
import { judge } from "./check.ts";
import { rpc } from "./rpc.ts";
import { askPaid, DEVNODE, fetchMiners, intentSpec, ledgerAvailableUsd, lookupSignal, rankFor, signerFromEnv } from "./telegraph.ts";

const args = argv.slice(2);
const opt = (n: string, d?: string) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};
const OUT = opt("out", "runs/settlement")!;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const CHAINS: Record<number, { name: string; rpcs: string[]; usdc?: string }> = {
  1: { name: "ethereum", rpcs: ["https://ethereum-rpc.publicnode.com", "https://eth.drpc.org", "https://1rpc.io/eth"], usdc: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" },
  8453: { name: "base", rpcs: ["https://mainnet.base.org", "https://base-rpc.publicnode.com", "https://base.drpc.org"], usdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
  42161: { name: "arbitrum", rpcs: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com", "https://arbitrum.drpc.org"], usdc: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831" },
  10: { name: "optimism", rpcs: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com", "https://optimism.drpc.org"] },
};
const WETH = /c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2|4200000000000000000000000000000000000006|82af49447d8a07e3bd95bd0d56f35241523fbab1/i;

/** Native ETH balance change of `who` across one block (balance at the block minus the block before). */
async function nativeDelta(chain: number, who: string, blockHex: string): Promise<bigint | null> {
  const n = parseInt(blockHex, 16);
  for (const url of CHAINS[chain].rpcs) {
    const a = await rpc(url, "eth_getBalance", [who, "0x" + (n - 1).toString(16)], 15_000);
    const b = await rpc(url, "eth_getBalance", [who, blockHex], 15_000);
    if (a.ok && b.ok) return BigInt(b.value as string) - BigInt(a.value as string);
  }
  return null;
}
const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

async function receipt(chain: number, tx: string): Promise<any | null> {
  for (const url of CHAINS[chain].rpcs) {
    const r = await rpc(url, "eth_getTransactionReceipt", [tx], 15_000);
    if (r.ok && r.value) return { ...(r.value as any), _rpc: url };
  }
  return null;
}

const addrTopic = (a: string) => "0x" + a.toLowerCase().replace(/^0x/, "").padStart(64, "0");

/** Did this receipt move `amount` of `token` to `to`? Pure, so it is tested against recorded receipts. */
export function movedTo(rcpt: any, token: string, to: string, amount: string): { found: boolean; amounts: string[] } {
  const logs = (rcpt?.logs ?? []).filter((l: any) => l.address?.toLowerCase() === token.toLowerCase() && l.topics?.[0] === TRANSFER && l.topics?.[2]?.toLowerCase() === addrTopic(to));
  const amounts = logs.map((l: any) => BigInt(l.data).toString());
  return { found: amounts.includes(BigInt(amount).toString()), amounts };
}

async function across(q: string): Promise<any[]> {
  const r = await fetch(`https://app.across.to/api/deposits?${q}`, { signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`across deposits ${r.status}`);
  const j = (await r.json()) as any;
  return Array.isArray(j) ? j : [];
}

const evm = (d: any) => CHAINS[d.originChainId] && CHAINS[d.destinationChainId] && d.originChainId !== d.destinationChainId;

export type Verdict = "settled_verified" | "fill_amount_not_found" | "fill_failed" | "fill_tx_missing" | "refund_verified" | "refund_amount_not_found" | "expired_refund_pending" | "deposit_not_found" | "unreadable";

async function audit(d: any): Promise<{ verdict: Verdict; detail: string; fillSec?: number }> {
  const o = d.originChainId, dst = d.destinationChainId;
  const dep = await receipt(o, d.depositTxHash);
  if (!dep) return { verdict: "deposit_not_found", detail: `no receipt for ${d.depositTxHash} on ${CHAINS[o].name}` };
  if (dep.status !== "0x1") return { verdict: "unreadable", detail: `deposit transaction status ${dep.status}` };
  if (d.status === "filled") {
    if (!d.fillTx) return { verdict: "fill_tx_missing", detail: "API says filled but gives no fill transaction" };
    const f = await receipt(dst, d.fillTx);
    if (!f) return { verdict: "fill_tx_missing", detail: `no receipt for fill ${d.fillTx} on ${CHAINS[dst].name}` };
    if (f.status !== "0x1") return { verdict: "fill_failed", detail: `fill transaction reverted on ${CHAINS[dst].name}` };
    const fillSec = (Date.parse(d.fillBlockTimestamp) - Date.parse(d.depositBlockTimestamp)) / 1000;
    const m = movedTo(f, d.outputToken, d.recipient, d.outputAmount);
    if (m.found) return { verdict: "settled_verified", detail: `fill moved ${d.outputAmount} to the recipient on ${CHAINS[dst].name}`, fillSec };
    // WETH output is often paid as native ETH, which leaves no token log: compare the recipient's ETH balance
    // just before and at the fill block instead.
    if (WETH.test(d.outputToken)) {
      const delta = await nativeDelta(dst, d.recipient, f.blockNumber);
      if (delta !== null && delta === BigInt(d.outputAmount)) return { verdict: "settled_verified", detail: `fill paid ${d.outputAmount} wei as native ETH (recipient balance change at block ${parseInt(f.blockNumber, 16)})`, fillSec };
      if (delta !== null && delta > 0n) return { verdict: "fill_amount_not_found", detail: `recipient's ETH balance rose by ${delta} at the fill block, not the promised ${d.outputAmount}`, fillSec };
    }
    // A message or an action means the recipient is a contract that forwards the funds; the transfer goes to it first.
    const hasMsg = (d.message && d.message !== "0x") || d.actionsTargetRecipient;
    return { verdict: "fill_amount_not_found", detail: `no transfer of ${d.outputAmount} to ${d.recipient}${m.amounts.length ? ` (saw ${m.amounts.join(", ")})` : ""}${hasMsg ? "; deposit carries a message/action, funds may route via a handler contract" : ""}${/^0x0+$/.test(d.outputToken.replace(/^0x/, "")) || /c02aaa39|4200000000000000000000000000000000000006|82af49447d8a07e3bd95bd0d56f35241523fbab1/i.test(d.outputToken) ? "; output is ETH/WETH, possibly paid as native ETH (no token log)" : ""}`, fillSec };
  }
  if (d.status === "refunded") {
    if (!d.depositRefundTxHash) return { verdict: "expired_refund_pending", detail: "API says refunded but gives no refund transaction" };
    const rf = await receipt(o, d.depositRefundTxHash);
    if (!rf || rf.status !== "0x1") return { verdict: "unreadable", detail: `refund receipt ${rf ? "status " + rf.status : "not found"}` };
    const to = d.depositRefundAddress ?? d.depositor;
    const m = movedTo(rf, d.inputToken, to, d.inputAmount);
    const hrs = (Date.parse(d.fillDeadline) - Date.parse(d.depositBlockTimestamp)) / 3600_000;
    return m.found
      ? { verdict: "refund_verified", detail: `refund of ${d.inputAmount} reached ${to} on ${CHAINS[o].name} (fill deadline was ${hrs.toFixed(1)} h after deposit)` }
      : { verdict: "refund_amount_not_found", detail: `refund transaction has no transfer of ${d.inputAmount} to ${to}${m.amounts.length ? ` (saw ${m.amounts.join(", ")})` : ""}; refunds can be batched and paid in another token` };
  }
  const late = (Date.now() - Date.parse(d.fillDeadline)) / 3600_000;
  return { verdict: "expired_refund_pending", detail: `no fill; deadline passed ${late.toFixed(1)} h ago; Across reports no refund transaction` };
}

async function quotes() {
  const sizes = [100, 10_000, 250_000];
  const corridors: [number, number][] = [[1, 8453], [1, 42161], [8453, 42161]];
  const rows: any[] = [];
  for (const [o, dst] of corridors) for (const usd of sizes) {
    const amt = String(usd * 1e6);
    const row: any = { from: CHAINS[o].name, to: CHAINS[dst].name, usd };
    try {
      const r = await fetch(`https://app.across.to/api/suggested-fees?inputToken=${CHAINS[o].usdc}&outputToken=${CHAINS[dst].usdc}&originChainId=${o}&destinationChainId=${dst}&amount=${amt}`, { signal: AbortSignal.timeout(30_000) });
      const j = (await r.json()) as any;
      row.across = r.ok ? { feeUsd: (Number(j.totalRelayFee?.total ?? j.relayFeeTotal ?? 0) + Number(j.lpFee?.total ?? 0)) / 1e6, fillSec: j.estimatedFillTimeSec, tooLow: j.isAmountTooLow, maxDeposit: j.limits?.maxDeposit ? Number(j.limits.maxDeposit) / 1e6 : undefined } : { error: j.code === "AMOUNT_TOO_HIGH" ? "above available liquidity" : `${r.status} ${String(j.message ?? JSON.stringify(j)).slice(0, 120)}` };
    } catch (e) { row.across = { error: (e as Error).message }; }
    try {
      const r = await fetch(`https://li.quest/v1/quote?fromChain=${o}&toChain=${dst}&fromToken=${CHAINS[o].usdc}&toToken=${CHAINS[dst].usdc}&fromAmount=${amt}&fromAddress=0x000000000000000000000000000000000000dEaD`, { signal: AbortSignal.timeout(30_000) });
      const j = (await r.json()) as any;
      if (r.ok) {
        const e = j.estimate ?? {};
        const gas = (e.gasCosts ?? []).reduce((a: number, g: any) => a + Number(g.amountUSD ?? 0), 0);
        const lifiFee = (e.feeCosts ?? []).filter((f: any) => /lifi/i.test(f.name ?? "")).reduce((a: number, f: any) => a + Number(f.amountUSD ?? 0), 0);
        row.lifi = { tool: j.toolDetails?.name ?? j.tool, receivedUsd: Number(e.toAmount) / 1e6, costUsd: usd - Number(e.toAmount) / 1e6, aggregatorFeeUsd: lifiFee, fees: (e.feeCosts ?? []).map((f: any) => ({ name: f.name, usd: Number(f.amountUSD), pct: f.percentage })), gasUsd: gas, sec: e.executionDuration };
      } else row.lifi = { error: `${r.status} ${String(j.message ?? "").slice(0, 120)}` };
    } catch (e) { row.lifi = { error: (e as Error).message }; }
    rows.push(row);
    await sleep(400);
  }
  return rows;
}

async function telegraph(targets: { d: any; truth: boolean; why: string }[]) {
  const signer = await signerFromEnv(env);
  if ((await ledgerAvailableUsd(signer.address)) < 0.05) throw new Error("escrow balance below $0.05; not buying");
  const budget = new Budget(join(OUT, "spend.json"), { runCapUsd: Number(opt("run-cap", "0.12")) });
  const miners = await fetchMiners();
  const intent = "CROSS_CHAIN_STATE_VERIFY_GENERAL";
  const spec = await intentSpec(intent);
  const ranked = rankFor(intent, miners);
  const out: any[] = [];
  for (const t of targets) {
    const params = { reference: t.d.depositTxHash, chains: `${CHAINS[t.d.originChainId].name} to ${CHAINS[t.d.destinationChainId].name}` };
    const attempts: any[] = [];
    for (const r of ranked.slice(0, 2)) {
      const allowance = budget.allowance();
      if (!allowance) { attempts.push({ minerId: r.minerId, error: "spend cap reached; not asked" }); break; }
      try {
        const b = await askPaid(signer, r.minerId, intent, params, allowance);
        budget.record({ at: new Date().toISOString(), intent, minerId: r.minerId, usd: b.costUsd, receipt: b.receiptHash, signal: b.signalHash });
        let signal = null;
        for (let i = 0; i < 5 && !signal; i++) { await sleep(i ? 4000 : 2500); signal = b.signalHash ? await lookupSignal(b.signalHash).catch(() => null) : null; }
        const failure = judge({ intent, params }, b, signal, spec);
        const c = (b.result as any).consistent;
        const said = c === true || /^(true|yes|completed|executed|success|1)$/i.test(String(c)) ? true : c === false || /^(false|no|0|failed|failure|inconsistent|reverted|pending)$/i.test(String(c)) ? false : null;
        attempts.push({ minerId: r.minerId, slug: r.slug, rank: r.rank, paidUsd: b.costUsd, receipt: b.receiptHash, signal: b.signalHash, checkFailure: failure, consistent: said, status: (b.result as any).status, summary: String((b.result as any).summary ?? "").slice(0, 200), matches: said === null ? null : said === t.truth });
        console.log(`  ${t.d.depositTxHash.slice(0, 12)} miner ${r.minerId}: ${failure ? "FAILED check: " + failure : `consistent=${said}, truth ${t.truth}`}`);
        if (!failure) break;
      } catch (e) { attempts.push({ minerId: r.minerId, rank: r.rank, error: (e as Error).message.slice(0, 200) }); }
    }
    out.push({ deposit: t.d.depositTxHash, params, truth: t.truth, why: t.why, attempts, verify: attempts.find((a) => a.signal && !a.checkFailure)?.signal ? `${DEVNODE}/engine/v1/signal/${attempts.find((a) => a.signal && !a.checkFailure).signal}` : undefined });
  }
  return { spentUsd: budget.runSpent, findings: out };
}

async function run() {
  mkdirSync(OUT, { recursive: true });
  const at = new Date().toISOString();
  console.log("quotes…");
  const q = await quotes();
  const pick = async (status: string, n: number) => (await across(`status=${status}&limit=200`)).filter(evm).filter((d) => d.depositTxHash).slice(0, n);
  const deposits = [...(await pick("filled", Number(opt("filled", "20")))), ...(await pick("refunded", Number(opt("refunded", "10")))), ...(await pick("expired", Number(opt("expired", "10"))))];
  console.log(`auditing ${deposits.length} deposits…`);
  const audited: any[] = [];
  for (const d of deposits) {
    const a = await audit(d).catch((e) => ({ verdict: "unreadable" as Verdict, detail: (e as Error).message.slice(0, 160) }));
    audited.push({ id: d.id, status: d.status, from: CHAINS[d.originChainId].name, to: CHAINS[d.destinationChainId].name, depositTx: d.depositTxHash, fillTx: d.fillTx, refundTx: d.depositRefundTxHash, inputAmount: d.inputAmount, outputAmount: d.outputAmount, bridgeFeeUsd: d.bridgeFeeUsd, depositAt: d.depositBlockTimestamp, fillDeadline: d.fillDeadline, ...a });
    console.log(`  ${d.id} ${d.status} ${CHAINS[d.originChainId].name}->${CHAINS[d.destinationChainId].name}: ${a.verdict}`);
  }
  writeFileSync(join(OUT, "settlement.json"), JSON.stringify({ at, quotes: q, audited, telegraph: null }, null, 1));
  let tg: any = null;
  if (args.includes("--buy")) {
    const filled = deposits.filter((d, i) => audited[i].verdict === "settled_verified").slice(0, 2).map((d) => ({ d, truth: true, why: "filled and verified on chain" }));
    const ctrl = deposits.filter((d, i) => audited[i].verdict === "expired_refund_pending").slice(0, 1).map((d) => ({ d, truth: false, why: "control: expired, never filled" }));
    tg = await telegraph([...filled, ...ctrl]);
  }
  writeFileSync(join(OUT, "settlement.json"), JSON.stringify({ at, quotes: q, audited, telegraph: tg }, null, 1));
  const md = markdown(at, q, audited, tg);
  writeFileSync(join(OUT, "report.md"), md);
  console.log(md);
}

const p = (x: number[], k: number) => { const s = [...x].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(k * s.length))] : NaN; };

export function markdown(at: string, q: any[], audited: any[], tg: any): string {
  const L: string[] = ["# Cross-chain settlement", "", `Run ${at}. Quotes from Across and LI.FI public APIs; every audited transfer was read back from public RPCs on both chains.`, ""];
  L.push("## What a USDC transfer costs", "", "| Route | Size | Across fee | Across est. fill | LI.FI best route | LI.FI cost (sent minus received) | of which LI.FI's own fee | LI.FI gas | LI.FI est. time |", "|---|---|---|---|---|---|---|---|---|");
  for (const r of q) L.push(`| ${r.from} → ${r.to} | $${r.usd.toLocaleString("en-US")} | ${r.across?.error ? r.across.error : r.across?.tooLow ? "amount too low" : r.across?.maxDeposit !== undefined && r.usd > r.across.maxDeposit ? `above limit ($${Math.round(r.across.maxDeposit).toLocaleString("en-US")})` : `$${r.across.feeUsd.toFixed(4)}`} | ${r.across?.fillSec ?? "-"} s | ${r.lifi?.tool ?? r.lifi?.error ?? "-"} | ${r.lifi?.costUsd !== undefined ? `$${r.lifi.costUsd.toFixed(4)}` : "-"} | ${r.lifi?.aggregatorFeeUsd !== undefined ? `$${r.lifi.aggregatorFeeUsd.toFixed(4)}` : "-"} | ${r.lifi?.gasUsd !== undefined ? `$${r.lifi.gasUsd.toFixed(4)}` : "-"} | ${r.lifi?.sec ?? "-"} s |`);
  const by = (v: string) => audited.filter((a) => a.verdict === v).length;
  const fills = audited.filter((a) => a.fillSec !== undefined).map((a) => a.fillSec);
  L.push("", "## Did recent transfers settle? (checked on chain)", "",
    `${audited.length} Across deposits between Ethereum, Base, Arbitrum and Optimism, picked by the status Across reports. Verdicts: settled and verified ${by("settled_verified")}, fill found but promised amount not seen at the recipient ${by("fill_amount_not_found")}, fill reverted ${by("fill_failed")}, fill transaction missing ${by("fill_tx_missing")}, refund verified ${by("refund_verified")}, refund amount not found ${by("refund_amount_not_found")}, expired with refund still pending ${by("expired_refund_pending")}, unreadable ${by("unreadable") + by("deposit_not_found")}.`,
    fills.length ? `Fill time for filled transfers: median ${p(fills, 0.5)} s, p90 ${p(fills, 0.9)} s, slowest ${Math.max(...fills)} s.` : "", "",
    "| Deposit | Reported | Route | Verdict | Detail |", "|---|---|---|---|---|");
  for (const a of audited) L.push(`| ${a.id} | ${a.status} | ${a.from} → ${a.to} | ${a.verdict} | ${String(a.detail).replace(/\|/g, "/").slice(0, 200)} |`);
  if (tg) {
    L.push("", `## Telegraph check: CROSS_CHAIN_STATE_VERIFY_GENERAL, $${tg.spentUsd.toFixed(2)} test USDC`, "", "| Deposit tx | On chain | Miner (rank) | Check | Telegraph said consistent | Matches |", "|---|---|---|---|---|---|");
    for (const f of tg.findings) for (const a of f.attempts) L.push(`| ${f.deposit.slice(0, 12)}… | ${f.truth ? "settled" : "never filled"} | ${a.minerId} ${a.slug ?? ""} (${a.rank ?? "-"}) | ${a.error ? a.error.slice(0, 80) : a.checkFailure ? "failed: " + a.checkFailure.slice(0, 80) : "passed"} | ${a.consistent ?? "-"} | ${a.matches === true ? "yes" : a.matches === false ? "**no**" : "-"} |`);
  }
  L.push("", "## Limits", "", "- One bridge (Across) audited, by its own status labels; LI.FI is used for route quotes only.", "- A sample of recent deposits per status, not every transfer. EVM chains only (Ethereum, Base, Arbitrum, Optimism).", "- Quotes are for a placeholder sender address and exclude the sender's own origin-chain gas unless LI.FI lists it.", "- Deposits carrying a message or action route funds through a handler contract, and native-ETH fills leave no token transfer log, so a missing direct transfer to the recipient is flagged for review, not called a failure.", "- \"Refund pending\" means Across's API lists no refund transaction. It does not prove no refund happened on chain: refunds are paid in batches, to the depositor or a refund address.");
  return L.join("\n") + "\n";
}

const main = import.meta.url === (await import("node:url")).pathToFileURL(argv[1] ?? "").href;
if (!main) { /* imported (tests) */ } else if (args[0] === "run") await run();
else { console.error("usage: tsx src/settlement.ts run [--filled N] [--refunded N] [--expired N] [--buy] [--out DIR]"); exit(2); }
