// Scoring one round on one chain, and the discrepancies it shows. Pure: it takes recorded observations and returns
// a scorecard, so the tests replay real rounds.
import type { CallResult } from "./rpc.ts";
import type { ChainRound, ProviderObs } from "./probe.ts";

export type Severity = "critical" | "warn" | "info";

export interface Discrepancy {
  chain: string;
  provider: string;
  kind: string;
  severity: Severity;
  /** What was asked (method or read name). */
  what: string;
  evidence: Record<string, unknown>;
}

export interface ProviderScore {
  provider: string;
  url: string;
  available: boolean;
  head: number | null;
  /** Blocks/slots behind the median head of this round (0 when at or ahead of it). */
  lag: number | null;
  /** Seconds between the head's own timestamp and our wall clock. */
  ageSec: number | null;
  fresh: boolean;
  /** Agrees with the majority block hash at the common height (null: no answer or no majority to compare with). */
  hashAgrees: boolean | null;
  readsAgree: Record<string, boolean | null>;
  latencyMs: number | null;
  callsOk: number;
  calls: number;
  score: number;
  flags: string[];
}

export interface ChainScore {
  chain: string;
  startedAt: string;
  commonHeight: number | null;
  bestHead: number | null;
  majorityHash: string | null;
  majorityReads: Record<string, string | null>;
  providers: ProviderScore[];
  discrepancies: Discrepancy[];
}

const SEVERITY: Record<string, Severity> = {
  hash_mismatch: "critical",
  value_mismatch: "critical",
  wrong_chain: "critical",
  stale_head: "warn",
  old_head: "warn",
  missing_common_block: "warn",
  html: "warn",
  non_json: "warn",
  timeout: "warn",
  network: "warn",
  http: "warn",
  rpc_error: "warn",
  bad_shape: "warn",
  no_majority: "warn",
  rate_limited: "info",
  unsupported: "info",
};

/**
 * The value most providers gave, if it is a strict majority of those that answered and at least two agree.
 * Otherwise null: we do not pick a side when the answers split.
 */
export function majority(values: string[]): string | null {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best: string | null = null;
  let n = 0;
  for (const [v, c] of counts) if (c > n) [best, n] = [v, c];
  return best !== null && n >= 2 && n * 2 > values.length ? best : null;
}

const calls = (o: ProviderObs): CallResult[] => [o.chainId, o.head, o.gasPriceWei, o.common, ...Object.values(o.reads)].filter((c): c is CallResult => !!c);

/**
 * Solana reads carry the slot they were answered at; only answers at the same slot are compared, and the slot most
 * providers answered at is the one used. EVM reads are all at the common height, so they are compared directly.
 */
function readGroups(round: ChainRound, name: string): { slot?: number; values: Map<string, string> } {
  const answered = round.providers.filter((o) => o.reads[name]?.ok).map((o) => ({ p: o.provider, r: o.reads[name].value! }));
  if (round.kind !== "solana" || name === "tokenProgramLamports") return { values: new Map(answered.map((a) => [a.p, a.r.value])) };
  const slot = majority(answered.map((a) => String(a.r.slot)));
  if (slot === null) return { values: new Map() };
  return { slot: Number(slot), values: new Map(answered.filter((a) => String(a.r.slot) === slot).map((a) => [a.p, a.r.value])) };
}

export function scoreRound(round: ChainRound): ChainScore {
  const cfg = round.config;
  const ds: Discrepancy[] = [];
  const add = (provider: string, kind: string, what: string, evidence: Record<string, unknown>) =>
    ds.push({ chain: round.chain, provider, kind, severity: SEVERITY[kind] ?? "warn", what, evidence });

  const heads = round.providers.filter((o) => o.head.ok).map((o) => o.head.value!.height);
  const bestHead = heads.length ? Math.max(...heads) : null;
  // Lag is measured against the median head, not the highest: a provider whose head was read late (after a slow
  // first call; seen live on 1rpc at 2026-12-03 14:27Z, 60 Base blocks "ahead") must not make everyone else stale.
  const sortedHeads = [...heads].sort((a, b) => a - b);
  const refHead = heads.length ? sortedHeads[Math.floor((sortedHeads.length - 1) / 2)] : null;
  const hashes = round.providers.filter((o) => o.common?.ok && typeof o.common.value === "string").map((o) => o.common!.value as string);
  const majorityHash = majority(hashes);
  if (hashes.length >= 2 && majorityHash === null) add("*", "no_majority", "block hash at common height", { height: round.commonHeight, answers: hashes });

  const readNames = [...new Set(round.providers.flatMap((o) => Object.keys(o.reads)))];
  const groups = Object.fromEntries(readNames.map((n) => [n, readGroups(round, n)]));
  const majorityReads: Record<string, string | null> = Object.fromEntries(readNames.map((n) => [n, majority([...groups[n].values.values()])]));

  const providers: ProviderScore[] = round.providers.map((o) => {
    const flags: string[] = [];
    const flag = (kind: string, what: string, evidence: Record<string, unknown>) => {
      flags.push(kind);
      add(o.provider, kind, what, evidence);
    };
    const failed = (what: string, c: CallResult | undefined) => {
      if (c && !c.ok) flag(c.fault ?? "rpc_error", what, { status: c.status, detail: c.detail, latencyMs: c.latencyMs });
    };
    const all = calls(o);
    const callsOk = all.filter((c) => c.ok).length;
    if (!o.head.ok) {
      failed("head", o.head);
      return { provider: o.provider, url: o.url, available: false, head: null, lag: null, ageSec: null, fresh: false, hashAgrees: null, readsAgree: {}, latencyMs: null, callsOk, calls: all.length, score: 0, flags };
    }
    if (o.chainId?.ok && cfg.chainIdHex && o.chainId.value !== cfg.chainIdHex) flag("wrong_chain", "eth_chainId", { expected: cfg.chainIdHex, got: o.chainId.value });
    const h = o.head.value!;
    const lag = Math.max(0, refHead! - h.height);
    const ageSec = h.timestamp !== undefined ? round.wallClockSec - h.timestamp : null;
    if (lag > cfg.staleAfter) flag("stale_head", "head", { head: h.height, medianHead: refHead, bestHead, lag, staleAfter: cfg.staleAfter });
    if (ageSec !== null && ageSec > cfg.maxAgeSec) flag("old_head", "head timestamp", { head: h.height, ageSec, maxAgeSec: cfg.maxAgeSec });
    const fresh = lag <= cfg.staleAfter && (ageSec === null || ageSec <= cfg.maxAgeSec);

    let hashAgrees: boolean | null = null;
    if (o.common && !o.common.ok) failed("block at common height", o.common);
    else if (o.common?.ok && o.common.value === null) flag("missing_common_block", "block at common height", { height: round.commonHeight, head: h.height });
    else if (o.common?.ok && typeof o.common.value === "string" && majorityHash !== null) {
      hashAgrees = o.common.value === majorityHash;
      if (!hashAgrees) flag("hash_mismatch", "block hash at common height", { height: round.commonHeight, got: o.common.value, majority: majorityHash, agreeing: hashes.filter((x) => x === majorityHash).length, of: hashes.length });
    }

    const readsAgree: Record<string, boolean | null> = {};
    for (const n of readNames) {
      const r = o.reads[n];
      readsAgree[n] = null;
      if (!r) continue;
      if (!r.ok) {
        failed(n, r); // no answer is not a wrong answer: it shows in the flags and the share of calls answered
        continue;
      }
      const m = majorityReads[n];
      const mine = groups[n].values.get(o.provider);
      if (m === null || mine === undefined) continue; // no majority, or answered at a different Solana slot
      readsAgree[n] = mine === m;
      if (!readsAgree[n]) flag("value_mismatch", n, { got: mine, majority: m, height: groups[n].slot ?? round.commonHeight });
    }
    failed("gas price", o.gasPriceWei);
    if (o.chainId && !o.chainId.ok) failed("eth_chainId", o.chainId);

    return { provider: o.provider, url: o.url, available: true, head: h.height, lag, ageSec, fresh, hashAgrees, readsAgree, latencyMs: o.head.latencyMs, callsOk, calls: all.length, score: points({ lag, staleAfter: cfg.staleAfter, ageSec, maxAgeSec: cfg.maxAgeSec, hashAgrees, readsAgree, latencyMs: o.head.latencyMs, callsOk, calls: all.length, critical: flags.some((f) => SEVERITY[f] === "critical") }), flags };
  });

  return { chain: round.chain, startedAt: round.startedAt, commonHeight: round.commonHeight, bestHead, majorityHash, majorityReads, providers, discrepancies: ds };
}

/**
 * 0-100. Freshness 30, consistency 40 (hash 25, fixed reads 15), latency 20, share of calls answered 10.
 * A critical disagreement (wrong chain, wrong hash, wrong value) caps the score at 40, whatever else is good.
 */
export function points(x: {
  lag: number;
  staleAfter: number;
  ageSec: number | null;
  maxAgeSec: number;
  hashAgrees: boolean | null;
  readsAgree: Record<string, boolean | null>;
  latencyMs: number;
  callsOk: number;
  calls: number;
  critical: boolean;
}): number {
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  let fresh = clamp(1 - x.lag / (2 * x.staleAfter + 1));
  if (x.ageSec !== null && x.ageSec > x.maxAgeSec) fresh = Math.min(fresh, 0.5 * clamp(1 - (x.ageSec - x.maxAgeSec) / x.maxAgeSec));
  const part = (v: boolean | null) => (v === true ? 1 : v === false ? 0 : 0.5);
  const reads = Object.values(x.readsAgree);
  const consistency = 25 * part(x.hashAgrees) + 15 * (reads.length ? reads.reduce((s, v) => s + part(v), 0) / reads.length : 0.5);
  const latency = clamp(1 - (x.latencyMs - 300) / 2700);
  const total = 30 * fresh + consistency + 20 * latency + 10 * (x.calls ? x.callsOk / x.calls : 0);
  return Math.round(x.critical ? Math.min(total, 40) : total);
}
