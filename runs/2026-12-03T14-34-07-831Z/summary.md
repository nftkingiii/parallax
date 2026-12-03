# Parallax run 2026-12-03T14-34-07-831Z

2026-12-03T14:34:07.831Z to 2026-12-03T14:34:50.002Z. Vantage: local machine.

## ethereum

Best head 26550239, common height 26550235, majority hash 0x1faeacae…9cf318.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550239 (0) | 8 | yes | yes | yes | 599 | 6/6 | 98 | - |
| drpc | yes | 26550239 (0) | 8 | yes | yes | - | 195 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550239 (0) | 8 | yes | - | yes | 1417 | 5/6 | 86 | unsupported |
| 1rpc | **no** | - | - | - | - | - | - | 4/6 | 0 | timeout |
| blastapi | **no** | - | - | - | - | - | - | 5/6 | 0 | rate_limited |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 1/6 | 0 | rpc_error |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10015}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":766}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":553}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; blastapi rate_limited on head.

## base

Best head 65590502, common height 65590407, majority hash 0x27e2224b…03ebc3.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| 1rpc | yes | 65590502 (0) | -10 | yes | yes | 969 | 4/5 | 93 | timeout |
| drpc | yes | 65590465 (37) | -2 | yes | yes | 231 | 5/5 | 89 | - |
| publicnode | yes | 65590467 (35) | -3 | yes | yes | 569 | 5/5 | 88 | - |
| tenderly | yes | 65590466 (36) | -2 | yes | yes | 455 | 5/5 | 88 | - |
| base.org | yes | 65590467 (35) | -3 | yes | yes | 654 | 5/5 | 87 | - |
| meowrpc | **no** | - | - | - | - | - | 2/5 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc timeout (gas price): {"detail":"no reply in 10000 ms","latencyMs":10018}

Capability limits (not counted as wrong answers): meowrpc rate_limited on head.

## solana

Best head 477006265, common height 477006144, majority hash 9rJnaWCHKw…8uLnp9.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477006264 (1) | 0 | yes | yes | yes | 933 | 4/4 | 95 | - |
| publicnode | yes | 477006262 (3) | 0 | yes | yes | - | 680 | 3/4 | 91 | unsupported |
| pocket | yes | 477006265 (0) | 0 | yes | yes | - | 1401 | 4/4 | 88 | - |
| tatum | yes | 477006264 (1) | 0 | yes | - | yes | 1038 | 3/4 | 88 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
