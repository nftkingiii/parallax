# Parallax run 2026-12-03T15-06-07-962Z

2026-12-03T15:06:07.962Z to 2026-12-03T15:06:41.868Z. Vantage: local machine.

## ethereum

Best head 26550398, common height 26550394, majority hash 0xe7ffdb18…e657f2.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| blastapi | yes | 26550398 (0) | 8 | yes | yes | yes | 660 | 6/6 | 97 | - |
| publicnode | yes | 26550398 (0) | 8 | yes | yes | yes | 811 | 6/6 | 96 | - |
| drpc | yes | 26550398 (0) | 8 | yes | yes | - | 459 | 5/6 | 93 | rate_limited |
| flashbots | yes | 26550398 (0) | 8 | yes | - | yes | 1188 | 5/6 | 88 | unsupported |
| 1rpc | yes | 26550396 (2) | 32 | yes | yes | - | 825 | 5/6 | 82 | html |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc html (depositContractBalance): {"status":301,"detail":"<html> <head><title>301 Moved Permanently</title></head> <body> <center><h1>301 Moved Permanently</h1></center> <hr><center>nginx/1.24.0 (Ubuntu)</center> </bod","latencyMs":6321}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":675}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65600114, common height 65600004, majority hash 0x3816e15f…7282fd.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65600063 (51) | -2 | yes | yes | 197 | 5/5 | 85 | stale_head |
| base.org | yes | 65600067 (47) | -3 | yes | yes | 647 | 5/5 | 83 | - |
| publicnode | yes | 65600064 (50) | -2 | yes | yes | 538 | 5/5 | 83 | - |
| tenderly | yes | 65600064 (50) | -2 | yes | yes | 524 | 5/5 | 83 | - |
| 1rpc | yes | 65600114 (0) | -12 | yes | yes | 7212 | 4/5 | 78 | http |
| meowrpc | yes | 65600067 (47) | -3 | yes | - | 681 | 3/5 | 72 | unsupported, rate_limited |

Discrepancies:

- **warn** drpc stale_head (head): {"head":65600063,"bestHead":65600114,"lag":51,"staleAfter":50}
- **warn** 1rpc http (eth_chainId): {"status":502,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-502/\",\"title\":\"Error 502: Bad gateway\",\"status\"","latencyMs":4267}

Capability limits (not counted as wrong answers): meowrpc unsupported on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477015169, common height 477015049, majority hash AiSiiBCiD2…C8mpCr.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477015169 (0) | 1 | yes | yes | yes | 825 | 4/4 | 96 | - |
| pocket | yes | 477015169 (0) | 1 | yes | yes | - | 873 | 4/4 | 92 | - |
| publicnode | yes | 477015166 (3) | 1 | yes | yes | - | 574 | 3/4 | 91 | unsupported |
| tatum | yes | 477015169 (0) | 1 | yes | - | yes | 955 | 3/4 | 89 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
