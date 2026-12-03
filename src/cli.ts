// Parallax: probe public RPC providers on Ethereum, Base and Solana, score them, flag discrepancies, and (with --buy)
// check the same facts with Telegraph's best-ranked miners.
//   tsx src/cli.ts once  [--buy] [--tries 2] [--recheck] [--run-cap 0.1] [--chains ethereum,base,solana] [--out runs]
//   tsx src/cli.ts watch [--every 10] [--buy] [--buy-every 6] [--cycles N] (same buying options)
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argv, env, exit } from "node:process";
import { CHAINS } from "./providers.ts";
import { probeChain, type ChainRound } from "./probe.ts";
import { scoreRound } from "./score.ts";
import { Budget } from "./budget.ts";
import { investigate, plan, type Finding } from "./investigate.ts";
import { fetchMiners, ledgerAvailableUsd, signerFromEnv, type Signer } from "./telegraph.ts";
import { markdown, type Report } from "./report.ts";
import { Quarantine } from "./quarantine.ts";

const args = argv.slice(2);
const mode = args[0];
const opt = (name: string, dflt?: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : dflt;
};
const flag = (name: string) => args.includes(`--${name}`);

if (mode === "sla" || mode === "claims") {
  // Service assurance over recorded runs: see src/assure.ts.
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, [...process.execArgv, new URL("./assure.ts", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), ...args], { stdio: "inherit" });
  exit(r.status ?? 1);
}
if (mode !== "once" && mode !== "watch") {
  console.error("usage: tsx src/cli.ts once|watch|sla|claims [--buy] [--every MIN] [--buy-every CYCLES] [--cycles N] [--chains a,b] [--out DIR]");
  exit(2);
}

const outDir = opt("out", env.PARALLAX_OUT ?? "runs")!;
const chains = (opt("chains", "ethereum,base,solana") ?? "").split(",");
const budget = new Budget(join(outDir, "spend.json"), {
  totalCapUsd: env.PARALLAX_TOTAL_CAP_USD ? Number(env.PARALLAX_TOTAL_CAP_USD) : undefined,
  perAskCapUsd: env.PARALLAX_PER_ASK_USD ? Number(env.PARALLAX_PER_ASK_USD) : undefined,
  runCapUsd: Number(opt("run-cap", env.PARALLAX_RUN_CAP_USD ?? "0.1")),
});
const MIN_ESCROW_USD = 0.05;
const quarantine = new Quarantine(join(outDir, "quarantine.json"), Number(env.PARALLAX_QUARANTINE_HOURS ?? "6"));
const tries = Number(opt("tries", env.PARALLAX_TRIES ?? "2"));

/** Free reads (miner list, ledger) are retried on a failed connection; paid asks never are. */
async function retry<T>(f: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await f();
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}
const log = (line: string) => console.log(line);

async function cycle(buy: boolean): Promise<Report> {
  const startedAt = new Date().toISOString();
  const runId = startedAt.replace(/[:.]/g, "-");
  const rounds: ChainRound[] = [];
  for (const cfg of CHAINS.filter((c) => chains.includes(c.chain))) {
    log(`probing ${cfg.chain} (${cfg.providers.length} providers)`);
    rounds.push(await probeChain(cfg));
  }
  const scores = rounds.map(scoreRound);
  for (const s of scores) {
    log(`${s.chain}: best head ${s.bestHead}, common ${s.commonHeight}`);
    for (const p of s.providers) log(`  ${p.provider.padEnd(13)} score ${String(p.score).padStart(3)}  ${p.available ? `head ${p.head} lag ${p.lag}` : "DOWN"}  ${[...new Set(p.flags)].join(",")}`);
  }

  budget.runSpent = 0;
  const telegraph: Report["telegraph"] = {
    enabled: false,
    network: "Telegraph devnode, Ethereum Sepolia testnet, test USDC via escrow",
    spentThisRunUsd: 0,
    spentTotalUsd: budget.spent,
    totalCapUsd: budget.totalCapUsd,
    perAskCapUsd: budget.perAskCapUsd,
    findings: [] as Finding[],
  };
  if (!buy) telegraph.reason = "run without --buy";
  else {
    let signer: Signer | undefined;
    try {
      signer = await signerFromEnv(env);
      telegraph.signer = signer.address;
      telegraph.ledgerBeforeUsd = await retry(() => ledgerAvailableUsd(signer!.address)).catch(() => null);
      if (telegraph.ledgerBeforeUsd !== null && telegraph.ledgerBeforeUsd !== undefined && telegraph.ledgerBeforeUsd < MIN_ESCROW_USD) throw new Error(`escrow balance $${telegraph.ledgerBeforeUsd} is below $${MIN_ESCROW_USD}`);
      if (!budget.allowance()) throw new Error(`spend cap reached ($${budget.spent} of $${budget.totalCapUsd})`);
      const miners = await retry(() => fetchMiners());
      telegraph.enabled = true;
      for (const q of plan(rounds, scores)) {
        log(`telegraph: ${q.intent} ${JSON.stringify(q.params)} (${q.why})`);
        telegraph.findings.push(await investigate(q, { signer, miners, budget, log, maxTries: tries, skip: flag("recheck") ? undefined : (i, m) => quarantine.reason(i, m) }));
      }
      quarantine.add(telegraph.findings);
      telegraph.ledgerAfterUsd = await retry(() => ledgerAvailableUsd(signer!.address)).catch(() => null);
    } catch (e) {
      telegraph.reason = (e as Error).message.slice(0, 200);
      log(`telegraph: ${telegraph.reason}`);
    }
  }
  telegraph.spentThisRunUsd = budget.runSpent;
  telegraph.spentTotalUsd = budget.spent;

  const report: Report = { schema: "parallax/1", runId, startedAt, finishedAt: new Date().toISOString(), vantage: env.PARALLAX_VANTAGE ?? "local machine", chains: scores, telegraph };
  const dir = join(outDir, runId);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "report.json"), JSON.stringify(report, null, 1));
  writeFileSync(join(dir, "rounds.json"), JSON.stringify(rounds, null, 1));
  writeFileSync(join(dir, "summary.md"), markdown(report));
  appendFileSync(
    join(outDir, "history.jsonl"),
    JSON.stringify({
      runId,
      chains: scores.map((s) => ({ chain: s.chain, scores: Object.fromEntries(s.providers.map((p) => [p.provider, p.score])), discrepancies: s.discrepancies.filter((d) => d.severity !== "info").map((d) => `${d.provider}:${d.kind}`) })),
      telegraph: telegraph.findings.map((f) => ({ intent: f.intent, outcome: f.outcome })),
      spentUsd: telegraph.spentThisRunUsd,
    }) + "\n",
  );
  log(`report: ${join(dir, "summary.md")}`);
  return report;
}

if (mode === "once") {
  await cycle(flag("buy"));
} else {
  const everyMin = Number(opt("every", "10"));
  const buyEvery = Number(opt("buy-every", "6"));
  const cycles = Number(opt("cycles", "0"));
  for (let i = 0; cycles === 0 || i < cycles; i++) {
    const t0 = Date.now();
    await cycle(flag("buy") && i % buyEvery === 0).catch((e) => log(`cycle failed: ${(e as Error).message}`));
    if (cycles && i + 1 >= cycles) break;
    await new Promise((r) => setTimeout(r, Math.max(0, everyMin * 60_000 - (Date.now() - t0))));
  }
}
