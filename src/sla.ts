// Service assurance: measure each provider against an (illustrative) contract over every recorded round, work out the
// credit tier it reached, and adjudicate service-credit claims with evidence. Pure functions over recorded rounds.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ChainRound } from "./probe.ts";
import { scoreRound, type Discrepancy } from "./score.ts";

export interface ContractClass {
  label: string;
  chains: string[];
  monthlyFeeUsd: number;
  availabilityTargetPct: number;
  freshness: { maxLagBlocks: Record<string, number>; targetPct: number };
  latencyP95TargetMs: number;
  credits: {
    availability: { belowPct: number; creditPct: number }[];
    freshnessBelowTarget: number;
    latencyAboveTarget: number;
    perCorrectnessIncident: number;
    capPct: number;
  };
  exclusions: { faults: string[]; why: string };
}

export interface Contracts {
  classes: Record<string, ContractClass>;
}

/** One provider at one round: the unit of measurement. */
export interface Sample {
  at: string;
  chain: string;
  provider: string;
  /** true up, false down (provider-side), null excluded (the call never reached the provider). */
  up: boolean | null;
  fault?: string;
  status?: number;
  detail?: string;
  lag?: number;
  latencyMs?: number;
  incidents: Discrepancy[];
  /** Other calls in this round that never reached the provider (our network): name and detail. */
  ourSide: string[];
}

export const providerKey = (chain: string, provider: string) => `${chain}/${provider}`;

export function loadRounds(dir: string): ChainRound[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((d) => existsSync(join(dir, d, "rounds.json")))
    .sort()
    .flatMap((d) => JSON.parse(readFileSync(join(dir, d, "rounds.json"), "utf8")) as ChainRound[]);
}

export function samplesOf(rounds: ChainRound[], excluded: (chain: string) => string[]): Sample[] {
  const out: Sample[] = [];
  for (const r of rounds) {
    const score = scoreRound(r);
    for (const o of r.providers) {
      const others: [string, any][] = [["eth_chainId", o.chainId], ["gas price", o.gasPriceWei], ["block at common height", o.common], ...Object.entries(o.reads)];
      const ourSide = others.filter(([, c]) => c && !c.ok && c.fault === "network").map(([n, c]) => `${n}: ${c.detail}`);
      const incidents = score.discrepancies.filter((d) => d.provider === o.provider && d.severity === "critical");
      if (o.head.ok) {
        out.push({ at: r.startedAt, chain: r.chain, provider: o.provider, up: true, lag: score.providers.find((p) => p.provider === o.provider)?.lag ?? 0, latencyMs: o.head.latencyMs, incidents, ourSide });
      } else {
        const ex = excluded(r.chain).includes(o.head.fault ?? "");
        out.push({ at: r.startedAt, chain: r.chain, provider: o.provider, up: ex ? null : false, fault: o.head.fault, status: o.head.status, detail: o.head.detail, incidents, ourSide });
      }
    }
  }
  return out;
}

export function classFor(contracts: Contracts, chain: string): [string, ContractClass] {
  const hit = Object.entries(contracts.classes).find(([, c]) => c.chains.includes(chain));
  if (!hit) throw new Error(`no contract class covers ${chain}`);
  return hit;
}

export const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1e5) / 1e3 : null);

/** Nearest-rank p95. */
export function p95(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.ceil(0.95 * s.length) - 1];
}

/** The availability credit tier: the deepest tier whose threshold the measured availability falls below. */
export function availabilityCredit(availabilityPct: number | null, tiers: ContractClass["credits"]["availability"]): number {
  if (availabilityPct === null) return 0;
  let credit = 0;
  for (const t of tiers) if (availabilityPct < t.belowPct) credit = Math.max(credit, t.creditPct);
  return credit;
}

export interface EvidenceLine {
  what: string;
  count: number;
  first: string;
  last: string;
}

/** Group failures by their signature (fault, status, message) with first and last time seen. */
export function evidence(samples: Sample[], pick: (s: Sample) => string | null): EvidenceLine[] {
  const m = new Map<string, EvidenceLine>();
  for (const s of samples) {
    const what = pick(s);
    if (!what) continue;
    const e = m.get(what) ?? { what, count: 0, first: s.at, last: s.at };
    e.count++;
    if (s.at < e.first) e.first = s.at;
    if (s.at > e.last) e.last = s.at;
    m.set(what, e);
  }
  return [...m.values()].sort((a, b) => b.count - a.count);
}

const failSignature = (s: Sample) => `${s.fault}${s.status ? ` HTTP ${s.status}` : ""}: ${(s.detail ?? "").replace(/^\{"type":"https:\/\/developers\.cloudflare\.com[^"]*","title":"([^"]*)".*$/, "$1").slice(0, 90)}`;

export interface Assessment {
  key: string;
  chain: string;
  provider: string;
  contractClass: string;
  window: { from: string; to: string; samples: number };
  availability: { up: number; down: number; excluded: number; pct: number | null; targetPct: number; met: boolean };
  freshness: { breaches: number; of: number; freshPct: number | null; maxLagBlocks: number; targetPct: number; met: boolean; worstLag: number | null };
  latency: { p95Ms: number | null; targetMs: number; met: boolean };
  correctness: { incidents: number; met: boolean };
  credit: { availabilityPct: number; freshnessPct: number; latencyPct: number; correctnessPct: number; totalPct: number; usd: number; monthlyFeeUsd: number };
  tier: string;
  evidence: { down: EvidenceLine[]; excluded: EvidenceLine[]; stale: EvidenceLine[]; incidents: EvidenceLine[] };
}

export function assess(samples: Sample[], chain: string, provider: string, contracts: Contracts): Assessment {
  const [className, c] = classFor(contracts, chain);
  const mine = samples.filter((s) => s.chain === chain && s.provider === provider);
  const up = mine.filter((s) => s.up === true);
  const down = mine.filter((s) => s.up === false);
  const excluded = mine.filter((s) => s.up === null);
  const availabilityPct = pct(up.length, up.length + down.length);
  const maxLag = c.freshness.maxLagBlocks[chain];
  const stale = up.filter((s) => (s.lag ?? 0) > maxLag);
  const freshPct = pct(up.length - stale.length, up.length);
  const p = p95(up.map((s) => s.latencyMs!).filter((x) => x !== undefined));
  const incidents = mine.flatMap((s) => s.incidents.map((d) => ({ ...s, d })));

  // With no counted sample (every failure on our side) there is nothing to hold against the provider.
  const availOk = availabilityPct === null || availabilityPct >= c.availabilityTargetPct;
  const freshOk = freshPct === null || freshPct >= c.freshness.targetPct;
  const latOk = p === null || p <= c.latencyP95TargetMs;
  const aCredit = availabilityCredit(availabilityPct, c.credits.availability);
  const fCredit = freshOk ? 0 : c.credits.freshnessBelowTarget;
  const lCredit = latOk ? 0 : c.credits.latencyAboveTarget;
  const kCredit = incidents.length * c.credits.perCorrectnessIncident;
  const total = Math.min(c.credits.capPct, aCredit + fCredit + lCredit + kCredit);
  const tier = availabilityPct === null ? "not measured" : aCredit === 0 ? `met ${c.availabilityTargetPct}%` : `below ${Math.min(...c.credits.availability.filter((t) => availabilityPct < t.belowPct).map((t) => t.belowPct))}%`;
  const ats = mine.map((s) => s.at).sort();
  return {
    key: providerKey(chain, provider),
    chain,
    provider,
    contractClass: className,
    window: { from: ats[0] ?? "", to: ats[ats.length - 1] ?? "", samples: mine.length },
    availability: { up: up.length, down: down.length, excluded: excluded.length, pct: availabilityPct, targetPct: c.availabilityTargetPct, met: availOk },
    freshness: { breaches: stale.length, of: up.length, freshPct, maxLagBlocks: maxLag, targetPct: c.freshness.targetPct, met: freshOk, worstLag: up.length ? Math.max(...up.map((s) => s.lag ?? 0)) : null },
    latency: { p95Ms: p, targetMs: c.latencyP95TargetMs, met: latOk },
    correctness: { incidents: incidents.length, met: incidents.length === 0 },
    credit: { availabilityPct: aCredit, freshnessPct: fCredit, latencyPct: lCredit, correctnessPct: kCredit, totalPct: total, usd: Math.round(c.monthlyFeeUsd * total) / 100, monthlyFeeUsd: c.monthlyFeeUsd },
    tier,
    evidence: {
      down: evidence(down, failSignature),
      excluded: evidence(excluded, (s) => `${failSignature(s)} (our side: excluded)`),
      stale: evidence(stale, (s) => `head ${s.lag} blocks behind the median head (limit ${maxLag})`),
      incidents: evidence(
        incidents.map((x) => ({ ...x, fault: `${x.d.kind} on ${x.d.what}: ${JSON.stringify(x.d.evidence).slice(0, 120)}` })),
        (s) => s.fault ?? null,
      ),
    },
  };
}

export function assessAll(rounds: ChainRound[], contracts: Contracts): Assessment[] {
  const samples = samplesOf(rounds, (chain) => classFor(contracts, chain)[1].exclusions.faults);
  const keys = [...new Set(samples.map((s) => providerKey(s.chain, s.provider)))];
  return keys.map((k) => {
    const [chain, ...rest] = k.split("/");
    return assess(samples, chain, rest.join("/"), contracts);
  });
}

// ---- Claims ----------------------------------------------------------------------------------------------------

export interface Claim {
  id: string;
  claimant: string;
  provider: string; // "<chain>/<provider id>"
  period: { from: string; to: string };
  breach: "availability" | "freshness" | "latency" | "correctness";
  /** What the claimant says happened (free text, kept in the verdict). */
  statement: string;
  /** Credit asked for, % of the monthly fee. */
  claimedCreditPct: number;
}

export interface Verdict {
  claim: Claim;
  verdict: "VALID" | "INVALID";
  /** Credit supported by the measurements for this breach, % of the monthly fee (may be less than claimed). */
  supportedCreditPct: number;
  supportedCreditUsd: number;
  reasons: string[];
  measured: Partial<Assessment>;
  evidence: EvidenceLine[];
}

export function adjudicate(claim: Claim, rounds: ChainRound[], contracts: Contracts): Verdict {
  const [chain, ...rest] = claim.provider.split("/");
  const provider = rest.join("/");
  const inWindow = rounds.filter((r) => r.chain === chain && r.startedAt >= claim.period.from && r.startedAt <= claim.period.to);
  const [, c] = classFor(contracts, chain);
  const samples = samplesOf(inWindow, () => c.exclusions.faults);
  const reasons: string[] = [];
  const base = { claim, supportedCreditPct: 0, supportedCreditUsd: 0 };
  if (!samples.some((s) => s.provider === provider)) {
    return { ...base, verdict: "INVALID", reasons: [`no measurements of ${claim.provider} between ${claim.period.from} and ${claim.period.to}`], measured: {}, evidence: [] };
  }
  const a = assess(samples, chain, provider, contracts);
  let credit = 0;
  let ev: EvidenceLine[] = [];
  let breached = false;
  if (claim.breach === "availability") {
    breached = !a.availability.met;
    credit = a.credit.availabilityPct;
    ev = [...a.evidence.down, ...a.evidence.excluded];
    reasons.push(
      a.availability.pct === null
        ? `availability not measurable in this window: no request reached the provider (target ${a.availability.targetPct}%)`
        : `measured availability ${a.availability.pct}% over ${a.availability.up + a.availability.down} counted samples (${a.availability.down} down), target ${a.availability.targetPct}%`,
    );
    if (a.availability.excluded) reasons.push(`${a.availability.excluded} sample(s) excluded: the call never reached the provider (${c.exclusions.faults.join(", ")} on our side), so they are not provider downtime`);
    const mine = samples.filter((x) => x.provider === provider && x.up === true && x.ourSide.length);
    if (mine.length) {
      reasons.push(`in ${mine.length} round(s) another call to this provider failed on our side (DNS/connection) while its head call answered, e.g. ${mine[0].at} ${mine[0].ourSide[0]}`);
      ev = [...ev, ...evidence(mine, (x) => `our side, provider answered the head call: ${x.ourSide.join("; ").slice(0, 100)}`)];
    }
    if (!breached && a.availability.excluded && a.availability.down === 0) reasons.push("every failure in the claimed window was on our side of the network; the provider answered whenever our requests reached it");
  } else if (claim.breach === "freshness") {
    breached = !a.freshness.met;
    credit = a.credit.freshnessPct;
    ev = a.evidence.stale;
    reasons.push(`${a.freshness.breaches} of ${a.freshness.of} answered samples were more than ${a.freshness.maxLagBlocks} blocks behind (fresh ${a.freshness.freshPct ?? "n/a"}%, target ${a.freshness.targetPct}%); worst lag ${a.freshness.worstLag}`);
  } else if (claim.breach === "latency") {
    breached = !a.latency.met;
    credit = a.credit.latencyPct;
    reasons.push(`head-call p95 latency ${a.latency.p95Ms} ms against a ${a.latency.targetMs} ms target`);
  } else {
    breached = !a.correctness.met;
    credit = a.credit.correctnessPct;
    ev = a.evidence.incidents;
    reasons.push(`${a.correctness.incidents} correctness incident(s) (wrong hash, value or chain) in ${a.window.samples} samples`);
  }
  credit = Math.min(credit, c.credits.capPct);
  if (breached && credit < claim.claimedCreditPct) reasons.push(`breach confirmed, but the schedule supports ${credit}% of the fee, not the ${claim.claimedCreditPct}% claimed`);
  if (breached && credit > claim.claimedCreditPct) reasons.push(`the schedule supports ${credit}%; the claim asked for ${claim.claimedCreditPct}%`);
  const supported = breached ? Math.min(credit, Math.max(claim.claimedCreditPct, 0) || credit) : 0;
  return {
    claim,
    verdict: breached ? "VALID" : "INVALID",
    supportedCreditPct: supported,
    supportedCreditUsd: Math.round(c.monthlyFeeUsd * supported) / 100,
    reasons: breached ? reasons : [`no ${claim.breach} breach in the measurements`, ...reasons],
    measured: { window: a.window, availability: a.availability, freshness: a.freshness, latency: a.latency, correctness: a.correctness },
    evidence: ev,
  };
}
