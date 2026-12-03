# Parallax run 2026-12-03T14-22-07-797Z

2026-12-03T14:22:07.797Z to 2026-12-03T14:23:04.968Z. Vantage: local machine.

## ethereum

Best head 26550179, common height 26550175, majority hash 0x5a31f5ac…2dea8c.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550179 (0) | 8 | yes | yes | yes | 612 | 6/6 | 98 | - |
| blastapi | yes | 26550179 (0) | 8 | yes | yes | yes | 674 | 6/6 | 97 | - |
| drpc | yes | 26550179 (0) | 8 | yes | yes | - | 235 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550179 (0) | 8 | yes | - | yes | 1127 | 5/6 | 88 | unsupported |
| 1rpc | yes | 26550179 (0) | 8 | yes | - | - | 5602 | 4/6 | 69 | rate_limited, timeout |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc timeout (depositContractBalance): {"detail":"no reply in 10000 ms","latencyMs":10006}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":642}

Capability limits (not counted as wrong answers): 1rpc rate_limited on usdcTotalSupply; drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65586931, common height 65586870, majority hash 0x99f7acbe…ad25c6.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65586926 (5) | -1 | yes | yes | 683 | 5/5 | 96 | - |
| tenderly | yes | 65586930 (1) | -2 | yes | yes | 961 | 5/5 | 95 | - |
| base.org | yes | 65586930 (1) | -2 | yes | yes | 1024 | 5/5 | 94 | - |
| publicnode | yes | 65586930 (1) | -2 | yes | yes | 1013 | 5/5 | 94 | - |
| meowrpc | yes | 65586931 (0) | -2 | yes | - | 1124 | 3/5 | 82 | unsupported, rate_limited |
| 1rpc | **no** | - | - | - | - | - | 3/5 | 0 | timeout |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10008}

Capability limits (not counted as wrong answers): meowrpc unsupported on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477002968, common height 477002847, majority hash H9f1bR8oBj…SbkKcf.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477002966 (2) | 0 | yes | yes | yes | 635 | 4/4 | 97 | - |
| pocket | yes | 477002967 (1) | 0 | yes | yes | yes | 1123 | 4/4 | 94 | - |
| publicnode | yes | 477002967 (1) | 0 | yes | yes | - | 924 | 3/4 | 89 | unsupported |
| tatum | yes | 477002968 (0) | 0 | yes | - | yes | 1080 | 3/4 | 88 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
