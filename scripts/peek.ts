// Debug view of one probing round per chain, no scoring, no Telegraph: npx tsx scripts/peek.ts
import { probeChain } from "../src/probe.ts";
import { CHAINS } from "../src/providers.ts";
for (const c of CHAINS) {
  const r = await probeChain(c);
  console.log(c.chain, "common", r.commonHeight, "wall", r.wallClockSec);
  for (const o of r.providers) console.log(" ", o.provider, JSON.stringify({ cid: o.chainId?.value ?? o.chainId?.fault, head: o.head.ok ? o.head.value : o.head.fault + " " + o.head.detail, hl: o.head.latencyMs, gas: o.gasPriceWei?.value, common: o.common?.ok ? o.common.value : o.common?.fault + " " + o.common?.detail, reads: Object.fromEntries(Object.entries(o.reads).map(([k, v]) => [k, v.ok ? v.value : v.fault + " " + v.detail])) }));
}
