# Parallax run 2026-12-02T17-55-12-394Z

2026-12-02T17:55:12.394Z to 2026-12-02T17:57:01.010Z. Vantage: local machine.

## ethereum

Best head 26544062, common height 26544058, majority hash 0xed997e19…fe1408.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26544062 (0) | 1 | yes | yes | yes | 987 | 6/6 | 95 | - |
| blastapi | yes | 26544062 (0) | 1 | yes | yes | yes | 802 | 5/6 | 95 | network |
| flashbots | yes | 26544062 (0) | 1 | yes | - | yes | 1504 | 5/6 | 86 | unsupported |
| 1rpc | yes | 26544061 (1) | 13 | yes | yes | yes | 1951 | 6/6 | 83 | - |
| drpc | **no** | - | - | - | - | - | - | 1/6 | 0 | rate_limited |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 1/6 | 0 | rpc_error |

Discrepancies:

- **warn** blastapi network (eth_chainId): {"detail":"ENOTFOUND (also on first try: ENOTFOUND)","latencyMs":57}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":894}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":905}

Capability limits (not counted as wrong answers): drpc rate_limited on head; flashbots unsupported on usdcTotalSupply.

## base

Best head 65218746, common height 65218708, majority hash 0x34d2248a…1cadce.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| tenderly | yes | 65218746 (0) | -5 | yes | yes | 661 | 5/5 | 97 | - |
| drpc | yes | 65218727 (19) | -2 | yes | yes | 307 | 5/5 | 82 | stale_head |
| base.org | yes | 65218729 (17) | -2 | yes | yes | 689 | 5/5 | 81 | stale_head |
| publicnode | yes | 65218728 (18) | -2 | yes | yes | 656 | 5/5 | 80 | stale_head |
| 1rpc | yes | 65218710 (36) | 2 | yes | yes | 333 | 5/5 | 70 | stale_head |
| meowrpc | **no** | - | - | - | - | - | 2/5 | 0 | rate_limited |

Discrepancies:

- **warn** base.org stale_head (head): {"head":65218729,"bestHead":65218746,"lag":17,"staleAfter":15}
- **warn** publicnode stale_head (head): {"head":65218728,"bestHead":65218746,"lag":18,"staleAfter":15}
- **warn** drpc stale_head (head): {"head":65218727,"bestHead":65218746,"lag":19,"staleAfter":15}
- **warn** 1rpc stale_head (head): {"head":65218710,"bestHead":65218746,"lag":36,"staleAfter":15}

Capability limits (not counted as wrong answers): meowrpc rate_limited on head.

## solana

Best head 476660055, common height 476659933, majority hash BZYX58YWcW…srzM3G.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| pocket | yes | 476660053 (2) | -1 | yes | yes | yes | 1230 | 4/4 | 93 | - |
| publicnode | yes | 476660048 (7) | 0 | yes | yes | - | 873 | 3/4 | 89 | unsupported |
| mainnet-beta | yes | 476660055 (0) | -1 | yes | yes | yes | 2554 | 4/4 | 83 | - |
| tatum | **no** | - | - | - | - | - | - | 2/4 | 0 | timeout |

Discrepancies:

- **warn** tatum timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10002}

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply.

## Telegraph checks

Network: Telegraph devnode, Ethereum Sepolia testnet, test USDC via escrow. Spent this run $0.050 (total $0.170 of the $0.4 cap). Escrow before $6.61, after $6.56.

| Intent | Params | Miner (rank) | Paid | Receipt | Signal | Record check | Value | RPC says | Agrees |
|---|---|---|---|---|---|---|---|---|---|
| GAS_PRICE_GENERAL | `{"chain":"ethereum"}` | 4756 gas-publicnode-rpc (1) | - | - | - | not bought: not asked: its paid answer failed the record check at 2026-12-02T17:40:12.494Z ( | - | 0.0760633 gwei | - |
| GAS_PRICE_GENERAL | `{"chain":"ethereum"}` | 6301 paydate-solana-pool-depth (2) | $0.01 | 0xe3879ad2…10b6ac | 0x70ebddc0…5940a1 | passed | 0.074245492 | 0.0760633 gwei | yes |
| GAS_PRICE_GENERAL | `{"chain":"base"}` | 4756 gas-publicnode-rpc (1) | - | - | - | not bought: not asked: its paid answer failed the record check at 2026-12-02T17:40:12.494Z ( | - | 0.006 gwei | - |
| GAS_PRICE_GENERAL | `{"chain":"base"}` | 6301 paydate-solana-pool-depth (2) | $0.01 | 0x5c9bd7c8…ecd79a | 0x7f6f60d3…6291fb | passed | 0.006 | 0.006 gwei | yes |
| TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL | `{"token":"USDC on Ethereum"}` | 4865 por-attest (4) | - | - | - | not bought: not asked: its paid answer failed the record check at 2026-12-02T17:40:12.494Z ( | - | 45013619307.349 USDC | - |
| TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL | `{"token":"USDC on Ethereum"}` | 4955 zk-supply-guard (8) | $0.01 | 0x34440c43…15c972 | 0xdfca2c5b…63d45a | passed | 45013620764.158485 | 45013619307.349 USDC | yes |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26544058,"chain":"ethereum","metric":"balance"}` | 3626 ocm-blockchain-stats (2) | - | - | - | not bought: not asked: its paid answer failed the record check at 2026-12-02T17:40:12.494Z ( | - | 94104403153064860 gwei | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26544058,"chain":"ethereum","metric":"balance"}` | 4435 verifywire-onchain-metric (4) | - | - | - | not bought: not asked: its paid answer failed the record check at 2026-12-02T17:40:12.494Z ( | - | 94104403153064860 gwei | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26544058,"chain":"ethereum","metric":"balance"}` | 3637 ocm-llama-chains (5) | $0.01 | 0xda939f37…93b479 | 0x0c529c01…da82dd | **failed**: the miner returned no structured data (Telegraph recorded a non-JSON response) | - | 94104403153064860 gwei | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26544058,"chain":"ethereum","metric":"balance"}` | 3643 ocm-stablecoins (7) | - | - | - | not bought: expected a 402 challenge, got 503 | - | 94104403153064860 gwei | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26544058,"chain":"ethereum","metric":"balance"}` | 3627 ocm-coingecko-global (8) | $0.01 | 0xcb5e3ce4…6e85a4 | 0x582ace67…69bb8d | **failed**: answer has no value for balance_gwei | - | 94104403153064860 gwei | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26544058,"chain":"ethereum","metric":"balance"}` | 4715 ocm-publicnode-rpc (9) | - | - | - | not bought: expected a 402 challenge, got 503 | - | 94104403153064860 gwei | - |

Outcomes: GAS_PRICE_GENERAL {"chain":"ethereum"}: confirmed_rpc; GAS_PRICE_GENERAL {"chain":"base"}: confirmed_rpc; TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL {"token":"USDC on Ethereum"}: confirmed_rpc; ONCHAIN_METRIC_VERIFY_GENERAL {"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26544058,"chain":"ethereum","metric":"balance"}: no_trusted_answer.
