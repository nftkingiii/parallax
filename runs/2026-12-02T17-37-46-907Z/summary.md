# Parallax run 2026-12-02T17-37-46-907Z

2026-12-02T17:37:46.907Z to 2026-12-02T17:40:12.494Z. Vantage: local machine.

## ethereum

Best head 26543975, common height 26543970, majority hash 0x56ae40ab…8c842b.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| blastapi | yes | 26543975 (0) | -1 | yes | yes | yes | 709 | 6/6 | 97 | - |
| publicnode | yes | 26543974 (1) | 11 | yes | yes | yes | 583 | 6/6 | 94 | - |
| drpc | yes | 26543974 (1) | 11 | yes | yes | - | 231 | 5/6 | 90 | rate_limited |
| flashbots | yes | 26543975 (0) | -1 | yes | - | yes | 1522 | 5/6 | 86 | unsupported |
| 1rpc | yes | 26543974 (1) | 11 | yes | yes | - | 2397 | 4/6 | 73 | rate_limited, timeout |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 1/6 | 0 | rpc_error |

Discrepancies:

- **warn** 1rpc timeout (gas price): {"detail":"no reply in 10000 ms","latencyMs":10021}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":669}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":543}

Capability limits (not counted as wrong answers): 1rpc rate_limited on depositContractBalance; drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply.

## base

Best head 65213566, common height 65213539, majority hash 0xbf13fe95…439bb3.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65213560 (6) | -2 | yes | yes | 211 | 5/5 | 94 | - |
| tenderly | yes | 65213559 (7) | -2 | yes | yes | 496 | 5/5 | 92 | - |
| base.org | yes | 65213557 (9) | -2 | yes | yes | 628 | 5/5 | 89 | - |
| publicnode | yes | 65213559 (7) | -2 | yes | yes | 871 | 5/5 | 89 | - |
| 1rpc | yes | 65213566 (0) | -3 | yes | yes | 2190 | 5/5 | 86 | - |
| meowrpc | yes | 65213491 (75) | 12 | yes | - | 1308 | 4/5 | 53 | stale_head, rate_limited |

Discrepancies:

- **warn** meowrpc stale_head (head): {"head":65213491,"bestHead":65213566,"lag":75,"staleAfter":15}

Capability limits (not counted as wrong answers): meowrpc rate_limited on usdcTotalSupply.

## solana

Best head 476655257, common height 476655130, majority hash 8bBxSy6NXc…E5iUtG.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 476655250 (7) | 1 | yes | yes | yes | 1141 | 4/4 | 93 | - |
| publicnode | yes | 476655248 (9) | 1 | yes | yes | - | 746 | 3/4 | 90 | unsupported |
| pocket | yes | 476655257 (0) | -1 | yes | yes | yes | 2762 | 4/4 | 82 | - |
| tatum | yes | 476655253 (4) | 0 | yes | - | yes | 1806 | 3/4 | 82 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Network: Telegraph devnode, Ethereum Sepolia testnet, test USDC via escrow. Spent this run $0.060 (total $0.120 of the $0.4 cap). Escrow before $6.94, after $6.79.

| Intent | Params | Miner (rank) | Paid | Receipt | Signal | Record check | Value | RPC says | Agrees |
|---|---|---|---|---|---|---|---|---|---|
| GAS_PRICE_GENERAL | `{"chain":"ethereum"}` | 4756 gas-publicnode-rpc (1) | - | - | - | not bought: expected a 402 challenge, got 503 | - | 0.142379 gwei | - |
| GAS_PRICE_GENERAL | `{"chain":"ethereum"}` | 6194 truvian-onchain-truth (5) | $0.01 | 0x0daf6fb1…29def8 | 0xa4fa837e…bc104f | passed | 0.144730034 | 0.142379 gwei | yes |
| GAS_PRICE_GENERAL | `{"chain":"base"}` | 4756 gas-publicnode-rpc (1) | $0.01 | 0xe3ec85f6…223815 | 0x149b983e…792cb3 | **failed**: the miner returned no structured data (Telegraph recorded a non-JSON response) | - | 0.006 gwei | - |
| GAS_PRICE_GENERAL | `{"chain":"base"}` | 6194 truvian-onchain-truth (5) | $0.01 | 0x48d95814…9ace97 | 0x9595a896…8942e6 | passed | 0.006 | 0.006 gwei | yes |
| TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL | `{"token":"USDC on Ethereum"}` | 4865 por-attest (4) | $0.01 | 0x77e8ae6a…c86eaf | 0x34cf29ff…41eeac | **failed**: answer has no value for total_supply | - | 45022366594.517 USDC | - |
| TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL | `{"token":"USDC on Ethereum"}` | 6319 noema-economic-object (5) | - | - | - | not bought: paid ask answered 500: upstream error 404: {"error":"unknown token in the local  | - | 45022366594.517 USDC | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26543970,"chain":"ethereum","metric":"balance"}` | 3626 ocm-blockchain-stats (2) | $0.01 | 0xeef79338…240cfe | 0x7fac84f3…04eb69 | **failed**: the miner returned no structured data (Telegraph recorded a non-JSON response) | - | 94104403153064860 gwei | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26543970,"chain":"ethereum","metric":"balance"}` | 4435 verifywire-onchain-metric (4) | $0.01 | 0x2b8e671c…f328d8 | 0x0909d26d…696864 | **failed**: empty answer (nothing beyond our own question) | - | 94104403153064860 gwei | - |

Outcomes: GAS_PRICE_GENERAL {"chain":"ethereum"}: confirmed_rpc; GAS_PRICE_GENERAL {"chain":"base"}: confirmed_rpc; TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL {"token":"USDC on Ethereum"}: no_trusted_answer; ONCHAIN_METRIC_VERIFY_GENERAL {"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26543970,"chain":"ethereum","metric":"balance"}: no_trusted_answer.
