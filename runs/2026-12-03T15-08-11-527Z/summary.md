# Parallax run 2026-12-03T15-08-11-527Z

2026-12-03T15:08:11.527Z to 2026-12-03T15:09:09.287Z. Vantage: local machine.

## ethereum

Best head 26550409, common height 26550405, majority hash 0xf3808d17…99623b.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550409 (0) | 0 | yes | yes | yes | 2227 | 6/6 | 86 | - |
| blastapi | yes | 26550409 (0) | 0 | yes | yes | yes | 3644 | 6/6 | 80 | - |
| 1rpc | yes | 26550409 (0) | 0 | yes | yes | yes | 9761 | 5/6 | 78 | html |
| drpc | yes | 26550409 (0) | 0 | yes | yes | - | 3649 | 5/6 | 75 | rate_limited |
| flashbots | yes | 26550409 (0) | 0 | yes | - | yes | 3951 | 5/6 | 75 | unsupported |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc html (gas price): {"status":301,"detail":"<html> <head><title>301 Moved Permanently</title></head> <body> <center><h1>301 Moved Permanently</h1></center> <hr><center>nginx/1.24.0 (Ubuntu)</center> </bod","latencyMs":800}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":3599}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65600765, common height 65600704, majority hash 0x580b542b…997c07.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| base.org | yes | 65600764 (0) | -2 | yes | yes | 909 | 5/5 | 95 | - |
| drpc | yes | 65600763 (1) | -2 | yes | yes | 898 | 5/5 | 95 | - |
| publicnode | yes | 65600764 (0) | -2 | yes | yes | 1144 | 5/5 | 94 | - |
| tenderly | yes | 65600765 (0) | -2 | yes | yes | 1158 | 5/5 | 94 | - |
| 1rpc | yes | 65600761 (3) | -1 | yes | - | 656 | 4/5 | 87 | timeout |
| meowrpc | yes | 65600764 (0) | -2 | yes | - | 1154 | 3/5 | 82 | unsupported, rate_limited |

Discrepancies:

- **warn** 1rpc timeout (usdcTotalSupply): {"detail":"no reply in 10000 ms","latencyMs":10015}

Capability limits (not counted as wrong answers): meowrpc unsupported on usdcTotalSupply; meowrpc rate_limited on eth_chainId.

## solana

Best head 477015854, common height 477015729, majority hash 735yWQpQ7r…oAykEq.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477015849 (0) | 0 | yes | yes | yes | 680 | 4/4 | 97 | - |
| publicnode | yes | 477015849 (0) | 0 | yes | yes | - | 928 | 3/4 | 89 | unsupported |
| pocket | yes | 477015854 (0) | -1 | yes | yes | yes | 1851 | 4/4 | 89 | - |
| tatum | yes | 477015851 (0) | 0 | yes | - | yes | 1503 | 3/4 | 85 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
