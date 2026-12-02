# Parallax run 2026-12-02T17-57-34-813Z

2026-12-02T17:57:34.813Z to 2026-12-02T17:57:58.508Z. Vantage: local machine.

## ethereum

Best head 26544074, common height 26544069, majority hash 0x83bb1963…d91381.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26544073 (1) | 11 | yes | yes | yes | 548 | 6/6 | 94 | - |
| blastapi | yes | 26544073 (1) | 11 | yes | yes | yes | 770 | 6/6 | 92 | - |
| flashbots | yes | 26544074 (0) | -1 | yes | - | yes | 1463 | 5/6 | 86 | unsupported |
| 1rpc | yes | 26544073 (1) | 11 | yes | - | - | 976 | 3/6 | 78 | rpc_error, html |
| drpc | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 1/6 | 0 | rpc_error |

Discrepancies:

- **warn** 1rpc rpc_error (usdcTotalSupply): {"status":410,"detail":"This endpoint has been discontinued.","latencyMs":1585}
- **warn** 1rpc html (depositContractBalance): {"status":301,"detail":"<html> <head><title>301 Moved Permanently</title></head> <body> <center><h1>301 Moved Permanently</h1></center> <hr><center>nginx/1.24.0 (Ubuntu)</center> </bod","latencyMs":567}
- **warn** 1rpc rpc_error (gas price): {"status":410,"detail":"This endpoint has been discontinued.","latencyMs":1855}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":613}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":584}

Capability limits (not counted as wrong answers): drpc rate_limited on head; flashbots unsupported on usdcTotalSupply.

## base

Best head 65219438, common height 65219375, majority hash 0xc2224990…a0795b.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65219433 (5) | -2 | yes | yes | 227 | 5/5 | 99 | - |
| tenderly | yes | 65219434 (4) | -2 | yes | yes | 476 | 5/5 | 98 | - |
| base.org | yes | 65219436 (2) | -2 | yes | yes | 624 | 5/5 | 97 | - |
| publicnode | yes | 65219435 (3) | -2 | yes | yes | 580 | 5/5 | 97 | - |
| meowrpc | yes | 65219435 (3) | -2 | yes | - | 695 | 3/5 | 85 | unsupported, rate_limited |
| 1rpc | yes | 65219438 (0) | -3 | - | yes | 1474 | 4/5 | 77 | rpc_error |

Discrepancies:

- **warn** 1rpc rpc_error (block at common height): {"status":410,"detail":"This endpoint has been discontinued.","latencyMs":563}

Capability limits (not counted as wrong answers): meowrpc unsupported on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 476660693, common height 476660571, majority hash 9tubmHoQU9…3cptKW.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| pocket | yes | 476660691 (2) | 1 | yes | yes | - | 876 | 4/4 | 92 | - |
| publicnode | yes | 476660690 (3) | 1 | yes | yes | - | 633 | 3/4 | 91 | unsupported |
| mainnet-beta | yes | 476660693 (0) | 1 | yes | yes | - | 1286 | 4/4 | 89 | - |
| tatum | **no** | - | - | - | - | - | - | 2/4 | 0 | timeout |

Discrepancies:

- **warn** tatum timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10011}

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply.

## Telegraph checks

Not bought this run: run without --buy.
