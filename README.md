# Parallax

Parallax keeps checking the public blockchain RPC endpoints that institutional apps depend on. It reads the same facts from several providers per chain, scores each provider, and flags disagreements. It then buys an outside opinion from Telegraph's best-ranked miners and checks each bought answer against Telegraph's public record before using it.

Telegraph commercial use case #49: Institutional Blockchain Infrastructure Assurance (P2P.org).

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
npm test                                   # 18 tests (node:test via tsx), on recorded real rounds and signals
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
- `src/budget.ts`: caps.
- `src/quarantine.ts`
- `src/report.ts`
- `src/cli.ts`
- `test/`: 18 tests and the fixtures recorded from these runs. The two HTML signals are truncated to 3,000 characters.
