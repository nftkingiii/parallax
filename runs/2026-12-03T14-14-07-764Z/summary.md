# Parallax run 2026-12-03T14-14-07-764Z

2026-12-03T14:14:07.764Z to 2026-12-03T14:14:50.493Z. Vantage: local machine.

## ethereum

Best head 26550139, common height 26550135, majority hash 0x49e885aa…264866.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550139 (0) | 8 | yes | yes | yes | 593 | 6/6 | 98 | - |
| blastapi | yes | 26550139 (0) | 8 | yes | yes | yes | 719 | 6/6 | 97 | - |
| drpc | yes | 26550139 (0) | 8 | yes | yes | - | 231 | 5/6 | 95 | rate_limited |
| 1rpc | yes | 26550138 (1) | 20 | yes | yes | yes | 842 | 6/6 | 92 | - |
| flashbots | yes | 26550139 (0) | 8 | yes | - | yes | 1407 | 5/6 | 86 | unsupported |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":691}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65584435, common height 65584373, majority hash 0x6ef0bcf1…f35ca9.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65584432 (3) | -2 | yes | yes | 230 | 5/5 | 99 | - |
| base.org | yes | 65584435 (0) | -2 | yes | yes | 684 | 5/5 | 97 | - |
| publicnode | yes | 65584434 (1) | -2 | yes | yes | 697 | 5/5 | 97 | - |
| tenderly | yes | 65584433 (2) | -2 | yes | yes | 628 | 5/5 | 97 | - |
| 1rpc | **no** | - | - | - | - | - | 2/5 | 0 | timeout |
| meowrpc | **no** | - | - | - | - | - | 3/5 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10011}

Capability limits (not counted as wrong answers): meowrpc rate_limited on head.

## solana

Best head 477000658, common height 477000537, majority hash HDjeHc1nTC…hfRKSh.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477000657 (1) | 0 | yes | yes | yes | 622 | 4/4 | 98 | - |
| pocket | yes | 477000658 (0) | 0 | yes | yes | yes | 871 | 4/4 | 96 | - |
| publicnode | yes | 477000656 (2) | 1 | yes | yes | - | 619 | 3/4 | 91 | unsupported |
| tatum | yes | 477000658 (0) | 0 | yes | - | yes | 750 | 3/4 | 90 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
