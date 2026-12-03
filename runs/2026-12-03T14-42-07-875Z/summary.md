# Parallax run 2026-12-03T14-42-07-875Z

2026-12-03T14:42:07.875Z to 2026-12-03T14:43:01.656Z. Vantage: local machine.

## ethereum

Best head 26550279, common height 26550275, majority hash 0x353882b0…d34856.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550279 (0) | 8 | yes | yes | yes | 652 | 6/6 | 97 | - |
| blastapi | yes | 26550279 (0) | 8 | yes | yes | yes | 657 | 6/6 | 97 | - |
| drpc | yes | 26550279 (0) | 8 | yes | yes | - | 253 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550279 (0) | 8 | yes | - | yes | 1345 | 5/6 | 87 | unsupported |
| 1rpc | yes | 26550279 (0) | 8 | yes | yes | - | 7950 | 5/6 | 75 | rpc_error |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc rpc_error (depositContractBalance): {"status":402,"detail":"-32002 This endpoint is no longer available. Contact sales@gateway.fm for Ethereum RPC access.","latencyMs":383}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":644}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65592944, common height 65592850, majority hash 0x3c49039c…2b9e69.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65592909 (35) | -2 | yes | yes | 310 | 5/5 | 90 | - |
| tenderly | yes | 65592912 (32) | -3 | yes | yes | 560 | 5/5 | 89 | - |
| publicnode | yes | 65592909 (35) | -2 | yes | yes | 783 | 5/5 | 86 | - |
| base.org | yes | 65592910 (34) | -2 | yes | yes | 962 | 5/5 | 85 | - |
| meowrpc | yes | 65592913 (31) | -3 | yes | - | 998 | 4/5 | 76 | rate_limited |
| 1rpc | yes | 65592944 (0) | -9 | yes | - | 9588 | 4/5 | 71 | rate_limited |

Capability limits (not counted as wrong answers): 1rpc rate_limited on usdcTotalSupply; meowrpc rate_limited on usdcTotalSupply.

## solana

Best head 477008562, common height 477008441, majority hash BQwDG91R83…4fMsDF.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477008562 (0) | 0 | yes | yes | yes | 1069 | 4/4 | 94 | - |
| publicnode | yes | 477008558 (4) | 1 | yes | yes | - | 573 | 3/4 | 91 | unsupported |
| pocket | yes | 477008561 (1) | 0 | yes | yes | - | 962 | 4/4 | 91 | - |
| tatum | yes | 477008561 (1) | 0 | yes | - | yes | 716 | 3/4 | 91 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
