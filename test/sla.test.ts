// SLA math and claim adjudication on rounds recorded on 2026-12-02 (17:30Z and 17:32Z), with the illustrative
// contracts in sla/contracts.json. The correctness test mutates one hash of a real round and says so.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { ChainRound } from "../src/probe.ts";
import { adjudicate, assess, assessAll, availabilityCredit, p95, samplesOf, type Claim, type Contracts } from "../src/sla.ts";

const fx = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8"));
const contracts: Contracts = JSON.parse(readFileSync(new URL("../sla/contracts.json", import.meta.url), "utf8"));
const rounds = (): ChainRound[] => [...fx("rounds-2026-12-02T1730Z.json"), ...fx("rounds-2026-12-02T1732Z.json")];
const WHOLE = { from: "2026-12-02T00:00:00Z", to: "2026-12-03T00:00:00Z" };
const claim = (c: Partial<Claim>): Claim => ({ id: "t", claimant: "test", provider: "", period: WHOLE, breach: "availability", statement: "", claimedCreditPct: 100, ...c });

test("p95 is nearest-rank", () => {
  assert.equal(p95([]), null);
  assert.equal(p95([5]), 5);
  assert.equal(p95(Array.from({ length: 20 }, (_, i) => i + 1)), 19);
  assert.equal(p95(Array.from({ length: 100 }, (_, i) => i + 1)), 95);
});

test("availability credit takes the deepest tier the measurement falls below", () => {
  const tiers = contracts.classes["evm-rpc-standard"].credits.availability;
  assert.equal(availabilityCredit(100, tiers), 0);
  assert.equal(availabilityCredit(99.9, tiers), 0);
  assert.equal(availabilityCredit(99.5, tiers), 10);
  assert.equal(availabilityCredit(97, tiers), 25);
  assert.equal(availabilityCredit(94.9, tiers), 100);
  assert.equal(availabilityCredit(null, tiers), 0);
});

test("samples: our own DNS failures are excluded, provider failures count as down", () => {
  const s = samplesOf(rounds(), () => ["network"]);
  const solana = s.filter((x) => x.chain === "solana" && (x.provider === "mainnet-beta" || x.provider === "publicnode") && x.fault === "network");
  assert.equal(solana.length, 2); // both ENOTFOUND in the 17:30 round
  assert.ok(solana.every((x) => x.up === null));
  const llama = s.filter((x) => x.provider === "llamarpc");
  assert.equal(llama.length, 2);
  assert.ok(llama.every((x) => x.up === false && x.status === 525));
});

test("assess: llamarpc is 0% available over both rounds, 100% credit, evidence names HTTP 525", () => {
  const a = assessAll(rounds(), contracts).find((x) => x.key === "ethereum/llamarpc")!;
  assert.equal(a.availability.pct, 0);
  assert.equal(a.availability.down, 2);
  assert.equal(a.credit.totalPct, 100);
  assert.equal(a.credit.usd, 500);
  assert.match(a.evidence.down[0].what, /HTTP 525.*SSL handshake failed/);
  const pn = assessAll(rounds(), contracts).find((x) => x.key === "ethereum/publicnode")!;
  assert.equal(pn.availability.pct, 100);
  assert.equal(pn.credit.availabilityPct, 0);
});

test("claim: llamarpc availability is VALID with evidence", () => {
  const v = adjudicate(claim({ provider: "ethereum/llamarpc" }), rounds(), contracts);
  assert.equal(v.verdict, "VALID");
  assert.equal(v.supportedCreditPct, 100);
  assert.ok(v.evidence.some((e) => /525/.test(e.what)));
});

test("claim: a Solana outage that was our own DNS failure is INVALID", () => {
  const v = adjudicate(claim({ provider: "solana/mainnet-beta", period: { from: "2026-12-02T17:30:00Z", to: "2026-12-02T17:31:30Z" }, claimedCreditPct: 10 }), rounds(), contracts);
  assert.equal(v.verdict, "INVALID");
  assert.equal(v.measured.availability!.excluded, 1);
  assert.equal(v.measured.availability!.down, 0);
  assert.ok(v.reasons.some((r) => /our side/.test(r)));
  assert.ok(v.evidence.some((e) => /ENOTFOUND/.test(e.what)));
});

test("claim: wrong-hash claim against a provider that agreed with the majority is INVALID; after a mutated hash it is VALID", () => {
  const c = claim({ provider: "ethereum/drpc", breach: "correctness", claimedCreditPct: 10 });
  assert.equal(adjudicate(c, rounds(), contracts).verdict, "INVALID");
  const rs = rounds();
  const eth = rs.find((r) => r.chain === "ethereum" && r.startedAt.startsWith("2026-12-02T17:32"))!;
  eth.providers.find((p) => p.provider === "drpc")!.common!.value = "0x" + "cd".repeat(32); // mutation, not a live event
  const v = adjudicate(c, rs, contracts);
  assert.equal(v.verdict, "VALID");
  assert.equal(v.supportedCreditPct, 10);
});

test("claim: an over-claim is cut to the schedule; a claim outside the measured window is INVALID", () => {
  const rs = rounds();
  const a = assess(samplesOf(rs, () => ["network"]), "ethereum", "llamarpc", contracts);
  assert.equal(a.credit.availabilityPct, 100);
  const tatum = adjudicate(claim({ provider: "solana/tatum", breach: "latency", claimedCreditPct: 25 }), rs, contracts);
  assert.equal(tatum.verdict, "VALID"); // 7.8 s head latency in the 17:32 round
  assert.equal(tatum.supportedCreditPct, 5);
  const outside = adjudicate(claim({ provider: "ethereum/llamarpc", period: { from: "2026-11-01T00:00:00Z", to: "2026-11-02T00:00:00Z" } }), rs, contracts);
  assert.equal(outside.verdict, "INVALID");
  assert.match(outside.reasons[0], /no measurements/);
});

test("claim: a DNS failure on a side call while the head answered is our side, not downtime (1rpc, 17:30 round)", () => {
  const v = adjudicate(claim({ provider: "ethereum/1rpc", claimedCreditPct: 10 }), rounds(), contracts);
  assert.equal(v.verdict, "INVALID");
  assert.equal(v.measured.availability!.down, 0);
  assert.ok(v.reasons.some((r) => /eth_chainId: ENOTFOUND/.test(r)));
});
