# Parallax run 2026-12-03T14-46-07-885Z

2026-12-03T14:46:07.885Z to 2026-12-03T14:47:09.916Z. Vantage: local machine.

## ethereum

Best head 26550298, common height 26550294, majority hash 0xadd1e32e…1f48e3.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| blastapi | yes | 26550298 (0) | 8 | yes | yes | yes | 596 | 6/6 | 98 | - |
| publicnode | yes | 26550298 (0) | 8 | yes | yes | yes | 1036 | 6/6 | 95 | - |
| drpc | yes | 26550298 (0) | 8 | yes | yes | - | 245 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550298 (0) | 8 | yes | - | yes | 1001 | 5/6 | 89 | unsupported |
| 1rpc | yes | 26550297 (1) | 32 | - | - | yes | 3297 | 4/6 | 56 | timeout |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 1/6 | 0 | rpc_error |

Discrepancies:

- **warn** 1rpc timeout (block at common height): {"detail":"no reply in 10000 ms","latencyMs":10008}
- **warn** 1rpc timeout (usdcTotalSupply): {"detail":"no reply in 10000 ms","latencyMs":10009}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":564}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":583}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply.

## base

Best head 65594152, common height 65594090, majority hash 0xcafdc5da…b3779b.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65594149 (3) | -2 | yes | yes | 217 | 5/5 | 99 | - |
| publicnode | yes | 65594150 (2) | -2 | yes | yes | 553 | 5/5 | 98 | - |
| tenderly | yes | 65594150 (2) | -2 | yes | yes | 505 | 5/5 | 98 | - |
| base.org | yes | 65594152 (0) | -3 | yes | yes | 638 | 5/5 | 97 | - |
| meowrpc | yes | 65594151 (1) | -2 | yes | - | 762 | 3/5 | 85 | rate_limited |
| 1rpc | yes | 65594151 (1) | -2 | - | - | 689 | 3/5 | 73 | rate_limited, http |

Discrepancies:

- **warn** 1rpc http (usdcTotalSupply): {"status":502,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-502/\",\"title\":\"Error 502: Bad gateway\",\"status\"","latencyMs":3858}

Capability limits (not counted as wrong answers): 1rpc rate_limited on block at common height; meowrpc rate_limited on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477009703, common height 477009579, majority hash 5n3G2hXEQE…A9zBDD.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477009696 (7) | 1 | yes | yes | yes | 574 | 4/4 | 97 | - |
| publicnode | yes | 477009699 (4) | 0 | yes | yes | - | 1147 | 3/4 | 87 | unsupported |
| tatum | yes | 477009701 (2) | 0 | yes | - | yes | 1409 | 3/4 | 85 | unsupported |
| pocket | yes | 477009703 (0) | 0 | yes | yes | yes | 2415 | 4/4 | 84 | - |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
