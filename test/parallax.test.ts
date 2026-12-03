// Scoring, discrepancy and answer-check logic, replayed on rounds and Telegraph signals recorded from real runs on
// 2026-12-02. Where a test needs a fault that did not occur live (a wrong hash, a wrong chain), it says so and
// mutates one field of a real round.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { classify } from "../src/rpc.ts";
import { majority, scoreRound } from "../src/score.ts";
import type { ChainRound } from "../src/probe.ts";
import { judge } from "../src/check.ts";
import { Budget, HARD_PER_ASK_CAP_USD, HARD_TOTAL_CAP_USD } from "../src/budget.ts";
import { agrees, investigate, outcomeOf, plan } from "../src/investigate.ts";
import { rankFor, type Bought } from "../src/telegraph.ts";

const fx = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8"));
const rounds = (): ChainRound[] => fx("rounds-2026-12-02T1732Z.json");
const chain = (name: string, rs = rounds()) => rs.find((r) => r.chain === name)!;
const specs = fx("intent-specs-2026-12-02.json");
const bought: (Bought & { intent: string; params: Record<string, unknown> })[] = fx("bought-2026-12-02T1732Z.json");
const boughtFrom = (minerId: string, chainParam?: string) => bought.find((b) => b.minerId === minerId && (!chainParam || (b.params as any).chain === chainParam))!;

test("classify: an HTML page, a 429, a refused method, a provider-side error and a good reply", () => {
  assert.equal(classify(200, "<!DOCTYPE html><html><head><title>RPC Gateway to Ethereum | PublicNode</title>", 10).fault, "html");
  assert.equal(classify(429, '{"error":{"code":-32005,"message":"Rate limit exceeded"}}', 10).fault, "rate_limited");
  assert.equal(classify(200, "Too Many Requests", 10).fault, "rate_limited");
  assert.equal(classify(200, '{"jsonrpc":"2.0","id":1,"error":{"code":-32601,"message":"rpc method is not whitelisted"}}', 10).fault, "unsupported");
  assert.equal(classify(200, '{"jsonrpc":"2.0","error":{"code":-32603,"message":"Internal error"},"id":1}', 10).fault, "rpc_error");
  assert.equal(classify(525, "error code: 525", 10).fault, "non_json");
  const ok = classify(200, '{"jsonrpc":"2.0","result":"0x195070f","id":1}', 10);
  assert.equal(ok.ok, true);
  assert.equal(ok.value, "0x195070f");
});

test("majority needs a strict majority of at least two; a split picks no side", () => {
  assert.equal(majority(["a", "a", "b"]), "a");
  assert.equal(majority(["a", "b"]), null);
  assert.equal(majority(["a"]), null);
  assert.equal(majority(["a", "a", "b", "b"]), null);
});

test("real round (17:32Z): Ethereum providers agree; llamarpc (525) and cloudflare (-32603) are down", () => {
  const s = scoreRound(chain("ethereum"));
  const by = Object.fromEntries(s.providers.map((p) => [p.provider, p]));
  assert.equal(by.llamarpc.available, false);
  assert.equal(by.llamarpc.score, 0);
  assert.equal(by.cloudflare.available, false);
  assert.ok(s.discrepancies.some((d) => d.provider === "llamarpc" && d.kind === "http" && /525/.test(JSON.stringify(d.evidence))));
  for (const p of ["publicnode", "1rpc", "drpc", "flashbots", "blastapi"]) assert.equal(by[p].hashAgrees, true, p);
  assert.equal(s.discrepancies.filter((d) => d.severity === "critical").length, 0);
  assert.equal(s.majorityReads.usdcTotalSupply !== null, true);
  // flashbots refuses eth_call: a capability limit (info), not a wrong value.
  assert.ok(s.discrepancies.some((d) => d.provider === "flashbots" && d.kind === "unsupported" && d.severity === "info"));
  assert.equal(by.flashbots.readsAgree.usdcTotalSupply, null);
});

test("real rounds: Base and Solana agree on the common block, lagging heads stay within the stale limit", () => {
  for (const name of ["base", "solana"]) {
    const s = scoreRound(chain(name));
    assert.ok(s.majorityHash, name);
    assert.equal(s.discrepancies.filter((d) => d.kind === "hash_mismatch" || d.kind === "stale_head").length, 0, name);
  }
});

test("mutated round: one provider's hash at the common height differs -> critical hash_mismatch, score capped at 40", () => {
  const r = chain("ethereum");
  r.providers.find((p) => p.provider === "drpc")!.common!.value = "0x" + "ab".repeat(32);
  const s = scoreRound(r);
  const d = s.discrepancies.find((x) => x.kind === "hash_mismatch")!;
  assert.equal(d.provider, "drpc");
  assert.equal(d.severity, "critical");
  assert.ok(s.providers.find((p) => p.provider === "drpc")!.score <= 40);
});

test("mutated round: a stale head, a wrong USDC supply and a wrong chain id are each flagged", () => {
  const r = chain("base");
  const best = Math.max(...r.providers.filter((p) => p.head.ok).map((p) => p.head.value!.height));
  const p1 = r.providers.find((p) => p.provider === "1rpc")!;
  p1.head.value!.height = best - 200;
  const pn = r.providers.find((p) => p.provider === "publicnode")!;
  pn.reads.usdcTotalSupply.value!.value = "1";
  const t = r.providers.find((p) => p.provider === "tenderly")!;
  t.chainId!.value = "0x1";
  const s = scoreRound(r);
  const kinds = (prov: string) => s.discrepancies.filter((d) => d.provider === prov).map((d) => d.kind);
  assert.ok(kinds("1rpc").includes("stale_head"));
  assert.ok(kinds("publicnode").includes("value_mismatch"));
  assert.ok(kinds("tenderly").includes("wrong_chain"));
  assert.equal(s.providers.find((p) => p.provider === "1rpc")!.fresh, false);
});

test("Solana token supply is compared only between answers at the same slot", () => {
  const r = chain("solana");
  const answered = r.providers.filter((p) => p.reads.usdcSupply?.ok);
  assert.ok(answered.length >= 1);
  // Give one answer a different value at a different slot: not comparable, so not a mismatch.
  const odd = answered[0];
  odd.reads.usdcSupply.value = { value: "123", slot: (odd.reads.usdcSupply.value!.slot ?? 0) + 99 };
  const s = scoreRound(r);
  assert.equal(s.discrepancies.filter((d) => d.kind === "value_mismatch" && d.what === "usdcSupply").length, 0);
});

test("older real round (17:30Z, local DNS failures) shows network faults, not wrong answers", () => {
  const s = scoreRound(chain("solana", fx("rounds-2026-12-02T1730Z.json")));
  assert.ok(s.discrepancies.some((d) => d.kind === "network"));
  assert.equal(s.discrepancies.filter((d) => d.severity === "critical").length, 0);
});

test("judge: the rank-1 gas miner's PublicNode HTML page (billed) fails; a structured answer passes", () => {
  const html = boughtFrom("4756");
  assert.match(judge({ intent: "GAS_PRICE_GENERAL", params: { chain: "base" } }, html, fx("signal-gas-publicnode-base-html.json"), specs.GAS_PRICE_GENERAL)!, /no structured data/);
  const good = boughtFrom("6194", "ethereum");
  assert.equal(judge({ intent: "GAS_PRICE_GENERAL", params: { chain: "ethereum" } }, good, fx("signal-gas-truvian-eth.json"), specs.GAS_PRICE_GENERAL), null);
  // The same good answer presented as an answer about Base is caught by the parameter check.
  assert.match(judge({ intent: "GAS_PRICE_GENERAL", params: { chain: "base" } }, good, fx("signal-gas-truvian-eth.json"), specs.GAS_PRICE_GENERAL)!, /chain/);
});

test("judge: on-chain metric answers that are an HTML page or carry only nulls fail", () => {
  const q = { intent: "ONCHAIN_METRIC_VERIFY_GENERAL", params: boughtFrom("3626").params };
  assert.match(judge(q, boughtFrom("3626"), fx("signal-ocm-blockchain-stats-html.json"), specs.ONCHAIN_METRIC_VERIFY_GENERAL)!, /no structured data/);
  assert.match(judge(q, boughtFrom("4435"), fx("signal-ocm-verifywire-invalid.json"), specs.ONCHAIN_METRIC_VERIFY_GENERAL)!, /empty answer/);
});

test("judge: a token-supply answer without total_supply fails; a signal from another miner fails", () => {
  const b = boughtFrom("4865");
  const q = { intent: "TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL", params: b.params };
  assert.match(judge(q, b, fx("signal-supply-por-attest.json"), specs.TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL)!, /total_supply/);
  const good = boughtFrom("6194", "ethereum");
  assert.match(judge({ intent: "GAS_PRICE_GENERAL", params: { chain: "ethereum" } }, { ...good, minerId: "4756" }, fx("signal-gas-truvian-eth.json"))!, /from miner 6194/);
});

test("budget: hard caps cannot be raised, spend persists, and the allowance stops at the cap", () => {
  const path = join(mkdtempSync(join(tmpdir(), "parallax-")), "spend.json");
  const b = new Budget(path, { totalCapUsd: 5, perAskCapUsd: 1 });
  assert.equal(b.totalCapUsd, HARD_TOTAL_CAP_USD);
  assert.equal(b.perAskCapUsd, HARD_PER_ASK_CAP_USD);
  for (let i = 0; i < 7; i++) b.record({ at: "t", intent: "X", minerId: "1", usd: 0.05, receipt: "0x" });
  assert.equal(b.allowance(), 0.05);
  b.record({ at: "t", intent: "X", minerId: "1", usd: 0.05, receipt: "0x" });
  assert.equal(b.allowance(), 0);
  assert.equal(new Budget(path).spent, 0.4);
  assert.throws(() => new Budget(null).record({ at: "t", intent: "X", minerId: "1", usd: 0.06, receipt: "0x" }));
  const run = new Budget(null, { runCapUsd: 0.02 });
  run.record({ at: "t", intent: "X", minerId: "1", usd: 0.02, receipt: "0x" });
  assert.equal(run.allowance(), 0);
});

test("tolerances: ratio for gas, relative for supply, absolute for an exact historical balance", () => {
  assert.equal(agrees(0.168, 0.19, { kind: "ratio", max: 3 }), true);
  assert.equal(agrees(0.168, 0.9, { kind: "ratio", max: 3 }), false);
  assert.equal(agrees(45005998544.87, 45010000000, { kind: "rel", max: 0.005 }), true);
  assert.equal(agrees(100, 102, { kind: "abs", max: 1 }), false);
});

test("plan: questions come from the round's own readings", () => {
  const rs = rounds();
  const qs = plan(rs, rs.map(scoreRound));
  const intents = qs.map((q) => `${q.intent}:${JSON.stringify(q.params)}`);
  assert.ok(intents.includes('GAS_PRICE_GENERAL:{"chain":"ethereum"}'));
  assert.ok(intents.includes('GAS_PRICE_GENERAL:{"chain":"base"}'));
  const ocm = qs.find((q) => q.intent === "ONCHAIN_METRIC_VERIFY_GENERAL")!;
  assert.equal(ocm.params.block, chain("ethereum", rs).commonHeight);
  assert.ok(ocm.rpc && ocm.rpc.value > 0);
  // No Base provider disagreed on supply in this round, so no Base supply question is bought.
  assert.equal(qs.some((q) => JSON.stringify(q.params).includes("Base")), false);
});

test("investigate: a billed HTML answer is recorded with its receipt and the next ranked miner is asked", async () => {
  const miners = [
    { id: "4756", slug: "gas-publicnode-rpc", scores: [{ intent_id: "GAS_PRICE_GENERAL", epoch_id: 102, rank: 1, score: 0.85 }] },
    { id: "6194", slug: "truvian-onchain-truth", scores: [{ intent_id: "GAS_PRICE_GENERAL", epoch_id: 102, rank: 5, score: 0.11 }] },
  ];
  assert.deepEqual(rankFor("GAS_PRICE_GENERAL", miners).map((r) => r.minerId), ["4756", "6194"]);
  const signals: Record<string, any> = {
    [boughtFrom("4756").signalHash!]: fx("signal-gas-publicnode-base-html.json"),
    [boughtFrom("6194", "ethereum").signalHash!]: fx("signal-gas-truvian-eth.json"),
  };
  const asked: string[] = [];
  const budget = new Budget(null);
  const f = await investigate(
    { intent: "GAS_PRICE_GENERAL", params: { chain: "ethereum" }, field: "gas_price_gwei", why: "test", rpc: { value: 0.1925, unit: "gwei", basis: "test", tolerance: { kind: "ratio", max: 3 } }, dissent: [] },
    {
      signer: { address: "0x0", personalSign: async () => "0x" },
      miners,
      budget,
      ask: async (_s, minerId) => {
        asked.push(minerId);
        return minerId === "4756" ? boughtFrom("4756") : boughtFrom("6194", "ethereum");
      },
      lookup: async (h) => signals[h] ?? null,
      spec: async () => specs.GAS_PRICE_GENERAL,
      sleep: async () => {},
    },
  );
  assert.deepEqual(asked, ["4756", "6194"]);
  assert.match(f.attempts[0].checkFailure!, /no structured data/);
  assert.equal(f.attempts[0].paidUsd, 0.01);
  assert.equal(f.attempts[1].checkFailure, null);
  assert.equal(f.attempts[1].agreesWithRpc, true);
  assert.equal(f.outcome, "confirmed_rpc");
  assert.equal(budget.runSpent, 0.02);
});

test("investigate: nothing is asked once the cap is spent", async () => {
  const budget = new Budget(null, { runCapUsd: 0 });
  let calls = 0;
  const f = await investigate(
    { intent: "GAS_PRICE_GENERAL", params: { chain: "base" }, field: "gas_price_gwei", why: "t", rpc: null, dissent: [] },
    {
      signer: { address: "0x0", personalSign: async () => "0x" },
      miners: [{ id: "1", scores: [{ intent_id: "GAS_PRICE_GENERAL", epoch_id: 1, rank: 1, score: 1 }] }],
      budget,
      ask: async () => {
        calls++;
        throw new Error("unreachable");
      },
      spec: async () => null,
      sleep: async () => {},
    },
  );
  assert.equal(calls, 0);
  assert.match(f.attempts[0].error!, /cap/);
  assert.equal(f.outcome, "not_asked");
});

test("outcomeOf: only answers that passed the record check count", () => {
  assert.equal(outcomeOf([{ minerId: "1", rank: 1, receipt: "0x1", checkFailure: "html" }]), "no_trusted_answer");
  assert.equal(outcomeOf([{ minerId: "1", rank: 1, receipt: "0x1", checkFailure: null, agreesWithRpc: false }]), "contradicted_rpc");
  assert.equal(
    outcomeOf([
      { minerId: "1", rank: 1, receipt: "0x1", checkFailure: null, agreesWithRpc: false },
      { minerId: "2", rank: 2, receipt: "0x2", checkFailure: null, agreesWithRpc: true },
    ]),
    "split",
  );
});

test("quarantine: a miner whose paid answer failed the check is held for the window, then asked again", async () => {
  const { Quarantine } = await import("../src/quarantine.ts");
  let now = Date.parse("2026-12-02T18:00:00Z");
  const q = new Quarantine(null, 6, () => now);
  q.add([{ intent: "GAS_PRICE_GENERAL", params: {}, why: "", rpc: null, outcome: "no_trusted_answer", attempts: [{ minerId: "4756", rank: 1, receipt: "0xe3ec", checkFailure: "the miner returned no structured data" }, { minerId: "4756", rank: 1, error: "expected a 402 challenge, got 503" }] }]);
  assert.match(q.reason("GAS_PRICE_GENERAL", "4756")!, /no structured data/);
  assert.equal(q.reason("ONCHAIN_METRIC_VERIFY_GENERAL", "4756"), null);
  now += 7 * 3600_000;
  assert.equal(q.reason("GAS_PRICE_GENERAL", "4756"), null);
});

test("real round (2026-12-03 14:27Z): one Base head read 10 s late does not make the other five stale", () => {
  const r = (JSON.parse(readFileSync(new URL("./fixtures/rounds-2026-12-03T1426Z.json", import.meta.url), "utf8")) as ChainRound[]).find((c) => c.chain === "base")!;
  const s = scoreRound(r);
  assert.equal(s.bestHead! - s.providers.find((p) => p.provider === "drpc")!.head!, 63); // what the old best-head rule saw
  assert.equal(s.discrepancies.filter((d) => d.kind === "stale_head").length, 0);
  assert.equal(s.providers.find((p) => p.provider === "1rpc")!.lag, 0);
});
