# Parallax run 2026-12-03T14-50-07-901Z

2026-12-03T14:50:07.901Z to 2026-12-03T14:50:44.075Z. Vantage: local machine.

## ethereum

Best head 26550318, common height 26550314, majority hash 0xc4516800…cbd30b.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550318 (0) | 8 | yes | yes | yes | 807 | 6/6 | 96 | - |
| blastapi | yes | 26550318 (0) | 8 | yes | yes | yes | 666 | 5/6 | 96 | rate_limited |
| drpc | yes | 26550318 (0) | 8 | yes | yes | - | 206 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550318 (0) | 8 | yes | - | yes | 1090 | 5/6 | 89 | unsupported |
| 1rpc | yes | 26550317 (1) | 20 | yes | yes | yes | 2467 | 6/6 | 80 | - |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":563}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; blastapi rate_limited on gas price; cloudflare rate_limited on head.

## base

Best head 65595214, common height 65595154, majority hash 0x062f4e1f…0e3093.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65595214 (0) | -2 | yes | yes | 244 | 5/5 | 100 | - |
| tenderly | yes | 65595214 (0) | -2 | yes | yes | 486 | 5/5 | 99 | - |
| publicnode | yes | 65595214 (0) | -2 | yes | yes | 605 | 5/5 | 98 | - |
| base.org | yes | 65595214 (0) | -2 | yes | yes | 660 | 5/5 | 97 | - |
| 1rpc | **no** | - | - | - | - | - | 3/5 | 0 | timeout |
| meowrpc | **no** | - | - | - | - | - | 2/5 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10006}

Capability limits (not counted as wrong answers): meowrpc rate_limited on head.

## solana

Best head 477010698, common height 477010578, majority hash ArbS25gXix…y73Teo.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477010698 (0) | 1 | yes | yes | yes | 983 | 4/4 | 95 | - |
| pocket | yes | 477010698 (0) | 1 | yes | yes | - | 1127 | 4/4 | 90 | - |
| publicnode | yes | 477010695 (3) | 1 | yes | yes | - | 865 | 3/4 | 89 | unsupported |
| tatum | yes | 477010698 (0) | 1 | yes | - | yes | 1068 | 3/4 | 88 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
