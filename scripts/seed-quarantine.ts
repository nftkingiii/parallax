// Rebuild runs/quarantine.json from the reports already on disk (paid answers that failed the record check),
// so a restarted service does not pay the same failing miner again. npx tsx scripts/seed-quarantine.ts [runs]
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { Quarantine } from "../src/quarantine.ts";

const dir = process.argv[2] ?? "runs";
const file = join(dir, "quarantine.json");
const all = new Quarantine(file);
for (const run of readdirSync(dir).filter((d) => existsSync(join(dir, d, "report.json"))).sort()) {
  const r = JSON.parse(readFileSync(join(dir, run, "report.json"), "utf8"));
  for (const f of r.telegraph.findings ?? []) for (const a of f.attempts) {
    if (a.receipt && a.checkFailure && !all.entries.some((e) => e.receipt === a.receipt)) all.entries.push({ intent: f.intent, minerId: a.minerId, at: r.finishedAt, reason: a.checkFailure, receipt: a.receipt });
  }
}
all.add([]);
console.log(`${all.entries.length} held:`, all.entries.map((e) => `${e.intent}/${e.minerId}`).join(", "));
