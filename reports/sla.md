# Parallax service assurance report

Contract terms are ILLUSTRATIVE examples written for this demo, not any provider's real terms. The measured endpoints are public and keyless: they have no contract and owe no credits.

Measured window: 2026-12-02T17:30:43.945Z to 2026-12-03T15:09:05.655Z (66 chain rounds). Samples are probing rounds, not continuous time. Credits are what the illustrative schedule would owe if this window's performance held for the billing month.

| Provider | Samples | Availability (target) | Down / excluded | Stale (limit) | p95 head ms (target) | Correctness incidents | Tier reached | Credit |
|---|---|---|---|---|---|---|---|---|
| base/1rpc | 22 | 68.182% (99.9%) | 7 / 0 | 0/15 (50) | 9588 (1500) | 0 | below 95% | 100% = $500 of $500 |
| base/meowrpc | 22 | 77.273% (99.9%) | 5 / 0 | 1/17 (50) | 1308 (1500) | 0 | below 95% | 100% = $500 of $500 |
| ethereum/1rpc | 22 | 77.273% (99.9%) | 5 / 0 | 0/17 (3) | 9761 (1500) | 0 | below 95% | 100% = $500 of $500 |
| ethereum/blastapi | 22 | 90.909% (99.9%) | 2 / 0 | 0/20 (3) | 829 (1500) | 0 | below 95% | 100% = $500 of $500 |
| ethereum/cloudflare | 22 | 0% (99.9%) | 22 / 0 | 0/0 (3) | - (1500) | 0 | below 95% | 100% = $500 of $500 |
| ethereum/drpc | 22 | 90.909% (99.9%) | 2 / 0 | 0/20 (3) | 459 (1500) | 0 | below 95% | 100% = $500 of $500 |
| ethereum/llamarpc | 22 | 0% (99.9%) | 22 / 0 | 0/0 (3) | - (1500) | 0 | below 95% | 100% = $500 of $500 |
| solana/tatum | 22 | 90.909% (99.9%) | 2 / 0 | 0/20 (150) | 2598 (2000) | 0 | below 95% | 100% = $500 of $500 |
| ethereum/flashbots | 22 | 100% (99.9%) | 0 / 0 | 0/22 (3) | 1572 (1500) | 0 | met 99.9% | 5% = $25 of $500 |
| solana/pocket | 22 | 100% (99.9%) | 0 / 0 | 0/22 (150) | 2415 (2000) | 0 | met 99.9% | 5% = $25 of $500 |
| base/base.org | 22 | 100% (99.9%) | 0 / 0 | 0/22 (50) | 962 (1500) | 0 | met 99.9% | 0% = $0 of $500 |
| base/drpc | 22 | 100% (99.9%) | 0 / 0 | 0/22 (50) | 683 (1500) | 0 | met 99.9% | 0% = $0 of $500 |
| base/publicnode | 22 | 100% (99.9%) | 0 / 0 | 0/22 (50) | 1013 (1500) | 0 | met 99.9% | 0% = $0 of $500 |
| base/tenderly | 22 | 100% (99.9%) | 0 / 0 | 0/22 (50) | 1158 (1500) | 0 | met 99.9% | 0% = $0 of $500 |
| ethereum/publicnode | 22 | 100% (99.9%) | 0 / 0 | 0/22 (3) | 1036 (1500) | 0 | met 99.9% | 0% = $0 of $500 |
| solana/mainnet-beta | 22 | 100% (99.9%) | 0 / 1 | 0/21 (150) | 1286 (2000) | 0 | met 99.9% | 0% = $0 of $500 |
| solana/publicnode | 22 | 100% (99.9%) | 0 / 1 | 0/21 (150) | 1349 (2000) | 0 | met 99.9% | 0% = $0 of $500 |

## Evidence

**ethereum/1rpc** (below 95%; credit 100%: availability 100, freshness 0, latency 5, correctness 0)

- down: timeout: no reply in 10000 ms — 2x, 2026-12-03T14:26:07.810Z to 2026-12-03T14:34:07.833Z
- down: http HTTP 502: Error 502: Bad gateway — 2x, 2026-12-03T14:54:07.913Z to 2026-12-03T14:58:07.918Z
- down: rate_limited HTTP 429: {"jsonrpc": "2.0", "id": null, "error": {"code": -32005, "message": "Rate limit exceeded o — 1x, 2026-12-03T14:30:07.825Z to 2026-12-03T14:30:07.825Z
- latency: p95 9761 ms over the 1500 ms target

**ethereum/drpc** (below 95%; credit 100%: availability 100, freshness 0, latency 0, correctness 0)

- down: rate_limited HTTP 429: {"id":1,"jsonrpc":"2.0","error":{"message":"You reached Public endpoint rate limit, please — 2x, 2026-12-02T17:55:12.397Z to 2026-12-02T17:57:34.815Z

**ethereum/flashbots** (met 99.9%; credit 5%: availability 0, freshness 0, latency 5, correctness 0)

- latency: p95 1572 ms over the 1500 ms target

**ethereum/blastapi** (below 95%; credit 100%: availability 100, freshness 0, latency 0, correctness 0)

- down: rate_limited HTTP 429: {"jsonrpc":"2.0","id":1,"error":{"code":429,"message":"Your app has exceeded its compute u — 2x, 2026-12-03T14:34:07.833Z to 2026-12-03T14:58:07.918Z

**ethereum/llamarpc** (below 95%; credit 100%: availability 100, freshness 0, latency 0, correctness 0)

- down: http HTTP 525: Error 525: SSL handshake failed — 22x, 2026-12-02T17:30:43.945Z to 2026-12-03T15:08:11.530Z

**ethereum/cloudflare** (below 95%; credit 100%: availability 100, freshness 0, latency 0, correctness 0)

- down: rate_limited HTTP 429: Rate limiting threshold exceeded for the public endpoint, please wait before running more  — 13x, 2026-12-03T14:10:07.761Z to 2026-12-03T15:08:11.530Z
- down: rpc_error HTTP 200: -32603 Internal error — 9x, 2026-12-02T17:30:43.945Z to 2026-12-03T14:58:07.918Z

**base/1rpc** (below 95%; credit 100%: availability 100, freshness 0, latency 5, correctness 0)

- down: timeout: no reply in 10000 ms — 7x, 2026-12-03T14:10:39.103Z to 2026-12-03T14:58:31.727Z
- latency: p95 9588 ms over the 1500 ms target

**base/meowrpc** (below 95%; credit 100%: availability 100, freshness 10, latency 0, correctness 0)

- down: rate_limited HTTP 429: Too Many Requests — 5x, 2026-12-02T17:30:53.484Z to 2026-12-03T14:50:16.360Z
- stale: head 68 blocks behind the median head (limit 50) — 1x, 2026-12-02T17:38:05.329Z to 2026-12-02T17:38:05.329Z

**solana/mainnet-beta** (met 99.9%; credit 0%: availability 0, freshness 0, latency 0, correctness 0)

- excluded: network: ENOTFOUND (our side: excluded) — 1x, 2026-12-02T17:31:00.234Z to 2026-12-02T17:31:00.234Z

**solana/publicnode** (met 99.9%; credit 0%: availability 0, freshness 0, latency 0, correctness 0)

- excluded: network: ENOTFOUND (our side: excluded) — 1x, 2026-12-02T17:31:00.234Z to 2026-12-02T17:31:00.234Z

**solana/pocket** (met 99.9%; credit 5%: availability 0, freshness 0, latency 5, correctness 0)

- latency: p95 2415 ms over the 2000 ms target

**solana/tatum** (below 95%; credit 100%: availability 100, freshness 0, latency 5, correctness 0)

- down: timeout: no reply in 10000 ms — 2x, 2026-12-02T17:55:26.916Z to 2026-12-02T17:57:44.250Z
- latency: p95 2598 ms over the 2000 ms target
