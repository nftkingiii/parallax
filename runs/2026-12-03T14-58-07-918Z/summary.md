# Parallax run 2026-12-03T14-58-07-918Z

2026-12-03T14:58:07.918Z to 2026-12-03T14:59:01.236Z. Vantage: local machine.

## ethereum

Best head 26550358, common height 26550354, majority hash 0x9b43a10d…4468ba.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550358 (0) | 8 | yes | yes | yes | 623 | 6/6 | 98 | - |
| drpc | yes | 26550358 (0) | 8 | yes | yes | - | 229 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550358 (0) | 8 | yes | - | yes | 1380 | 5/6 | 87 | unsupported |
| 1rpc | **no** | - | - | - | - | - | - | 3/6 | 0 | http |
| blastapi | **no** | - | - | - | - | - | - | 5/6 | 0 | rate_limited |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 1/6 | 0 | rpc_error |

Discrepancies:

- **warn** 1rpc http (head): {"status":502,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-502/\",\"title\":\"Error 502: Bad gateway\",\"status\"","latencyMs":3633}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":631}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":600}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; blastapi rate_limited on head.

## base

Best head 65597692, common height 65597632, majority hash 0xef7d93ea…aed13e.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65597690 (2) | -2 | yes | yes | 219 | 5/5 | 99 | - |
| publicnode | yes | 65597692 (0) | -3 | yes | yes | 574 | 5/5 | 98 | - |
| tenderly | yes | 65597692 (0) | -3 | yes | yes | 504 | 5/5 | 98 | - |
| base.org | yes | 65597692 (0) | -3 | yes | yes | 673 | 5/5 | 97 | - |
| meowrpc | yes | 65597692 (0) | -3 | yes | - | 664 | 3/5 | 86 | rate_limited |
| 1rpc | **no** | - | - | - | - | - | 4/5 | 0 | timeout |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10025}

Capability limits (not counted as wrong answers): meowrpc rate_limited on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477013014, common height 477012894, majority hash 2pUA4NZxut…RzoGo3.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477013014 (0) | 1 | yes | yes | yes | 1146 | 4/4 | 94 | - |
| pocket | yes | 477013014 (0) | 1 | yes | yes | - | 1199 | 4/4 | 90 | - |
| publicnode | yes | 477013013 (1) | 1 | yes | yes | - | 934 | 3/4 | 89 | unsupported |
| tatum | yes | 477013014 (0) | 1 | yes | - | yes | 1145 | 3/4 | 87 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
