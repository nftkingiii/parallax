# Parallax

Parallax keeps checking the public blockchain RPC endpoints that institutional apps depend on. It reads the same facts from several providers per chain, scores each provider, and flags disagreements. It then buys an outside opinion from Telegraph's best-ranked miners and checks each bought answer against Telegraph's public record before using it.

Telegraph commercial use case #49: Institutional Blockchain Infrastructure Assurance (P2P.org).

Walkthrough video (2:50): https://youtu.be/Q5-n41i4BBk

**Who it is for:** custodians, exchanges and institutional apps. They settle deposits, show balances and sign transactions based on what one RPC endpoint tells them. A stale head, a forked or wrong block hash, or an HTML page where JSON should be can turn into a missed deposit or a wrong balance. Parallax shows which endpoint is wrong, when, and the evidence for it.

## What one round does

For each chain (Ethereum mainnet, Base mainnet, Solana mainnet), all providers are called in parallel:

1. **Head.** Latest block or slot, its hash and timestamp, latency, and `eth_chainId` on EVM chains.
2. **Common height.** This is the median head minus a lag (Ethereum 4 blocks, Base 60, Solana 120 slots), so every healthy provider should already have it. Parallax reads the block hash there. On Solana a skipped slot steps back one slot. The fixed reads are also taken there:
   - Ethereum: USDC `totalSupply()` and the beacon deposit contract's balance, both at the common block, so they must match exactly.
   - Base: USDC `totalSupply()` at the common block.
   - Solana: the SPL Token program account's lamports, which never move. USDC mint supply is also read, but it is compared only between answers given at the same slot.
3. **Classification.** Every call ends as one of: ok, timeout, network, http, html, non_json, rate_limited, unsupported (method not offered, paid plan or key needed), rpc_error or bad_shape. A failed connection is retried once and marked as retried.

**Score (0-100):** freshness 30, consistency 40 (hash at common height 25, fixed reads 15), head latency 20, and the share of calls answered 10. A critical disagreement caps the score at 40. Critical means a wrong chain id, a hash that differs from the majority, or a value that differs from the majority. "Majority" means a strict majority of the providers that answered, with at least two agreeing. When answers split, Parallax picks no side and flags `no_majority`.

**Discrepancies:**

| Severity | Kinds |
|---|---|
| critical | `hash_mismatch`, `value_mismatch`, `wrong_chain` |
| warn | `stale_head`, `old_head`, `missing_common_block`, `html`, `non_json`, `timeout`, `network`, `http`, `rpc_error`, `no_majority` |
| info | `rate_limited` and `unsupported`: capability limits of a free endpoint. They lower the answered share but are not treated as wrong answers. |

## Telegraph checks (`--buy`)

Each buying round asks Telegraph for the same facts:

| Intent | Params | Compared with | Tolerance |
|---|---|---|---|
| `GAS_PRICE_GENERAL` | `{chain: ethereum}`, `{chain: base}` | median `eth_gasPrice` across providers | within 3x (gas moves) |
| `TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL` | `{token: "USDC on Ethereum"}` | majority `totalSupply()` at the common block | 0.5% |
| `ONCHAIN_METRIC_VERIFY_GENERAL` | deposit contract, `block` = the common height, `metric: balance` | majority `eth_getBalance` at that block | 1 gwei (exact historical read) |
| `TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL` | `{token: "USDC on Base"}` | only when a Base provider disagreed on supply, to arbitrate | 0.5% |

`CROSS_CHAIN_STATE_VERIFY_GENERAL` is live on the node, but it answers bridge and message status, not an RPC read, so Parallax does not buy it.

**Choosing miners:** Parallax uses Telegraph's own live ranking from `/api/miners`. It takes miners with a positive score in the latest scored epoch, best rank first, named by registration `id`. It does not rank miners itself.

**Buying:** it pays through Telegraph escrow (signed 402 challenge, receipt read back).

**Checking each bought answer before trusting it** (adapted from Kiosk's `judge`):
- it has a receipt and a signal hash;
- Telegraph's public signal record names the same intent and miner;
- the miner returned structured data (a recorded HTML page fails);
- the answer is not just an echo of our question;
- every value is grounded in the recorded response;
- restated params match what was asked;
- every scored field has a value.

Only answers that pass are compared with the RPC majority. A failed check moves to the next ranked miner (default 2 paid asks per question, `--tries`). A passed answer that contradicts the RPC majority also gets a second miner's view.

**Quarantine:** a miner whose paid answer failed the check is not paid again for that intent for 6 hours (`runs/quarantine.json`; `--recheck` ignores it). Otherwise a watch loop would buy the same HTML page every cycle.

**Spend limits:**
- hard caps in code: $0.40 in total and $0.05 per ask (configuration can lower them, never raise them);
- $0.10 per run by default;
- every spend is kept in `runs/spend.json` with its receipt;
- buying is refused if the escrow balance is below $0.05.

## Run it

Node 22+.

```bash
npm install
npm test                                   # 28 tests (node:test via tsx), on recorded real rounds and signals
npx tsx src/cli.ts once                    # free: probe, score, report
npx tsx src/cli.ts once --buy              # plus Telegraph checks (needs PARALLAX_SIGNER_KEY)
npx tsx src/cli.ts watch --every 10 --buy --buy-every 6   # probe every 10 min, buy every 6th cycle (hourly)
npx tsx scripts/peek.ts                    # raw view of one round, no scoring
```

Each run writes `runs/<time>/report.json`, `rounds.json` (raw observations; the same format as the test fixtures) and `summary.md`. It also appends one line to `runs/history.jsonl`.

| Variable / flag | Default | Purpose |
|---|---|---|
| `PARALLAX_SIGNER_KEY` | none | Testnet key with a Telegraph escrow balance. Only needed with `--buy`. Keep it in the environment only; never commit or log it |
| `--run-cap` / `PARALLAX_RUN_CAP_USD` | 0.1 | Spend per run |
| `PARALLAX_TOTAL_CAP_USD`, `PARALLAX_PER_ASK_USD` | 0.40, 0.05 | Can only be lowered |
| `--tries` / `PARALLAX_TRIES` | 2 | Paid asks per question |
| `PARALLAX_QUARANTINE_HOURS` | 6 | How long a failed miner is held |
| `--out` / `PARALLAX_OUT` | `runs` | Output directory |
| `PARALLAX_VANTAGE` | `local machine` | Label for where the probes ran |

## Evidence (2026-12-02, real runs from one Windows machine)

There were five runs: three with `--buy` (17:32, 17:37, 17:55 UTC) and a two-cycle `watch` (17:57, 18:00) without buying. Full reports are in `runs/`.

### Provider scores per run

| Chain | Provider | 17:32 | 17:37 | 17:55 | 17:57 | 18:00 |
|---|---|---|---|---|---|---|
| Ethereum | publicnode | 98 | 94 | 95 | 94 | 92 |
| Ethereum | blastapi | 95 | 97 | 95 | 92 | 93 |
| Ethereum | drpc | 95 | 90 | 0 (rate limited on head) | 0 | 90 |
| Ethereum | flashbots | 89 | 86 | 86 | 86 | 86 |
| Ethereum | 1rpc | 91 | 73 | 83 | 78 | 77 |
| Ethereum | llamarpc | 0 | 0 | 0 | 0 | 0 |
| Ethereum | cloudflare | 0 | 0 | 0 | 0 | 0 |
| Base | base.org | 97 | 89 | 81* | 97 | 96 |
| Base | publicnode | 97 | 89 | 80* | 97 | 95 |
| Base | drpc | 97 | 94 | 82* | 99 | 97 |
| Base | 1rpc | 82 | 86 | 70* | 77 | 96 |
| Base | meowrpc | 85 | 53 | 0 | 85 | 84 |
| Base | tenderly | 96 | 92 | 97 | 98 | 85 |
| Solana | mainnet-beta | 95 | 93 | 83 | 89 | 92 |
| Solana | publicnode | 91 | 90 | 89 | 91 | 90 |
| Solana | pocket | 91 | 82 | 93 | 92 | 90 |
| Solana | tatum | 77 | 82 | 0 (timeout) | 0 (timeout) | 81 |

\* The 17:55 Base `stale_head` flags (lags of 17 to 36 blocks) are false positives from our own wrong assumption of a 2 s block time. Our runs show Base at about 5 blocks a second (65,213,566 to 65,218,746 in 1,046 s). The limit was raised to 50 blocks (~10 s) after that run. The 17:55 report is kept as it was produced.

### Discrepancies found

- **No hash or value disagreements.** In every round, every provider that answered agreed on the block hash at the common height and on the fixed reads, on all three chains. No critical discrepancy was found.
- **llamarpc (`eth.llamarpc.com`) was down in every round.** HTTP 525 "SSL handshake failed" from Cloudflare.
- **cloudflare-eth.com was down in every round.** JSON-RPC `-32603 Internal error` on every call (`-32046 Cannot fulfill request` in an earlier manual check).
- **meowrpc on Base had a stale head at 17:37:** 75 blocks (~15 s) behind the best head. It was also rate limited in several rounds.
- **1rpc was intermittent on Ethereum and Base.** At 17:57 some calls answered HTTP 410 "This endpoint has been discontinued." and one answered an nginx "301 Moved Permanently" HTML page, while other calls in the same round succeeded. At 17:37 it timed out.
- **Capability limits (info):**
  - flashbots refuses `eth_call` ("rpc method is not whitelisted");
  - publicnode Solana refuses `getTokenSupply` without a token;
  - tatum refuses `getBalance` on its free plan and timed out at 17:55 and 17:57;
  - drpc rate-limited reads, and at 17:55/17:57 the head itself.
- **Our own network (`network`/ENOTFOUND)** affected some calls even after a retry. These are labelled as network faults, not provider faults.

### Telegraph answers bought (Sepolia test USDC, $0.01 each)

| Run | Intent, params | Miner | Receipt | Signal | Record check | Value | RPC majority | Agrees |
|---|---|---|---|---|---|---|---|---|
| 17:32 | GAS_PRICE `{chain: ethereum}` | 4756 gas-publicnode-rpc (rank 1) | not billed: 503 before the 402 | | | | | |
| 17:32 | GAS_PRICE `{chain: ethereum}` | 6194 truvian-onchain-truth | `0x85b7d3dd…` | `0x529c9499…` | pass | 0.1682 gwei | 0.1729 | yes |
| 17:32 | GAS_PRICE `{chain: base}` | **4756 gas-publicnode-rpc (rank 1)** | `0x2ed26ef0…` | `0x3bec68f2…` | **fail: PublicNode HTML page recorded** | - | 0.006 | - |
| 17:32 | GAS_PRICE `{chain: base}` | 6194 truvian-onchain-truth | `0x62dceaa0…` | `0x275e074c…` | pass | 0.006 | 0.006 | yes |
| 17:32 | TOKEN_TOTAL_SUPPLY `USDC on Ethereum (0xA0b8…)` | 4865 por-attest | `0xdfebee12…` | `0x2896afa0…` | fail: no total_supply (a proof-of-reserve list) | - | 45,046,314,000 | - |
| 17:32 | same | 6319 noema-economic-object | not billed: 500 "unknown token in the local registry" | | | | | |
| 17:32 | ONCHAIN_METRIC deposit contract @26543942 | 3626 ocm-blockchain-stats | `0x87e3ab7c…` | `0x2085e8dc…` | fail: blockchain.info "Bitcoin Stats" HTML page | - | 94,104,403,153,064,860 gwei | - |
| 17:32 | same | 4435 verifywire-onchain-metric | `0x9b26c2d8…` | `0x0c4b0f53…` | fail: only nulls (miner recorded `invalid_params`) | - | same | - |
| 17:37 | GAS_PRICE `{chain: ethereum}` | 4756 (rank 1) | not billed: 503 | | | | | |
| 17:37 | GAS_PRICE `{chain: ethereum}` | 6194 | `0x0daf6fb1…` | `0xa4fa837e…` | pass | 0.1447 | 0.1424 | yes |
| 17:37 | GAS_PRICE `{chain: base}` | **4756 (rank 1)** | `0xe3ec85f6…` | `0x149b983e…` | **fail: HTML recorded** | - | 0.006 | - |
| 17:37 | GAS_PRICE `{chain: base}` | 6194 | `0x48d95814…` | `0x9595a896…` | pass | 0.006 | 0.006 | yes |
| 17:37 | TOKEN_TOTAL_SUPPLY `USDC on Ethereum` | 4865 por-attest | `0x77e8ae6a…` | `0x34cf29ff…` | fail: no total_supply | - | 45,022,367,000 | - |
| 17:37 | ONCHAIN_METRIC @26543970 | 3626 | `0xeef79338…` | `0x7fac84f3…` | fail: HTML | - | same | - |
| 17:37 | same | 4435 | `0x2b8e671c…` | `0x0909d26d…` | fail: only nulls | - | same | - |
| 17:55 | GAS_PRICE `{chain: ethereum}` | 6301 paydate-solana-pool-depth (rank 2; 4756 held by quarantine) | `0xe3879ad2…` | `0x70ebddc0…` | pass | 0.0742 | 0.0761 | yes |
| 17:55 | GAS_PRICE `{chain: base}` | 6301 | `0x5c9bd7c8…` | `0x7f6f60d3…` | pass | 0.006 | 0.006 | yes |
| 17:55 | TOKEN_TOTAL_SUPPLY `USDC on Ethereum` | 4955 zk-supply-guard (4865 held) | `0x34440c43…` | `0xdfca2c5b…` | pass | 45,013,620,764.16 | 45,013,619,307 | yes |
| 17:55 | ONCHAIN_METRIC @26544058 | 3637 ocm-llama-chains (3626, 4435 held) | `0xda939f37…` | `0x0c529c01…` | fail: HTML | - | same | - |
| 17:55 | same | 3643 ocm-stablecoins, 4715 ocm-publicnode-rpc | not billed: 503 | | | | | |
| 17:55 | same | 3627 ocm-coingecko-global | `0xcb5e3ce4…` | `0x582ace67…` | fail: no balance_gwei | - | same | - |

Full receipts and signal hashes are in `runs/spend.json` and each `report.json`. Any signal can be looked up at `https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>`.

**Telegraph totals:** 17 billed asks, **$0.17 test USDC** (ledger in `runs/spend.json`).
- 7 passed the check: 6 gas answers and 1 USDC supply answer. All 7 agreed with the RPC majority.
- 10 were billed and failed the check.

**What this says about the Telegraph side:**
- **The rank-1 `GAS_PRICE_GENERAL` miner still fails.** Registration id 4756, `gas-publicnode-rpc`, formerly 190172 (bounties#243). Today it is billed for Base and Telegraph records PublicNode's Ethereum landing page ("RPC Gateway to Ethereum | PublicNode", about 1 MB of HTML) as the response. For Ethereum the node answered 503 before charging, in both runs.
- **No ranked `ONCHAIN_METRIC_VERIFY_GENERAL` miner gave a usable answer.** We tried 7 of them over three runs. They returned HTML pages, null fields, an unrelated payload or 503. The exact historical balance therefore could not be confirmed through Telegraph.
- **Ranking moved between runs.** Epoch 102's list changed, and several miners ranked above these disappeared from `/api/miners`. The ranks shown are Telegraph's at ask time.

The escrow wallet is a shared testnet burner, so its ledger balance also moved for reasons other than Parallax. The 17:32 and 17:55 runs match our spend exactly ($0.06, $0.05). At 17:37 the balance dropped $0.15 against our $0.06.

## Service assurance (#44)

Telegraph commercial use case #44: Network Service Assurance & Contract Intelligence. Parallax treats each endpoint as a contracted service. It measures whether the endpoint delivered what a contract would promise, works out the credit owed, and decides service-credit claims with evidence.

**The contracts are ILLUSTRATIVE.** `sla/contracts.json` holds example terms written for this demo, not any provider's real terms. The endpoints measured here are public and keyless: they have no contract and owe nobody credits. Real enterprise RPC contracts differ in targets, in how availability is measured (per request, per minute, per region), in exclusions and in the credit schedule.

Example terms for both classes (EVM and Solana):

| Term | Value |
|---|---|
| Monthly fee | $500 (illustrative) |
| Availability | 99.9% of samples where the head call answered |
| Freshness | 99% of answered samples within the head-lag limit: Ethereum 3 blocks, Base 50, Solana 150 slots. Lag is measured against the round's median head |
| Latency | p95 head-call latency at most 1,500 ms (EVM) or 2,000 ms (Solana) |
| Correctness | no wrong block hash, value or chain id against the provider majority |

Credits, as a share of the monthly fee, capped at 100%:

| Breach | Credit |
|---|---|
| Availability below 99.9% | 10% |
| Availability below 99% | 25% |
| Availability below 95% | 100% |
| Freshness below target | 10% |
| Latency above target | 5% |
| Each correctness incident | 10% |

**Exclusion:** a call that never reached the provider is ours, not the provider's. That covers a DNS lookup or connection that failed on our side, which Parallax retries once and labels `network`. Such samples are excluded from availability.

```bash
npm run sla                                   # reports/sla.json + reports/sla.md over every round in runs/
npm run claims                                # reports/claims.json + reports/claims.md for claims/*.json
npx tsx src/cli.ts sla | claims <files>       # same, through the main CLI
```

A claim is a provider, a period, the breach claimed (availability, freshness, latency or correctness), a statement and the credit asked for. Parallax recomputes the measurements for that provider and window only, and returns the verdict:

- **VALID** if the contract was breached, with the credit the schedule supports. This can be less than asked, or more than asked; when it is more, the claim is paid at what was asked.
- **INVALID** if it was not breached, with the reasons and the evidence either way.

### Results

The measured window runs from 2026-12-02 17:30Z to 2026-12-03 15:08Z, with 22 rounds per chain, all from one machine:
- 6 rounds on 2 December. The 17:30 one was a free run made before the first commit, added to `runs/`.
- 15 `watch` rounds, 4 minutes apart, from 14:10 to 15:06 on 3 December.
- 1 more round at 15:08 on 3 December.

There is a gap overnight. Full output is in `reports/sla.md` and `reports/claims.md`.

| Provider | Availability | Down / excluded | Stale | p95 head ms | Wrong answers | Credit (illustrative) |
|---|---|---|---|---|---|---|
| ethereum/llamarpc | 0% | 22 / 0 | - | - | 0 | 100% = $500 |
| ethereum/cloudflare | 0% | 22 / 0 | - | - | 0 | 100% = $500 |
| base/1rpc | 68.2% | 7 / 0 | 0/15 | 9,588 | 0 | 100% = $500 |
| ethereum/1rpc | 77.3% | 5 / 0 | 0/17 | 9,761 | 0 | 100% = $500 |
| base/meowrpc | 77.3% | 5 / 0 | 1/17 | 1,308 | 0 | 100% = $500 |
| ethereum/blastapi | 90.9% | 2 / 0 | 0/20 | 829 | 0 | 100% = $500 |
| ethereum/drpc | 90.9% | 2 / 0 | 0/20 | 459 | 0 | 100% = $500 |
| solana/tatum | 90.9% | 2 / 0 | 0/20 | 2,598 | 0 | 100% = $500 |
| ethereum/flashbots | 100% | 0 / 0 | 0/22 | 1,572 | 0 | 5% = $25 (latency) |
| solana/pocket | 100% | 0 / 0 | 0/22 | 2,415 | 0 | 5% = $25 (latency) |
| ethereum/publicnode | 100% | 0 / 0 | 0/22 | 1,036 | 0 | 0 |
| base/base.org | 100% | 0 / 0 | 0/22 | 962 | 0 | 0 |
| base/drpc | 100% | 0 / 0 | 0/22 | 683 | 0 | 0 |
| base/publicnode | 100% | 0 / 0 | 0/22 | 1,013 | 0 | 0 |
| base/tenderly | 100% | 0 / 0 | 0/22 | 1,158 | 0 | 0 |
| solana/mainnet-beta | 100% | 0 / 1 (our DNS) | 0/21 | 1,286 | 0 | 0 |
| solana/publicnode | 100% | 0 / 1 (our DNS) | 0/21 | 1,349 | 0 | 0 |

**Totals:**
- Illustrative credits owed: $4,050 across 17 contracts of $500 a month ($8,500), if this window's performance held for the month.
- No correctness incidents: no wrong hash, value or chain id in any sample.

**Causes behind the failures** (first and last time seen):
- **llamarpc:** HTTP 525 "SSL handshake failed" in all 22 samples, 2026-12-02 17:30Z to 2026-12-03 15:08Z.
- **cloudflare-eth:** JSON-RPC `-32603 Internal error` 9 times (2 December to 3 December 14:58Z), and HTTP 429 "Rate limiting threshold exceeded for the public endpoint" 13 times on 3 December. The 429s came at our rate of about four calls per provider per 4-minute round.
- **1rpc:**
  - Base: 7 timeouts (no reply in 10 s).
  - Ethereum: 2 timeouts, 2 HTTP 502 "Bad gateway" and 1 HTTP 429.
  - Not counted in availability: other calls (not the head) answered HTTP 410 "This endpoint has been discontinued." on 2 December. See the limits below.
- **meowrpc:** HTTP 429 "Too Many Requests" 5 times, and a head 68 blocks behind the median at 2026-12-02 17:38Z.
- **blastapi:** HTTP 429 "exceeded its compute units" twice on 3 December.
- **drpc:** HTTP 429 "Public endpoint rate limit" twice on 2 December.
- **tatum:** 10 s timeouts twice on 2 December.
- **solana/mainnet-beta and solana/publicnode:** one ENOTFOUND each at 2026-12-02 17:31Z. These were excluded as our DNS, not their downtime.

**Claims** (`claims/claims-2026-12.json`; the claimant is an illustrative example customer):

| Claim | Provider, window | Breach claimed | Asked | Verdict | Supported | Why |
|---|---|---|---|---|---|---|
| C1 | ethereum/llamarpc, 2-3 Dec | availability | 100% | **VALID** | 100% ($500) | 0% over 22 samples; HTTP 525 SSL handshake failed 22x |
| C2 | ethereum/cloudflare, 2-3 Dec | availability | 100% | **VALID** | 100% ($500) | 0%; `-32603` 9x, HTTP 429 13x |
| C3 | solana/mainnet-beta, 17:30-17:31:30 on 2 Dec | availability ("host name did not resolve") | 10% | **INVALID** | 0 | The only failure was ENOTFOUND on our side, excluded. No request that reached the provider failed |
| C4 | ethereum/publicnode, 2-3 Dec | correctness (wrong hashes) | 10% | **INVALID** | 0 | 0 incidents in 22 samples; its hash matched the majority every time |
| C5 | base/meowrpc, 17:37-17:40 on 2 Dec | freshness | 10% | **VALID** | 10% ($50) | Head 68 blocks behind the median (limit 50) at 17:38:05Z |
| C6 | solana/tatum, 2-3 Dec | latency | 25% | **VALID, reduced** | 5% ($25) | p95 2,598 ms against 2,000 ms; the schedule pays 5% for latency, not 25% |
| C7 | ethereum/blastapi, 2 Dec | availability ("name did not resolve at 17:55") | 10% | **INVALID** | 0 | 100% over 6 samples. The ENOTFOUND at 17:55:12Z hit our `eth_chainId` call while its head call in the same round answered |
| C8 | ethereum/blastapi, 3 Dec | availability | 10% | **VALID** | 10% ($50) | 87.5% over 16 samples; HTTP 429 "exceeded its compute units" twice. The schedule would support 100%; paid as asked |

C7 and C8 are the same provider on two days: the claim stands or falls on the evidence in its own window.

**Recommended actions from this window:**
- Take llamarpc and cloudflare-eth out of any production rotation.
- Treat 1rpc as unreliable (timeouts, 502s, "discontinued" replies).
- Size around the rate limits of drpc, blastapi and meowrpc, or move to keyed plans.
- Keep publicnode, base.org and tenderly (Base), and mainnet-beta and pocket (Solana) as the reference set.
- Before filing any claim, take our own DNS faults out of it.

### Limits of the service assurance

- **Hours, not a month.** The window is about 22 hours long with an overnight gap, made of 22 samples per provider. One failed sample is 4.5% of availability, so a single rate-limited round drops a provider below 95% and into the 100% credit tier. Credits are what the illustrative schedule would owe if the window held for the month, not a monthly measurement.
- **Single vantage point.** Every sample came from one home Windows machine. Latency includes that path. Our DNS failures are excluded only when Parallax could tell they were ours (labelled `network`). A real assurance service needs at least two regions and should hold a provider responsible only for failures seen from more than one.
- **Availability is the head call.** A sample counts as up if `eth_getBlockByNumber(latest)` / `getSlot` answered. Failures of other calls (for example 1rpc's HTTP 410 "discontinued" on `eth_call` and `eth_gasPrice` on 2 December) appear in the run reports but not in availability. A per-request success rate would be the next step.
- **Rate limits count as downtime** at our low request rate. A paid contract would normally exclude requests above the plan's quota.
- **Illustrative contracts.** The targets, fee and credit schedule are examples. Public endpoints have no contract.
- **Freshness measured against the median head.** An earlier version measured against the highest head. On 2026-12-03 at 14:27Z, 1rpc's head was read 10 s late, after its slow `eth_chainId` call. It appeared 60 Base blocks ahead and made the other five providers look stale. Lag is now measured against the round's median head, and the probe reads the head first. A test covers this round.

## Validator rewards and incidents (#45, #47)

`npm run validators` (`src/validators.ts watch`) records every epoch as it finalizes, because public beacon nodes keep reward data for only the last epoch or two. For a fixed sample of active validators spread across the index range, it stores each one's ideal and actual attestation reward, so every missed or late vote has an exact cost in gwei. It also reads every proposer slot of the epoch, network-wide, for missed blocks. `npm run validators:report` turns the records into [`runs/validators/report.md`](runs/validators/report.md). With `--buy` it also asks Telegraph about the worst validators and two controls.

**Run:** 62 epochs, 2026-12-05 18:23 to 2026-12-06 00:49 UTC (about 6.6 h). About 6,564 active validators, from ChainSafe's public Lodestar beacon API, no key.

- **Attestations:**
  - 406,972 duties observed;
  - 1,772 missed target votes (0.44%) and 3,581 missed or late head votes (0.88%);
  - 0.0331 ETH lost against the ideal, about $46 at $1,399 (0.68% of the ideal).
- **Incidents:**
  - **20 validators missed every target vote for the whole 6.6 hours**, so they were offline. At that rate each loses about 1.17 ETH a year, about $1,635.
  - The largest single losses came from two consolidated validators (2,032 and 2,043 ETH effective balance). They only had late head votes, but at that balance each one costs about 64 times more than on a 32 ETH validator.
- **Missed blocks, network-wide:** 4 of 1,984 proposer slots (0.20%). The median consensus-layer reward of 306 proposed blocks sampled at the head was 0.0525 ETH (about $73), so that is the estimated loss per missed block, before execution tips and MEV. The proposers of the missed slots are unknown, because the public nodes refused the proposer-duties endpoint.
- **APR:** the sample's attestation-only APR over the window was 2.08%. Lido reports a 3.08% 7-day SMA, but that includes execution rewards and proposals, net of its fee, so the two are not compared one for one.

**Telegraph check (`--buy`, $0.05 test USDC):** `VALIDATOR_PERFORMANCE_VERIFY_GENERAL` answers a validator's effective balance. We asked it about the three validators with the largest losses and two controls a miner can't get right by assuming 32 ETH: validator 1000, exited, with 0 ETH, and validator 0, with 34 ETH. Rank-1 miner 6220 (verireceipt) passed the record check and matched the beacon state exactly on all five.

## Cross-chain settlement (#54)

`npm run settlement` (`src/settlement.ts`) does two things. First it prices a USDC transfer on three corridors at three sizes, through Across directly and through LI.FI's best route. Then it audits recent Across deposits on Ethereum, Base, Arbitrum and Optimism, reading every one back from public RPCs on both chains instead of trusting the bridge's own status. Full report: [`runs/settlement/report.md`](runs/settlement/report.md).

**What a transfer costs (2026-12-05 18:18 UTC):**

| Route | $100 | $10,000 | $250,000 |
|---|---|---|---|
| Across direct, Ethereum → Base | $0.012, ~1 s | $1.00, ~4 s | $25.00, ~15 min |
| LI.FI best route, Ethereum → Base | $0.26 (Across) | $25.10 (CCTP + Celer, ~16 min) | $625.10 |
| Across direct, Base → Arbitrum | $0.015 | $1.00 | $25.01 |
| LI.FI best route, Base → Arbitrum | $0.25 (Polymer, ~18 min) | $25.00 | $625.00 |

- Most of the LI.FI figure is LI.FI's own 0.25% fee, which it charges when the API is called without an integrator agreement: $24.93 of $25.10 at $10,000. On the same corridor Across direct cost $1.00, so the aggregator was about 25 times dearer.
- In an earlier run the same hour, Across refused $250,000 on Ethereum → Arbitrum and Base → Arbitrum ("higher than available liquidity"); 20 minutes later it quoted both. Liquidity limits move, so a large transfer needs a fresh quote.

**Did recent transfers settle? 36 deposits, by Across's own status label:**
- **Filled, 20.** 16 verified on chain: the fill transaction succeeded on the destination chain and moved the promised amount to the recipient. That covers USDC transfers by their token log and WETH payouts made as native ETH, checked by the recipient's balance change at the fill block (for example 810,963,161,853,110,605 wei on Base). The other 4 carry a message for a handler contract, so the funds go to that contract first. They are flagged for review, not called failures. Fill time: median 2 s, p90 54 s, slowest 78 s.
- **Refunded, 8.** 7 refunds verified: the input amount went back to the depositor on the origin chain. The other one (25824619) paid 7,904,909,089 against a 5,631,142,986 deposit, consistent with a batched refund. It is flagged, not explained.
- **Expired, 8, with no refund transaction in Across's records.** Two expired 40 minutes before the run. Six (Base → Ethereum or Arbitrum) expired about **17 days** earlier. We did not prove on chain that no refund was ever paid: refunds are batched and can go to a separate refund address. "Expired 17 days ago with no refund on record" is what a desk would chase.

**Telegraph:** `CROSS_CHAIN_STATE_VERIFY_GENERAL` takes a transaction reference and the chains, and answers `consistent` true or false. We asked it about two fills we had verified on chain and one expired deposit (a control that must come back false). Ranks 1 and 2, $0.04 test USDC, every answer put through the record check:
- **Rank 1, miner 4338 (xchain-lifi-chains):** for all three it returned LI.FI's generic list of supported chains, not anything about the transfer asked. It failed the check each time.
- **Rank 2, miner 4699:** two asks returned 503 before payment. The third answered `consistent: false` with no chains, for a transfer we had verified as settled (Optimism → Arbitrum). That is wrong, and it also failed the check.
- **Result:** no trusted Telegraph answer on any of the three. For settlement status today, the on-chain read above is the evidence; Telegraph's top-ranked miners for this intent could not answer it.

## Honest limits

- **Testnet Telegraph.** Answers are bought on the Telegraph devnode with Sepolia test USDC. The RPC side is mainnet.
- **Public, keyless RPCs only, our own selection.** These are not anyone's paid or dedicated endpoints. llamarpc and cloudflare are kept on purpose as commonly cited defaults. Free-plan limits (rate limits, refused methods) are labelled `info` and not treated as wrong answers.
- **One vantage point.** All probes ran from one home Windows machine whose DNS failed intermittently. Latency and `network` faults reflect that path. A deployment should run from at least two regions before blaming a provider.
- **Majority is not truth.** If most providers share an upstream and are wrong together, Parallax will not see it. Telegraph's checked answers are a partial outside view, and only for the facts above.
- **No disagreement was observed live.** The hash-mismatch, value-mismatch and wrong-chain paths are tested by mutating one field of a real recorded round. They are labelled that way in the tests.
- **Thresholds are ours.** Stale limits, lags and tolerances are in `src/providers.ts` and `src/investigate.ts`. The Base limit was wrong in one run (see above).

## Deploying later (not done)

- **As a small Node service or on the VM:**
  - `npm ci`
  - `npx tsx src/cli.ts watch --every 10 --buy --buy-every 6` under systemd or pm2;
  - `PARALLAX_SIGNER_KEY` from the host's secret store;
  - `PARALLAX_OUT` on a persistent disk, so `spend.json` (the cap) and `quarantine.json` survive restarts;
  - `PARALLAX_VANTAGE` set to the host's region.
- **Cost:** at the defaults it buys about 4 to 8 answers an hour ($0.04 to $0.08 test USDC). The $0.40 total hard cap would stop it within hours. The cap is a code constant on purpose, so a long-running deployment needs an explicit decision to raise it.
- **Not built yet:**
  - an HTTP endpoint or page for the latest report (today it is files);
  - alerting (webhook or email on a critical discrepancy);
  - a second region.

## Files

- `src/providers.ts`: endpoints and thresholds per chain.
- `src/rpc.ts`: one classified call.
- `src/probe.ts`: one round.
- `src/score.ts`: scoring and discrepancies (pure).
- `src/telegraph.ts`: escrow ask, ranking, spec, signal and ledger. Adapted from Kiosk.
- `src/check.ts`: the record check. Adapted from Kiosk's `judge`.
- `src/investigate.ts`: what to buy and comparison with the RPC majority.
- `src/settlement.ts`: bridge route quotes and on-chain settlement audit (#54).
- `src/validators.ts`: validator reward and incident watcher and report (#45, #47).
- `src/budget.ts`: caps.
- `src/quarantine.ts`
- `src/report.ts`
- `src/cli.ts`
- `src/sla.ts`, `src/assure.ts`: SLA measurement, credits and claim adjudication.
- `sla/contracts.json`: the illustrative contracts.
- `claims/`: the example claims.
- `reports/`: SLA and claims output.
- `test/`: 28 tests and the fixtures recorded from these runs. The two HTML signals are truncated to 3,000 characters.
