// Service assurance commands over everything recorded in runs/.
//   tsx src/assure.ts sla    [--runs runs] [--contracts sla/contracts.json] [--out reports]
//   tsx src/assure.ts claims [--runs runs] [--contracts sla/contracts.json] [--out reports] claims/a.json [claims/b.json ...]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { adjudicate, assessAll, loadRounds, type Assessment, type Claim, type Contracts, type Verdict } from "./sla.ts";

const NOTICE = "Contract terms are ILLUSTRATIVE examples written for this demo, not any provider's real terms. The measured endpoints are public and keyless: they have no contract and owe no credits.";

export function slaMarkdown(as: Assessment[], meta: { from: string; to: string; rounds: number }): string {
  const out = [`# Parallax service assurance report`, "", NOTICE, ""];
  out.push(`Measured window: ${meta.from} to ${meta.to} (${meta.rounds} chain rounds). Samples are probing rounds, not continuous time. Credits are what the illustrative schedule would owe if this window's performance held for the billing month.`, "");
  out.push("| Provider | Samples | Availability (target) | Down / excluded | Stale (limit) | p95 head ms (target) | Correctness incidents | Tier reached | Credit |");
  out.push("|---|---|---|---|---|---|---|---|---|");
  for (const a of [...as].sort((x, y) => y.credit.totalPct - x.credit.totalPct || x.key.localeCompare(y.key))) {
    out.push(
      `| ${a.key} | ${a.window.samples} | ${a.availability.pct ?? "-"}% (${a.availability.targetPct}%) | ${a.availability.down} / ${a.availability.excluded} | ${a.freshness.breaches}/${a.freshness.of} (${a.freshness.maxLagBlocks}) | ${a.latency.p95Ms ?? "-"} (${a.latency.targetMs}) | ${a.correctness.incidents} | ${a.tier} | ${a.credit.totalPct}% = $${a.credit.usd} of $${a.credit.monthlyFeeUsd} |`,
    );
  }
  out.push("", "## Evidence", "");
  for (const a of as) {
    const lines = [...a.evidence.down.map((e) => ["down", e] as const), ...a.evidence.excluded.map((e) => ["excluded", e] as const), ...a.evidence.stale.map((e) => ["stale", e] as const), ...a.evidence.incidents.map((e) => ["incorrect", e] as const)];
    if (!lines.length && a.latency.met) continue;
    out.push(`**${a.key}** (${a.tier}; credit ${a.credit.totalPct}%: availability ${a.credit.availabilityPct}, freshness ${a.credit.freshnessPct}, latency ${a.credit.latencyPct}, correctness ${a.credit.correctnessPct})`, "");
    for (const [k, e] of lines) out.push(`- ${k}: ${e.what} — ${e.count}x, ${e.first} to ${e.last}`);
    if (!a.latency.met) out.push(`- latency: p95 ${a.latency.p95Ms} ms over the ${a.latency.targetMs} ms target`);
    out.push("");
  }
  return out.join("\n");
}

export function claimsMarkdown(vs: Verdict[]): string {
  const out = ["# Service-credit claim adjudication", "", NOTICE, ""];
  out.push("| Claim | Provider | Breach claimed | Credit asked | Verdict | Credit supported |", "|---|---|---|---|---|---|");
  for (const v of vs) out.push(`| ${v.claim.id} | ${v.claim.provider} | ${v.claim.breach} | ${v.claim.claimedCreditPct}% | **${v.verdict}** | ${v.supportedCreditPct}% ($${v.supportedCreditUsd}) |`);
  out.push("");
  for (const v of vs) {
    out.push(`## ${v.claim.id}: ${v.verdict}`, "", `Claim by ${v.claim.claimant}, ${v.claim.period.from} to ${v.claim.period.to}: "${v.claim.statement}"`, "");
    for (const r of v.reasons) out.push(`- ${r}`);
    for (const e of v.evidence) out.push(`- evidence: ${e.what} — ${e.count}x, ${e.first} to ${e.last}`);
    out.push("");
  }
  return out.join("\n");
}

async function main(argv: string[]) {
  const cmd = argv[0];
  const opt = (n: string, d: string) => {
    const i = argv.indexOf(`--${n}`);
    return i >= 0 ? argv[i + 1] : d;
  };
  const runs = opt("runs", "runs");
  const outDir = opt("out", "reports");
  const contracts: Contracts = JSON.parse(readFileSync(opt("contracts", "sla/contracts.json"), "utf8"));
  const rounds = loadRounds(runs);
  if (!rounds.length) throw new Error(`no recorded rounds under ${runs}`);
  const times = rounds.map((r) => r.startedAt).sort();
  mkdirSync(outDir, { recursive: true });
  if (cmd === "sla") {
    const as = assessAll(rounds, contracts);
    const meta = { from: times[0], to: times[times.length - 1], rounds: rounds.length, notice: NOTICE };
    writeFileSync(join(outDir, "sla.json"), JSON.stringify({ schema: "parallax-sla/1", ...meta, contracts, providers: as }, null, 1));
    writeFileSync(join(outDir, "sla.md"), slaMarkdown(as, meta));
    for (const a of as) console.log(`${a.key.padEnd(24)} avail ${String(a.availability.pct ?? "-").padStart(7)}%  down ${a.availability.down} excl ${a.availability.excluded}  stale ${a.freshness.breaches}/${a.freshness.of}  p95 ${a.latency.p95Ms}  incidents ${a.correctness.incidents}  credit ${a.credit.totalPct}% $${a.credit.usd}`);
    console.log(`wrote ${join(outDir, "sla.md")}`);
  } else if (cmd === "claims") {
    const files = argv.slice(1).filter((a, i, all) => !a.startsWith("--") && !(all[i - 1] ?? "").startsWith("--"));
    const claims: Claim[] = files.flatMap((f) => {
      const j = JSON.parse(readFileSync(f, "utf8"));
      return Array.isArray(j) ? j : [j];
    });
    const vs = claims.map((c) => adjudicate(c, rounds, contracts));
    writeFileSync(join(outDir, "claims.json"), JSON.stringify({ schema: "parallax-claims/1", notice: NOTICE, verdicts: vs }, null, 1));
    writeFileSync(join(outDir, "claims.md"), claimsMarkdown(vs));
    for (const v of vs) console.log(`${v.claim.id.padEnd(28)} ${v.verdict.padEnd(8)} supported ${v.supportedCreditPct}%  ${v.reasons[0]}`);
    console.log(`wrote ${join(outDir, "claims.md")}`);
  } else {
    console.error("usage: tsx src/assure.ts sla|claims [--runs runs] [--contracts sla/contracts.json] [--out reports] [claim files]");
    process.exit(2);
  }
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, "/")}` || process.argv[1]?.endsWith("assure.ts")) await main(process.argv.slice(2));
