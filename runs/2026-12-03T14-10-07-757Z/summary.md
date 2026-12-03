# Parallax run 2026-12-03T14-10-07-757Z

2026-12-03T14:10:07.757Z to 2026-12-03T14:11:07.369Z. Vantage: local machine.

## ethereum

Best head 26550119, common height 26550115, majority hash 0x77815cb8…fbb68f.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550119 (0) | 8 | yes | yes | yes | 561 | 6/6 | 98 | - |
| blastapi | yes | 26550119 (0) | 8 | yes | yes | yes | 731 | 6/6 | 97 | - |
| drpc | yes | 26550119 (0) | 8 | yes | yes | - | 266 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550119 (0) | 8 | yes | - | yes | 1008 | 5/6 | 89 | unsupported |
| 1rpc | yes | 26550119 (0) | 8 | - | - | - | 8158 | 3/6 | 55 | timeout, http, rpc_error |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc timeout (block at common height): {"detail":"no reply in 10000 ms","latencyMs":10016}
- **warn** 1rpc http (usdcTotalSupply): {"status":502,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-502/\",\"title\":\"Error 502: Bad gateway\",\"status\"","latencyMs":4154}
- **warn** 1rpc rpc_error (depositContractBalance): {"status":410,"detail":"This endpoint has been discontinued.","latencyMs":4958}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":590}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65583336, common height 65583268, majority hash 0x5b614b9c…18d5f2.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65583327 (9) | -2 | yes | yes | 256 | 5/5 | 97 | - |
| tenderly | yes | 65583328 (8) | -2 | yes | yes | 527 | 5/5 | 96 | - |
| base.org | yes | 65583328 (8) | -2 | yes | yes | 618 | 5/5 | 95 | - |
| publicnode | yes | 65583328 (8) | -2 | yes | yes | 605 | 5/5 | 95 | - |
| meowrpc | yes | 65583336 (0) | -3 | yes | - | 775 | 3/5 | 85 | unsupported, rate_limited |
| 1rpc | **no** | - | - | - | - | - | 3/5 | 0 | timeout |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10028}

Capability limits (not counted as wrong answers): meowrpc unsupported on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 476999627, common height 476999506, majority hash Dr2vCsJqSj…6QDEMr.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 476999626 (1) | 0 | yes | yes | yes | 1088 | 4/4 | 94 | - |
| publicnode | yes | 476999624 (3) | 0 | yes | yes | - | 822 | 3/4 | 90 | unsupported |
| pocket | yes | 476999627 (0) | 0 | yes | yes | - | 1326 | 4/4 | 89 | - |
| tatum | yes | 476999627 (0) | 0 | yes | - | yes | 1295 | 3/4 | 86 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
