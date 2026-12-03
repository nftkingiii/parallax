# Parallax run 2026-12-03T14-54-07-910Z

2026-12-03T14:54:07.910Z to 2026-12-03T14:55:22.191Z. Vantage: local machine.

## ethereum

Best head 26550338, common height 26550334, majority hash 0x4b2b35eb…34ee7c.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550338 (0) | 8 | yes | yes | yes | 684 | 6/6 | 97 | - |
| blastapi | yes | 26550338 (0) | 8 | yes | yes | yes | 718 | 6/6 | 97 | - |
| drpc | yes | 26550338 (0) | 8 | yes | yes | - | 218 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550338 (0) | 8 | yes | - | yes | 1051 | 5/6 | 89 | unsupported |
| 1rpc | **no** | - | - | - | - | - | - | 5/6 | 0 | http |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc http (head): {"status":502,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-502/\",\"title\":\"Error 502: Bad gateway\",\"status\"","latencyMs":4150}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":598}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65596564, common height 65596501, majority hash 0xa297661b…346255.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65596558 (6) | -2 | yes | yes | 196 | 5/5 | 98 | - |
| tenderly | yes | 65596564 (0) | -3 | yes | yes | 505 | 5/5 | 98 | - |
| base.org | yes | 65596560 (4) | -2 | yes | yes | 585 | 5/5 | 97 | - |
| publicnode | yes | 65596562 (2) | -3 | yes | yes | 579 | 5/5 | 97 | - |
| meowrpc | yes | 65596561 (3) | -2 | yes | - | 773 | 3/5 | 84 | rate_limited |
| 1rpc | **no** | - | - | - | - | - | 3/5 | 0 | timeout |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10009}

Capability limits (not counted as wrong answers): meowrpc rate_limited on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477011993, common height 477011870, majority hash 6WVXxzpEPX…n59YM3.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477011990 (3) | 0 | yes | yes | yes | 726 | 4/4 | 97 | - |
| publicnode | yes | 477011988 (5) | 1 | yes | yes | - | 721 | 3/4 | 90 | unsupported |
| tatum | yes | 477011991 (2) | 0 | yes | - | yes | 940 | 3/4 | 89 | unsupported |
| pocket | yes | 477011993 (0) | 0 | yes | yes | - | 1421 | 4/4 | 88 | - |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
