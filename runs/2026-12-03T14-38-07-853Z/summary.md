# Parallax run 2026-12-03T14-38-07-853Z

2026-12-03T14:38:07.853Z to 2026-12-03T14:38:48.767Z. Vantage: local machine.

## ethereum

Best head 26550259, common height 26550255, majority hash 0xe49da9e2…40a2e0.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550259 (0) | 8 | yes | yes | yes | 718 | 6/6 | 97 | - |
| blastapi | yes | 26550259 (0) | 8 | yes | yes | yes | 757 | 6/6 | 97 | - |
| drpc | yes | 26550259 (0) | 8 | yes | yes | - | 265 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550259 (0) | 8 | yes | - | yes | 1151 | 5/6 | 88 | unsupported |
| 1rpc | yes | 26550258 (1) | 20 | yes | yes | yes | 4505 | 6/6 | 76 | - |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":725}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65591680, common height 65591619, majority hash 0xc623f722…8c19ce.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65591678 (2) | -2 | yes | yes | 201 | 5/5 | 99 | - |
| base.org | yes | 65591680 (0) | -2 | yes | yes | 625 | 5/5 | 98 | - |
| publicnode | yes | 65591680 (0) | -2 | yes | yes | 616 | 5/5 | 98 | - |
| tenderly | yes | 65591679 (1) | -2 | yes | yes | 491 | 5/5 | 98 | - |
| 1rpc | yes | 65591679 (1) | -2 | yes | - | 656 | 4/5 | 88 | rate_limited |
| meowrpc | yes | 65591680 (0) | -2 | yes | - | 691 | 3/5 | 86 | unsupported, rate_limited |

Capability limits (not counted as wrong answers): 1rpc rate_limited on usdcTotalSupply; meowrpc unsupported on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477007379, common height 477007258, majority hash D4cBWvjN6T…8RHcSn.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477007378 (1) | 1 | yes | yes | - | 800 | 4/4 | 92 | - |
| publicnode | yes | 477007378 (1) | 1 | yes | yes | - | 826 | 3/4 | 90 | unsupported |
| pocket | yes | 477007378 (1) | 1 | yes | yes | - | 1078 | 4/4 | 90 | - |
| tatum | yes | 477007379 (0) | 1 | yes | - | - | 906 | 3/4 | 86 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
