# Parallax run 2026-12-02T17-32-08-786Z

2026-12-02T17:32:08.786Z to 2026-12-02T17:34:17.090Z. Vantage: local machine.

## ethereum

Best head 26543946, common height 26543942, majority hash 0xe7312e08…19b991.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26543946 (0) | 9 | yes | yes | yes | 614 | 6/6 | 98 | - |
| drpc | yes | 26543946 (0) | 9 | yes | yes | - | 253 | 5/6 | 95 | rate_limited |
| blastapi | yes | 26543946 (0) | 9 | yes | yes | yes | 692 | 5/6 | 95 | non_json |
| 1rpc | yes | 26543946 (0) | 9 | yes | yes | - | 847 | 5/6 | 91 | rate_limited |
| flashbots | yes | 26543946 (0) | 9 | yes | - | yes | 1052 | 5/6 | 89 | unsupported |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 1/6 | 0 | rpc_error |

Discrepancies:

- **warn** blastapi non_json (eth_chainId): {"status":503,"detail":"upstream connect error or disconnect/reset before headers. reset reason: overflow","latencyMs":1461}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":626}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":568}

Capability limits (not counted as wrong answers): 1rpc rate_limited on depositContractBalance; drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply.

## base

Best head 65211820, common height 65211798, majority hash 0xe7fc3a1c…b26988.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| base.org | yes | 65211820 (0) | -2 | yes | yes | 652 | 5/5 | 97 | - |
| publicnode | yes | 65211820 (0) | -2 | yes | yes | 747 | 5/5 | 97 | - |
| drpc | yes | 65211817 (3) | -2 | yes | yes | 205 | 5/5 | 97 | - |
| tenderly | yes | 65211818 (2) | -2 | yes | yes | 544 | 5/5 | 96 | - |
| meowrpc | yes | 65211820 (0) | -2 | yes | - | 713 | 3/5 | 85 | rate_limited |
| 1rpc | yes | 65211812 (8) | -1 | yes | yes | 1661 | 5/5 | 82 | - |

Capability limits (not counted as wrong answers): meowrpc rate_limited on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 476653616, common height 476653485, majority hash 78RuCUTjm3…B2grAE.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 476653606 (10) | 0 | yes | yes | yes | 808 | 4/4 | 95 | - |
| publicnode | yes | 476653604 (12) | 1 | yes | yes | - | 565 | 3/4 | 91 | unsupported |
| pocket | yes | 476653605 (11) | 1 | yes | yes | - | 864 | 4/4 | 91 | - |
| tatum | yes | 476653616 (0) | -2 | yes | - | yes | 2598 | 3/4 | 77 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Network: Telegraph devnode, Ethereum Sepolia testnet, test USDC via escrow. Spent this run $0.060 (total $0.060 of the $0.4 cap). Escrow before $7.29, after $7.23.

| Intent | Params | Miner (rank) | Paid | Receipt | Signal | Record check | Value | RPC says | Agrees |
|---|---|---|---|---|---|---|---|---|---|
| GAS_PRICE_GENERAL | `{"chain":"ethereum"}` | 4756 gas-publicnode-rpc (1) | - | - | - | not bought: expected a 402 challenge, got 503 | - | 0.172898 gwei | - |
| GAS_PRICE_GENERAL | `{"chain":"ethereum"}` | 6194 truvian-onchain-truth (5) | $0.01 | 0x85b7d3dd…227f0c | 0x529c9499…1146cf | passed | 0.168202907 | 0.172898 gwei | yes |
| GAS_PRICE_GENERAL | `{"chain":"base"}` | 4756 gas-publicnode-rpc (1) | $0.01 | 0x2ed26ef0…e91633 | 0x3bec68f2…b2e04c | **failed**: the miner returned no structured data (Telegraph recorded a non-JSON response) | - | 0.006 gwei | - |
| GAS_PRICE_GENERAL | `{"chain":"base"}` | 6194 truvian-onchain-truth (5) | $0.01 | 0x62dceaa0…f56298 | 0x275e074c…0bf1ab | passed | 0.006 | 0.006 gwei | yes |
| TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL | `{"token":"USDC on Ethereum (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)"}` | 4865 por-attest (4) | $0.01 | 0xdfebee12…955dac | 0x2896afa0…bc2421 | **failed**: answer has no value for total_supply | - | 45046313709.41 USDC | - |
| TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL | `{"token":"USDC on Ethereum (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)"}` | 6319 noema-economic-object (5) | - | - | - | not bought: paid ask answered 500: upstream error 404: {"error":"unknown token in the local  | - | 45046313709.41 USDC | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26543942,"chain":"ethereum","metric":"balance"}` | 3626 ocm-blockchain-stats (2) | $0.01 | 0x87e3ab7c…966fbc | 0x2085e8dc…3888a9 | **failed**: the miner returned no structured data (Telegraph recorded a non-JSON response) | - | 94104403153064860 gwei | - |
| ONCHAIN_METRIC_VERIFY_GENERAL | `{"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26543942,"chain":"ethereum","metric":"balance"}` | 4435 verifywire-onchain-metric (4) | $0.01 | 0x9b26c2d8…85598a | 0x0c4b0f53…ddb254 | **failed**: empty answer (nothing beyond our own question) | - | 94104403153064860 gwei | - |

Outcomes: GAS_PRICE_GENERAL {"chain":"ethereum"}: confirmed_rpc; GAS_PRICE_GENERAL {"chain":"base"}: confirmed_rpc; TOKEN_TOTAL_SUPPLY_VERIFY_GENERAL {"token":"USDC on Ethereum (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)"}: no_trusted_answer; ONCHAIN_METRIC_VERIFY_GENERAL {"address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","block":26543942,"chain":"ethereum","metric":"balance"}: no_trusted_answer.
