// Spend limits for Telegraph asks (test USDC). The hard caps are constants: configuration can lower them, never raise
// them. Spend is kept in a small JSON ledger on disk so the total cap holds across runs and restarts.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const HARD_TOTAL_CAP_USD = 0.4;
export const HARD_PER_ASK_CAP_USD = 0.05;

export interface SpendEntry {
  at: string;
  intent: string;
  minerId: string;
  usd: number;
  receipt: string;
  signal?: string;
}

export class Budget {
  readonly totalCapUsd: number;
  readonly perAskCapUsd: number;
  readonly runCapUsd: number;
  entries: SpendEntry[] = [];
  runSpent = 0;

  constructor(
    private path: string | null,
    opts: { totalCapUsd?: number; perAskCapUsd?: number; runCapUsd?: number } = {},
  ) {
    this.totalCapUsd = Math.min(opts.totalCapUsd ?? HARD_TOTAL_CAP_USD, HARD_TOTAL_CAP_USD);
    this.perAskCapUsd = Math.min(opts.perAskCapUsd ?? HARD_PER_ASK_CAP_USD, HARD_PER_ASK_CAP_USD);
    this.runCapUsd = Math.min(opts.runCapUsd ?? this.totalCapUsd, this.totalCapUsd);
    if (path && existsSync(path)) this.entries = JSON.parse(readFileSync(path, "utf8")).entries ?? [];
  }

  get spent(): number {
    return round6(this.entries.reduce((s, e) => s + e.usd, 0));
  }

  /** The most the next ask may be quoted, or 0 when it must not be made. */
  allowance(): number {
    const left = Math.min(this.totalCapUsd - this.spent, this.runCapUsd - this.runSpent);
    return left + 1e-9 >= 0.0001 ? round6(Math.min(this.perAskCapUsd, left)) : 0;
  }

  record(e: SpendEntry) {
    if (e.usd > this.perAskCapUsd + 1e-9) throw new Error(`charged $${e.usd}, above the per-ask cap`);
    this.entries.push(e);
    this.runSpent = round6(this.runSpent + e.usd);
    if (this.path) {
      mkdirSync(dirname(this.path), { recursive: true });
      writeFileSync(this.path, JSON.stringify({ totalCapUsd: this.totalCapUsd, spentUsd: this.spent, entries: this.entries }, null, 1));
    }
  }
}

const round6 = (x: number) => Math.round(x * 1e6) / 1e6;
