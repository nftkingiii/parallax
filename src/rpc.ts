// One JSON-RPC call to one public endpoint, classified so a scorecard can tell an HTML page from a timeout
// from a well-formed RPC error. Nothing here throws: every outcome is a value.
type Fetch = typeof fetch;

export type Fault = "timeout" | "network" | "http" | "non_json" | "html" | "rate_limited" | "unsupported" | "rpc_error" | "bad_shape";

const RATE_LIMIT = /rate.?limit|too many requests|capacity exceeded|throttl/i;
/** The endpoint refuses this method or this use without a key or a paid plan: a capability limit, not a wrong answer. */
const UNSUPPORTED = /not whitelisted|method .*(not (available|supported|found)|does not exist)|is not available|paid plan|requires? (an )?api key|personal token|unauthori[sz]ed|upgrade/i;

export interface CallResult<T = unknown> {
  ok: boolean;
  value?: T;
  latencyMs: number;
  fault?: Fault;
  /** HTTP status when there was one. */
  status?: number;
  /** Short evidence: the RPC error message, or the first bytes of a body that was not JSON. */
  detail?: string;
}

export const looksHtml = (text: string): boolean => /^\s*(<!doctype html|<html|<head|<body|<\?xml)/i.test(text) || /<\/(html|body|title)>/i.test(text);

/** Classify a raw HTTP reply to a JSON-RPC request. Pure, so it is tested against recorded replies. */
export function classify(status: number, text: string, latencyMs: number): CallResult {
  if (status === 429) return { ok: false, latencyMs, status, fault: "rate_limited", detail: text.replace(/\s+/g, " ").trim().slice(0, 160) };
  let body: any;
  try {
    body = JSON.parse(text);
  } catch {
    const fault: Fault = looksHtml(text) ? "html" : RATE_LIMIT.test(text) ? "rate_limited" : "non_json";
    return { ok: false, latencyMs, status, fault, detail: text.replace(/\s+/g, " ").trim().slice(0, 160) };
  }
  if (body && typeof body === "object" && body.error) {
    const msg = typeof body.error === "object" ? `${body.error.code ?? ""} ${body.error.message ?? ""}`.trim() : String(body.error);
    const fault: Fault = RATE_LIMIT.test(msg) ? "rate_limited" : UNSUPPORTED.test(msg) ? "unsupported" : "rpc_error";
    return { ok: false, latencyMs, status, fault, detail: msg.slice(0, 160) };
  }
  if (status < 200 || status >= 300) return { ok: false, latencyMs, status, fault: "http", detail: text.slice(0, 160) };
  if (!body || typeof body !== "object" || !("result" in body)) return { ok: false, latencyMs, status, fault: "bad_shape", detail: text.slice(0, 160) };
  return { ok: true, value: body.result, latencyMs, status };
}

/**
 * One call. A connection that never opened (DNS failure, refused, reset) is tried once more after a short pause,
 * because on a single vantage point that is as often our network as the provider's; the result says it was retried.
 */
export async function rpc(url: string, method: string, params: unknown[], timeoutMs = 10_000, http: Fetch = fetch): Promise<CallResult> {
  const first = await rpcOnce(url, method, params, timeoutMs, http);
  if (first.fault !== "network") return first;
  await new Promise((r) => setTimeout(r, 400));
  const second = await rpcOnce(url, method, params, timeoutMs, http);
  return { ...second, detail: second.ok ? `retried after ${first.detail}` : `${second.detail ?? ""} (also on first try: ${first.detail})` };
}

async function rpcOnce(url: string, method: string, params: unknown[], timeoutMs: number, http: Fetch): Promise<CallResult> {
  const t0 = performance.now();
  try {
    const r = await http(url, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await r.text();
    return classify(r.status, text, Math.round(performance.now() - t0));
  } catch (e) {
    const latencyMs = Math.round(performance.now() - t0);
    const err = e as Error;
    const timeout = err.name === "TimeoutError" || err.name === "AbortError";
    return { ok: false, latencyMs, fault: timeout ? "timeout" : "network", detail: (timeout ? `no reply in ${timeoutMs} ms` : String((err as any).cause?.code ?? err.message)).slice(0, 160) };
  }
}
