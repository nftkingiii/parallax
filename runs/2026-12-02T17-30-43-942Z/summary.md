# Parallax run 2026-12-02T17-30-43-942Z

2026-12-02T17:30:43.942Z to 2026-12-02T17:31:10.474Z. Vantage: local machine.

## ethereum

Best head 26543939, common height 26543935, majority hash 0x06806484…0844c4.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26543939 (0) | 8 | yes | yes | yes | 662 | 6/6 | 97 | - |
| blastapi | yes | 26543939 (0) | 8 | yes | yes | yes | 653 | 6/6 | 97 | - |
| drpc | yes | 26543939 (0) | 8 | yes | yes | **no** | 230 | 5/6 | 91 | rate_limited |
| flashbots | yes | 26543939 (0) | 8 | yes | **no** | yes | 968 | 5/6 | 86 | unsupported |
| 1rpc | yes | 26543939 (0) | 8 | yes | yes | yes | 2191 | 4/6 | 83 | rpc_error, network |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rpc_error |

Discrepancies:

- **warn** 1rpc rpc_error (gas price): {"status":410,"detail":"This endpoint has been discontinued.","latencyMs":2185}
- **warn** 1rpc network (eth_chainId): {"detail":"ENOTFOUND","latencyMs":392}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":677}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":640}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply.

## base

Best head 65211399, common height 65211378, majority hash 0xc3e4e4b9…fb28a5.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| tenderly | yes | 65211399 (0) | -2 | yes | yes | 458 | 5/5 | 99 | - |
| drpc | yes | 65211397 (2) | -2 | yes | yes | 210 | 5/5 | 98 | - |
| base.org | yes | 65211399 (0) | -2 | yes | yes | 653 | 5/5 | 97 | - |
| publicnode | yes | 65211398 (1) | -2 | yes | yes | 540 | 5/5 | 97 | - |
| 1rpc | yes | 65211395 (4) | -1 | yes | yes | 1868 | 5/5 | 85 | - |
| meowrpc | **no** | - | - | - | - | - | 2/5 | 0 | rate_limited |

Capability limits (not counted as wrong answers): meowrpc rate_limited on head.

## solana

Best head 476653251, common height 476653100, majority hash GSjhj5teH8…zLTgsE.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| pocket | yes | 476653220 (31) | 1 | yes | yes | - | 1226 | 4/4 | 86 | - |
| tatum | yes | 476653251 (0) | -6 | yes | **no** | yes | 7787 | 3/4 | 70 | unsupported |
| mainnet-beta | **no** | - | - | - | - | - | - | 3/4 | 0 | network |
| publicnode | **no** | - | - | - | - | - | - | 2/4 | 0 | network |

Discrepancies:

- **warn** mainnet-beta network (head): {"detail":"ENOTFOUND","latencyMs":319}
- **warn** publicnode network (head): {"detail":"ENOTFOUND","latencyMs":322}

Capability limits (not counted as wrong answers): tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
