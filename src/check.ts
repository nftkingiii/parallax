// Checking a bought Telegraph answer before trusting it. The record checks and answer helpers are copied from Kiosk
// (src/kiosk.ts: judge, answersQuestion, within, isEmpty) and adapted to a Bought answer instead of an ACP delivery.
import type { Bought, IntentSpec } from "./telegraph.ts";

export interface Requirement {
  intent: string;
  params: Record<string, unknown>;
}

/**
 * Null when the answer can be trusted as Telegraph's record of what this miner said about this question, else the
 * reason: a receipt and a signal hash, Telegraph's public signal record names the same intent and miner, the miner
 * returned structured data (a recorded HTML page fails), every answer value is grounded in that recorded response,
 * and the answer addresses the question (restated params match, every scored field has a value).
 */
export function judge(asked: Requirement, b: Bought, signal: any | null, spec?: IntentSpec | null): string | null {
  if (!/^0x[0-9a-f]{64}$/i.test(b.receiptHash ?? "")) return "no Telegraph receipt";
  if (!/^0x[0-9a-f]{64}$/i.test(b.signalHash ?? "")) return "no signal hash";
  if (!signal) return "Telegraph has no record of that signal";
  const s = signal.signal ?? {};
  if (s.intent_id !== asked.intent) return `signal is for intent ${s.intent_id}`;
  if (String(s.subnet_id) !== String(b.minerId)) return `signal is from miner ${s.subnet_id}, we paid ${b.minerId}`;
  const rec = signal.payload?.response;
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return "the miner returned no structured data (Telegraph recorded a non-JSON response)";
  if (isEmpty(b.result, asked.params)) return "empty answer (nothing beyond our own question)";
  if (!within(b.result, rec)) return "answer is not grounded in the response Telegraph recorded";
  return spec ? answersQuestion(asked, b.result, spec) : null;
}

/** True when every field is null/empty or just repeats one of the request's own param values. */
export function isEmpty(result: Record<string, unknown>, params: Record<string, unknown>): boolean {
  const echoes = new Set(Object.values(params).map((v) => JSON.stringify(v)));
  return Object.values(result ?? {}).every((v) => v === null || v === undefined || v === "" || echoes.has(JSON.stringify(v)));
}

/** A number appears as a whole number token (not inside a longer one), as JSON or as a quoted string. */
function numberIn(text: string, x: unknown): boolean {
  const n = String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^0-9.])${n}($|[^0-9])`).test(text);
}

const canon = (v: unknown): string =>
  JSON.stringify(v, (_k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x));

const sameValue = (a: unknown, b: unknown): boolean => {
  if (typeof a === "string" && typeof b === "string") {
    if (a.trim().toLowerCase() === b.trim().toLowerCase()) return true;
    const ta = Date.parse(a);
    const tb = Date.parse(b);
    return /\d{4}-\d\d-\d\d/.test(a) && /\d{4}-\d\d-\d\d/.test(b) && !Number.isNaN(ta) && ta === tb;
  }
  return canon(a) === canon(b);
};

/**
 * Does the answer address the question? Any answer field that restates a request parameter must match what was
 * asked, and every field Telegraph scores for this intent must carry a value. Null when it does, else the reason.
 */
export function answersQuestion(asked: Requirement, answer: any, spec: IntentSpec): string | null {
  if (!answer || typeof answer !== "object") return "answer is not an object";
  for (const p of spec.params) {
    if (!(p in answer) || !(p in asked.params)) continue;
    if (answer[p] === null || answer[p] === undefined) return `answer leaves ${p} empty`;
    if (!sameValue(answer[p], asked.params[p])) return `answer is about ${p}=${JSON.stringify(answer[p]).slice(0, 60)}, asked ${JSON.stringify(asked.params[p]).slice(0, 60)}`;
  }
  const missing = spec.scored.filter((f) => answer[f] === null || answer[f] === undefined);
  if (missing.length) return `answer has no value for ${missing.join(", ")}`;
  return null;
}

/**
 * Telegraph records the miner's raw response; the caller gets the node's intent-shaped answer built from it
 * (fields renamed, lists flattened, a source name kept). So each answer field must either equal the recorded field
 * of the same name, or every value inside it must appear in the recorded response. Null fields (filled in by the
 * node for fields the miner did not send) are allowed, but at least one field must carry a value.
 */
export function within(answer: unknown, recorded: unknown): boolean {
  if (!answer || typeof answer !== "object" || Array.isArray(answer)) return canon(answer) === canon(recorded);
  if (!recorded || typeof recorded !== "object" || Array.isArray(recorded)) return false;
  const text = JSON.stringify(recorded).toLowerCase();
  const leaves = (v: unknown): unknown[] => (v && typeof v === "object" ? Object.values(v).flatMap(leaves) : [v]);
  const appears = (x: unknown) =>
    x === null || x === undefined || typeof x === "boolean" || (typeof x === "string" ? x === "" || text.includes(x.toLowerCase()) : numberIn(text, x));
  let valued = 0;
  for (const [k, v] of Object.entries(answer)) {
    if (v === null || v === undefined) continue;
    valued++;
    if (k in (recorded as any) && canon(v) === canon((recorded as any)[k])) continue;
    if (!leaves(v).every(appears)) return false;
  }
  return valued > 0;
}
