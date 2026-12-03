# Parallax run 2026-12-03T14-30-07-824Z

2026-12-03T14:30:07.824Z to 2026-12-03T14:31:06.873Z. Vantage: local machine.

## ethereum

Best head 26550219, common height 26550215, majority hash 0x2ba63dd4…987489.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550219 (0) | 8 | yes | yes | yes | 600 | 6/6 | 98 | - |
| blastapi | yes | 26550219 (0) | 8 | yes | yes | yes | 632 | 6/6 | 98 | - |
| drpc | yes | 26550219 (0) | 8 | yes | yes | - | 209 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550219 (0) | 8 | yes | - | yes | 1375 | 5/6 | 87 | unsupported |
| 1rpc | **no** | - | - | - | - | - | - | 1/6 | 0 | rate_limited |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":571}

Capability limits (not counted as wrong answers): 1rpc rate_limited on head; drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65589296, common height 65589236, majority hash 0x8e6b855d…d6a894.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| tenderly | yes | 65589295 (1) | -2 | yes | yes | 497 | 5/5 | 98 | - |
| base.org | yes | 65589296 (0) | -2 | yes | yes | 671 | 5/5 | 97 | - |
| publicnode | yes | 65589296 (0) | -2 | yes | yes | 691 | 5/5 | 97 | - |
| drpc | yes | 65589281 (15) | 1 | yes | yes | 337 | 5/5 | 95 | - |
| meowrpc | yes | 65589296 (0) | -2 | yes | - | 778 | 3/5 | 85 | unsupported, rate_limited |
| 1rpc | **no** | - | - | - | - | - | 3/5 | 0 | timeout |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10009}

Capability limits (not counted as wrong answers): meowrpc unsupported on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477005224, common height 477005100, majority hash GzsQ1ocEnF…RV9cG3.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477005220 (4) | 0 | yes | yes | yes | 1150 | 4/4 | 93 | - |
| pocket | yes | 477005224 (0) | -1 | yes | yes | yes | 1890 | 4/4 | 88 | - |
| tatum | yes | 477005221 (3) | 0 | yes | - | yes | 1149 | 3/4 | 87 | unsupported |
| publicnode | yes | 477005220 (4) | 0 | yes | yes | - | 1451 | 3/4 | 85 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
