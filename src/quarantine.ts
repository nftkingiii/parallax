// Miners whose paid answer failed the record check are not paid again for the same intent for a while.
// A watch loop would otherwise buy the same HTML page every cycle. `--recheck` ignores the list.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Finding } from "./investigate.ts";

export interface Held {
  intent: string;
  minerId: string;
  at: string;
  reason: string;
  receipt?: string;
}

export class Quarantine {
  entries: Held[] = [];
  constructor(
    private path: string | null,
    readonly hours = 6,
    private now = () => Date.now(),
  ) {
    if (path && existsSync(path)) this.entries = JSON.parse(readFileSync(path, "utf8")).entries ?? [];
  }

  /** Why not to ask this miner now, or null. */
  reason(intent: string, minerId: string): string | null {
    const cutoff = this.now() - this.hours * 3600_000;
    const h = [...this.entries].reverse().find((e) => e.intent === intent && e.minerId === minerId && Date.parse(e.at) >= cutoff);
    return h ? `its paid answer failed the record check at ${h.at} (${h.reason}; receipt ${h.receipt ?? "-"})` : null;
  }

  /** Hold every miner whose paid answer failed the check in these findings. */
  add(findings: Finding[]) {
    const at = new Date(this.now()).toISOString();
    for (const f of findings) for (const a of f.attempts) if (a.receipt && a.checkFailure) this.entries.push({ intent: f.intent, minerId: a.minerId, at, reason: a.checkFailure, receipt: a.receipt });
    if (this.path) {
      mkdirSync(dirname(this.path), { recursive: true });
      writeFileSync(this.path, JSON.stringify({ hours: this.hours, entries: this.entries }, null, 1));
    }
  }
}
