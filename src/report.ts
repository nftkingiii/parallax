// The per-run report: JSON for machines, a short markdown summary for people.
import type { ChainScore } from "./score.ts";
import type { Finding } from "./investigate.ts";

export interface TelegraphSection {
  enabled: boolean;
  reason?: string;
  network: string;
  signer?: string;
  ledgerBeforeUsd?: number | null;
  ledgerAfterUsd?: number | null;
  spentThisRunUsd: number;
  spentTotalUsd: number;
  totalCapUsd: number;
  perAskCapUsd: number;
  findings: Finding[];
}

export interface Report {
  schema: "parallax/1";
  runId: string;
  startedAt: string;
  finishedAt: string;
  vantage: string;
  chains: ChainScore[];
  telegraph: TelegraphSection;
}

const short = (h: unknown) => (typeof h === "string" && h.length > 18 ? `${h.slice(0, 10)}…${h.slice(-6)}` : String(h ?? "-"));
const yn = (v: boolean | null | undefined) => (v === true ? "yes" : v === false ? "**no**" : "-");

export function markdown(r: Report): string {
  const out: string[] = [];
  out.push(`# Parallax run ${r.runId}`, "");
  out.push(`${r.startedAt} to ${r.finishedAt}. Vantage: ${r.vantage}.`, "");
  for (const c of r.chains) {
    out.push(`## ${c.chain}`, "");
    out.push(`Best head ${c.bestHead ?? "-"}, common height ${c.commonHeight ?? "-"}, majority hash ${short(c.majorityHash)}.`, "");
    const reads = Object.keys(c.majorityReads);
    out.push(`| Provider | Up | Head (lag) | Age s | Hash agrees | ${reads.map((n) => `${n} agrees`).join(" | ")} | Head ms | Calls ok | Score | Flags |`);
    out.push(`|---|---|---|---|---|${reads.map(() => "---|").join("")}---|---|---|---|`);
    for (const p of [...c.providers].sort((a, b) => b.score - a.score)) {
      out.push(
        `| ${p.provider} | ${p.available ? "yes" : "**no**"} | ${p.head ?? "-"}${p.lag !== null ? ` (${p.lag})` : ""} | ${p.ageSec ?? "-"} | ${yn(p.hashAgrees)} | ${reads.map((n) => yn(p.readsAgree[n])).join(" | ")} | ${p.latencyMs ?? "-"} | ${p.callsOk}/${p.calls} | ${p.score} | ${[...new Set(p.flags)].join(", ") || "-"} |`,
      );
    }
    out.push("");
    const ds = c.discrepancies.filter((d) => d.severity !== "info");
    const info = c.discrepancies.filter((d) => d.severity === "info");
    if (ds.length) {
      out.push("Discrepancies:", "");
      for (const d of ds) out.push(`- **${d.severity}** ${d.provider} ${d.kind} (${d.what}): ${JSON.stringify(d.evidence).slice(0, 300)}`);
      out.push("");
    }
    if (info.length) out.push(`Capability limits (not counted as wrong answers): ${info.map((d) => `${d.provider} ${d.kind} on ${d.what}`).join("; ")}.`, "");
  }
  const t = r.telegraph;
  out.push("## Telegraph checks", "");
  if (!t.enabled) out.push(`Not bought this run${t.reason ? `: ${t.reason}` : ""}.`, "");
  else {
    out.push(`Network: ${t.network}. Spent this run $${t.spentThisRunUsd.toFixed(3)} (total $${t.spentTotalUsd.toFixed(3)} of the $${t.totalCapUsd} cap). Escrow before $${t.ledgerBeforeUsd ?? "?"}, after $${t.ledgerAfterUsd ?? "?"}.`, "");
    out.push("| Intent | Params | Miner (rank) | Paid | Receipt | Signal | Record check | Value | RPC says | Agrees |");
    out.push("|---|---|---|---|---|---|---|---|---|---|");
    for (const f of t.findings) {
      if (!f.attempts.length) out.push(`| ${f.intent} | ${JSON.stringify(f.params)} | no ranked miner | | | | | | | |`);
      for (const a of f.attempts) {
        out.push(
          `| ${f.intent} | \`${JSON.stringify(f.params)}\` | ${a.minerId} ${a.slug ?? ""} (${a.rank}) | ${a.paidUsd !== undefined ? `$${a.paidUsd}` : "-"} | ${short(a.receipt)} | ${short(a.signal)} | ${a.error ? `not bought: ${a.error.slice(0, 80)}` : a.checkFailure ? `**failed**: ${a.checkFailure}` : "passed"} | ${a.value ?? "-"} | ${f.rpc ? `${round(f.rpc.value)} ${f.rpc.unit}` : "-"} | ${yn(a.agreesWithRpc)}${a.sidesWith ? `, sides with ${a.sidesWith}` : ""} |`,
        );
      }
    }
    out.push("");
    out.push("Outcomes: " + t.findings.map((f) => `${f.intent} ${JSON.stringify(f.params)}: ${f.outcome}`).join("; ") + ".", "");
  }
  return out.join("\n");
}

const round = (x: number) => (Math.abs(x) >= 1000 ? Math.round(x * 1000) / 1000 : Number(x.toPrecision(6)));
