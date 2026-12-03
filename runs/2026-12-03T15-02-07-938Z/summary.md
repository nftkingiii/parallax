# Parallax run 2026-12-03T15-02-07-938Z

2026-12-03T15:02:07.938Z to 2026-12-03T15:03:09.125Z. Vantage: local machine.

## ethereum

Best head 26550378, common height 26550374, majority hash 0x4966adee…d1f2ea.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550378 (0) | 8 | yes | yes | yes | 680 | 6/6 | 97 | - |
| blastapi | yes | 26550378 (0) | 8 | yes | yes | yes | 731 | 6/6 | 97 | - |
| drpc | yes | 26550378 (0) | 8 | yes | yes | - | 296 | 5/6 | 95 | rate_limited |
| 1rpc | yes | 26550377 (1) | 20 | yes | yes | yes | 854 | 5/6 | 90 | rate_limited |
| flashbots | yes | 26550378 (0) | 8 | yes | - | yes | 1114 | 5/6 | 89 | unsupported |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":659}

Capability limits (not counted as wrong answers): 1rpc rate_limited on gas price; drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65598952, common height 65598889, majority hash 0xf0bd48c3…815e06.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65598948 (4) | -2 | yes | yes | 239 | 5/5 | 99 | - |
| base.org | yes | 65598949 (3) | -2 | yes | yes | 618 | 5/5 | 97 | - |
| publicnode | yes | 65598950 (2) | -2 | yes | yes | 664 | 5/5 | 97 | - |
| tenderly | yes | 65598950 (2) | -2 | yes | yes | 690 | 5/5 | 97 | - |
| 1rpc | yes | 65598946 (6) | -1 | yes | yes | 774 | 5/5 | 95 | - |
| meowrpc | yes | 65598952 (0) | -3 | yes | - | 868 | 3/5 | 84 | rate_limited |

Capability limits (not counted as wrong answers): meowrpc rate_limited on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477014167, common height 477014046, majority hash DY7QRrBPEx…5baY1B.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477014164 (3) | 1 | yes | yes | yes | 764 | 4/4 | 96 | - |
| pocket | yes | 477014166 (1) | 0 | yes | yes | yes | 1507 | 4/4 | 91 | - |
| publicnode | yes | 477014167 (0) | 0 | yes | yes | - | 1349 | 3/4 | 86 | unsupported |
| tatum | yes | 477014167 (0) | 0 | yes | - | yes | 1369 | 3/4 | 86 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
