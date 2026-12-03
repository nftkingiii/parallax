// One probing round on one chain: every provider's head, then the block hash and fixed reads at one common height
// that every healthy provider should already have. Output is plain data (recorded as fixtures for the tests).
import { rpc, type CallResult } from "./rpc.ts";
import { DEPOSIT_CONTRACT, SOLANA_TOKEN_PROGRAM, USDC_BASE, USDC_ETHEREUM, USDC_SOLANA_MINT, type ChainConfig, type Provider } from "./providers.ts";

type Fetch = typeof fetch;

export interface Head {
  height: number;
  hash?: string;
  /** Unix seconds of the head block, when the provider gave one. */
  timestamp?: number;
}

export interface Read {
  /** Decimal string, exact. */
  value: string;
  /** Solana: the slot the provider answered at (values are only comparable at the same slot). */
  slot?: number;
}

export interface ProviderObs {
  provider: string;
  url: string;
  chainId?: CallResult<string>;
  head: CallResult<Head>;
  gasPriceWei?: CallResult<string>;
  /** Block hash at the common height; "skipped" for a Solana slot with no block; null when the provider does not have it. */
  common?: CallResult<string | null>;
  reads: Record<string, CallResult<Read>>;
}

export interface ChainRound {
  chain: string;
  kind: "evm" | "solana";
  startedAt: string;
  /** Wall clock (unix seconds) when the head calls were sent. */
  wallClockSec: number;
  commonHeight: number | null;
  config: { staleAfter: number; commonLag: number; maxAgeSec: number; chainIdHex?: string };
  providers: ProviderObs[];
}

const hex = (n: number) => `0x${n.toString(16)}`;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN;
};

function map<A, B>(r: CallResult<A>, f: (v: A) => B | undefined, what: string): CallResult<B> {
  if (!r.ok) return r as unknown as CallResult<B>;
  try {
    const v = f(r.value as A);
    if (v === undefined) return { ...r, ok: false, value: undefined, fault: "bad_shape", detail: `${what}: ${JSON.stringify(r.value).slice(0, 120)}` };
    return { ...r, value: v };
  } catch (e) {
    return { ...r, ok: false, value: undefined, fault: "bad_shape", detail: `${what}: ${(e as Error).message}`.slice(0, 160) };
  }
}

const hexNum = (h: unknown) => (typeof h === "string" && /^0x[0-9a-f]+$/i.test(h) ? Number(BigInt(h)) : undefined);
const hexBig = (h: unknown) => (typeof h === "string" && /^0x[0-9a-f]*$/i.test(h) ? BigInt(h === "0x" ? "0x0" : h).toString() : undefined);

async function evmHead(p: Provider, http: Fetch, timeoutMs: number): Promise<ProviderObs> {
  // Head first, so every provider's head is read at about the same moment; a slow chain-id call would otherwise delay it.
  const head = map<any, Head>(
    await rpc(p.url, "eth_getBlockByNumber", ["latest", false], timeoutMs, http),
    (b) => (b && hexNum(b.number) !== undefined ? { height: hexNum(b.number)!, hash: b.hash, timestamp: hexNum(b.timestamp) } : undefined),
    "latest block",
  );
  const chainId = await rpc(p.url, "eth_chainId", [], timeoutMs, http);
  const gasPriceWei = map(await rpc(p.url, "eth_gasPrice", [], timeoutMs, http), hexBig, "gas price");
  return { provider: p.id, url: p.url, chainId: map(chainId, (v) => (typeof v === "string" ? v.toLowerCase() : undefined), "chain id"), head, gasPriceWei, reads: {} };
}

async function evmCommon(o: ProviderObs, cfg: ChainConfig, height: number, http: Fetch, timeoutMs: number) {
  const tag = hex(height);
  o.common = map<any, string | null>(await rpc(o.url, "eth_getBlockByNumber", [tag, false], timeoutMs, http), (b) => (b === null ? null : typeof b?.hash === "string" ? b.hash.toLowerCase() : undefined), "common block");
  const usdc = cfg.chain === "base" ? USDC_BASE : USDC_ETHEREUM;
  o.reads.usdcTotalSupply = map<any, Read>(await rpc(o.url, "eth_call", [{ to: usdc, data: "0x18160ddd" }, tag], timeoutMs, http), (v) => (hexBig(v) !== undefined ? { value: hexBig(v)! } : undefined), "totalSupply");
  if (cfg.chain === "ethereum") {
    o.reads.depositContractBalance = map<any, Read>(await rpc(o.url, "eth_getBalance", [DEPOSIT_CONTRACT, tag], timeoutMs, http), (v) => (hexBig(v) !== undefined ? { value: hexBig(v)! } : undefined), "balance");
  }
}

async function solHead(p: Provider, http: Fetch, timeoutMs: number): Promise<ProviderObs> {
  const slot = await rpc(p.url, "getSlot", [{ commitment: "confirmed" }], timeoutMs, http);
  let head = map<any, Head>(slot, (s) => (Number.isInteger(s) ? { height: s } : undefined), "slot");
  if (head.ok) {
    // Block time of a slot a little behind the head (the newest slots often have no block time yet).
    const t = await rpc(p.url, "getBlockTime", [head.value!.height - 8], timeoutMs, http);
    if (t.ok && Number.isInteger(t.value)) head = { ...head, value: { ...head.value!, timestamp: t.value as number } };
  }
  return { provider: p.id, url: p.url, head, reads: {} };
}

/** -32007 / -32009: the slot was skipped (no block was produced), which every healthy provider reports alike. */
const SKIPPED = /^-3200[79].*skipped/i;

async function solBlock(o: ProviderObs, slot: number, http: Fetch, timeoutMs: number) {
  const r = await rpc(o.url, "getBlock", [slot, { commitment: "finalized", transactionDetails: "none", rewards: false, maxSupportedTransactionVersion: 0 }], timeoutMs, http);
  if (!r.ok && SKIPPED.test(r.detail ?? "")) {
    o.common = { ok: true, value: "skipped", latencyMs: r.latencyMs, status: r.status, detail: r.detail };
  } else {
    o.common = map<any, string | null>(r, (b) => (b === null ? null : typeof b?.blockhash === "string" ? b.blockhash : undefined), "block");
  }
}

async function solReads(o: ProviderObs, http: Fetch, timeoutMs: number) {
  o.reads.tokenProgramLamports = map<any, Read>(
    await rpc(o.url, "getBalance", [SOLANA_TOKEN_PROGRAM, { commitment: "finalized" }], timeoutMs, http),
    (v) => (Number.isInteger(v?.value) ? { value: String(v.value), slot: v.context?.slot } : undefined),
    "balance",
  );
  o.reads.usdcSupply = map<any, Read>(
    await rpc(o.url, "getTokenSupply", [USDC_SOLANA_MINT, { commitment: "finalized" }], timeoutMs, http),
    (v) => (typeof v?.value?.amount === "string" ? { value: v.value.amount, slot: v.context?.slot } : undefined),
    "token supply",
  );
}

export async function probeChain(cfg: ChainConfig, opts: { http?: Fetch; timeoutMs?: number; now?: () => number } = {}): Promise<ChainRound> {
  const http = opts.http ?? fetch;
  const timeoutMs = opts.timeoutMs ?? 10_000;
  const now = opts.now ?? Date.now;
  const startedAt = new Date(now()).toISOString();
  const wallClockSec = Math.floor(now() / 1000);
  const obs = await Promise.all(cfg.providers.map((p) => (cfg.kind === "evm" ? evmHead(p, http, timeoutMs) : solHead(p, http, timeoutMs))));
  const heads = obs.filter((o) => o.head.ok).map((o) => o.head.value!.height);
  const commonHeight = heads.length ? median(heads) - cfg.commonLag : null;
  const round: ChainRound = {
    chain: cfg.chain,
    kind: cfg.kind,
    startedAt,
    wallClockSec,
    commonHeight,
    config: { staleAfter: cfg.staleAfter, commonLag: cfg.commonLag, maxAgeSec: cfg.maxAgeSec, chainIdHex: cfg.chainIdHex },
    providers: obs,
  };
  if (commonHeight === null) return round;
  if (cfg.kind === "evm") {
    await Promise.all(obs.map((o) => evmCommon(o, cfg, commonHeight, http, timeoutMs)));
  } else {
    // A Solana slot can be empty. If most providers say so, step back to a slot that has a block (a few tries).
    let slot = commonHeight;
    for (let i = 0; i < 6; i++) {
      await Promise.all(obs.map((o) => solBlock(o, slot, http, timeoutMs)));
      const answered = obs.filter((o) => o.common?.ok);
      const skipped = answered.filter((o) => o.common!.value === "skipped").length;
      if (!answered.length || skipped * 2 <= answered.length) break;
      slot -= 1;
    }
    round.commonHeight = slot;
    await Promise.all(obs.map((o) => solReads(o, http, timeoutMs)));
  }
  return round;
}
