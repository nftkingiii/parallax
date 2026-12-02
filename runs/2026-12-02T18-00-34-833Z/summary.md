# Parallax run 2026-12-02T18-00-34-833Z

2026-12-02T18:00:34.833Z to 2026-12-02T18:00:57.771Z. Vantage: local machine.

## ethereum

Best head 26544089, common height 26544084, majority hash 0x81463ecf…64043e.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| blastapi | yes | 26544088 (1) | 11 | yes | yes | yes | 665 | 6/6 | 93 | - |
| publicnode | yes | 26544088 (1) | 11 | yes | yes | yes | 779 | 6/6 | 92 | - |
| drpc | yes | 26544088 (1) | 11 | yes | yes | - | 244 | 5/6 | 90 | rate_limited |
| flashbots | yes | 26544089 (0) | -1 | yes | - | yes | 1422 | 5/6 | 86 | unsupported |
| 1rpc | yes | 26544088 (1) | 11 | yes | yes | yes | 2877 | 6/6 | 77 | - |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 1/6 | 0 | rpc_error |

Discrepancies:

- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":608}
- **warn** cloudflare rpc_error (head): {"status":200,"detail":"-32603 Internal error","latencyMs":683}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply.

## base

Best head 65220356, common height 65220289, majority hash 0x25344236…8531ff.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65220345 (11) | -2 | yes | yes | 254 | 5/5 | 97 | - |
| base.org | yes | 65220351 (5) | -3 | yes | yes | 687 | 5/5 | 96 | - |
| 1rpc | yes | 65220353 (3) | -4 | yes | yes | 725 | 5/5 | 96 | - |
| publicnode | yes | 65220346 (10) | -2 | yes | yes | 638 | 5/5 | 95 | - |
| tenderly | yes | 65220356 (0) | -4 | yes | yes | 2043 | 4/5 | 85 | network |
| meowrpc | yes | 65220349 (7) | -3 | yes | - | 691 | 3/5 | 84 | rate_limited |

Discrepancies:

- **warn** tenderly network (eth_chainId): {"detail":"ENOTFOUND (also on first try: ENOTFOUND)","latencyMs":407}

Capability limits (not counted as wrong answers): meowrpc rate_limited on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 476661583, common height 476661454, majority hash BwiFNSuXyJ…yABgt5.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 476661576 (7) | 0 | yes | yes | yes | 1247 | 4/4 | 92 | - |
| publicnode | yes | 476661571 (12) | 1 | yes | yes | - | 662 | 3/4 | 90 | unsupported |
| pocket | yes | 476661574 (9) | 0 | yes | yes | - | 971 | 4/4 | 90 | - |
| tatum | yes | 476661583 (0) | -1 | yes | - | yes | 2051 | 3/4 | 81 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
