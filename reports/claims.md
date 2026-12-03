# Service-credit claim adjudication

Contract terms are ILLUSTRATIVE examples written for this demo, not any provider's real terms. The measured endpoints are public and keyless: they have no contract and owe no credits.

| Claim | Provider | Breach claimed | Credit asked | Verdict | Credit supported |
|---|---|---|---|---|---|
| C1-llamarpc-availability | ethereum/llamarpc | availability | 100% | **VALID** | 100% ($500) |
| C2-cloudflare-availability | ethereum/cloudflare | availability | 100% | **VALID** | 100% ($500) |
| C3-solana-dns-outage | solana/mainnet-beta | availability | 10% | **INVALID** | 0% ($0) |
| C4-publicnode-wrong-hash | ethereum/publicnode | correctness | 10% | **INVALID** | 0% ($0) |
| C5-meowrpc-stale-head | base/meowrpc | freshness | 10% | **VALID** | 10% ($50) |
| C6-tatum-latency-overclaim | solana/tatum | latency | 25% | **VALID** | 5% ($25) |
| C7-blastapi-availability | ethereum/blastapi | availability | 10% | **INVALID** | 0% ($0) |
| C8-blastapi-availability-dec3 | ethereum/blastapi | availability | 10% | **VALID** | 10% ($50) |

## C1-llamarpc-availability: VALID

Claim by example customer (illustrative), 2026-12-02T00:00:00Z to 2026-12-03T23:59:59Z: "eth.llamarpc.com returned errors instead of blocks for the whole period."

- measured availability 0% over 22 counted samples (22 down), target 99.9%
- evidence: http HTTP 525: Error 525: SSL handshake failed — 22x, 2026-12-02T17:30:43.945Z to 2026-12-03T15:08:11.530Z

## C2-cloudflare-availability: VALID

Claim by example customer (illustrative), 2026-12-02T00:00:00Z to 2026-12-03T23:59:59Z: "cloudflare-eth.com failed every request."

- measured availability 0% over 22 counted samples (22 down), target 99.9%
- evidence: rate_limited HTTP 429: Rate limiting threshold exceeded for the public endpoint, please wait before running more  — 13x, 2026-12-03T14:10:07.761Z to 2026-12-03T15:08:11.530Z
- evidence: rpc_error HTTP 200: -32603 Internal error — 9x, 2026-12-02T17:30:43.945Z to 2026-12-03T14:58:07.918Z

## C3-solana-dns-outage: INVALID

Claim by example customer (illustrative), 2026-12-02T17:30:00Z to 2026-12-02T17:31:30Z: "api.mainnet-beta.solana.com was unreachable at 17:30 UTC: the host name did not resolve."

- no availability breach in the measurements
- availability not measurable in this window: no request reached the provider (target 99.9%)
- 1 sample(s) excluded: the call never reached the provider (network on our side), so they are not provider downtime
- every failure in the claimed window was on our side of the network; the provider answered whenever our requests reached it
- evidence: network: ENOTFOUND (our side: excluded) — 1x, 2026-12-02T17:31:00.234Z to 2026-12-02T17:31:00.234Z

## C4-publicnode-wrong-hash: INVALID

Claim by example customer (illustrative), 2026-12-02T00:00:00Z to 2026-12-03T23:59:59Z: "ethereum-rpc.publicnode.com served block hashes that disagreed with other providers."

- no correctness breach in the measurements
- 0 correctness incident(s) (wrong hash, value or chain) in 22 samples

## C5-meowrpc-stale-head: VALID

Claim by example customer (illustrative), 2026-12-02T17:37:00Z to 2026-12-02T17:40:00Z: "base.meowrpc.com served a head well behind the chain during the 17:37 UTC check."

- 1 of 1 answered samples were more than 50 blocks behind (fresh 0%, target 99%); worst lag 68
- evidence: head 68 blocks behind the median head (limit 50) — 1x, 2026-12-02T17:38:05.329Z to 2026-12-02T17:38:05.329Z

## C6-tatum-latency-overclaim: VALID

Claim by example customer (illustrative), 2026-12-02T00:00:00Z to 2026-12-03T23:59:59Z: "solana-mainnet.gateway.tatum.io was too slow; we claim a quarter of the fee."

- head-call p95 latency 2598 ms against a 2000 ms target
- breach confirmed, but the schedule supports 5% of the fee, not the 25% claimed

## C7-blastapi-availability: INVALID

Claim by example customer (illustrative), 2026-12-02T00:00:00Z to 2026-12-02T23:59:59Z: "eth-mainnet.public.blastapi.io was down; at 17:55 UTC on 2 December its name did not resolve."

- no availability breach in the measurements
- measured availability 100% over 6 counted samples (0 down), target 99.9%
- in 1 round(s) another call to this provider failed on our side (DNS/connection) while its head call answered, e.g. 2026-12-02T17:55:12.397Z eth_chainId: ENOTFOUND (also on first try: ENOTFOUND)
- evidence: our side, provider answered the head call: eth_chainId: ENOTFOUND (also on first try: ENOTFOUND) — 1x, 2026-12-02T17:55:12.397Z to 2026-12-02T17:55:12.397Z

## C8-blastapi-availability-dec3: VALID

Claim by example customer (illustrative), 2026-12-03T00:00:00Z to 2026-12-03T23:59:59Z: "eth-mainnet.public.blastapi.io refused our requests during the 3 December window."

- measured availability 87.5% over 16 counted samples (2 down), target 99.9%
- the schedule supports 100%; the claim asked for 10%
- evidence: rate_limited HTTP 429: {"jsonrpc":"2.0","id":1,"error":{"code":429,"message":"Your app has exceeded its compute u — 2x, 2026-12-03T14:34:07.833Z to 2026-12-03T14:58:07.918Z
