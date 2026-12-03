# Parallax run 2026-12-03T14-18-07-781Z

2026-12-03T14:18:07.781Z to 2026-12-03T14:18:54.813Z. Vantage: local machine.

## ethereum

Best head 26550159, common height 26550155, majority hash 0x7d8810ed…8dda96.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550159 (0) | 8 | yes | yes | yes | 617 | 6/6 | 98 | - |
| blastapi | yes | 26550159 (0) | 8 | yes | yes | yes | 829 | 6/6 | 96 | - |
| drpc | yes | 26550159 (0) | 8 | yes | yes | - | 237 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550159 (0) | 8 | yes | - | yes | 1572 | 5/6 | 85 | unsupported |
| 1rpc | yes | 26550158 (1) | 20 | yes | yes | - | 7305 | 4/6 | 69 | rate_limited, http |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc http (eth_chainId): {"status":502,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-502/\",\"title\":\"Error 502: Bad gateway\",\"status\"","latencyMs":4162}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":661}

Capability limits (not counted as wrong answers): 1rpc rate_limited on depositContractBalance; drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65585687, common height 65585626, majority hash 0xae1da74d…f83142.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65585683 (4) | -2 | yes | yes | 182 | 5/5 | 99 | - |
| publicnode | yes | 65585687 (0) | -3 | yes | yes | 551 | 5/5 | 98 | - |
| tenderly | yes | 65585686 (1) | -2 | yes | yes | 528 | 5/5 | 98 | - |
| base.org | yes | 65585686 (1) | -2 | yes | yes | 605 | 5/5 | 97 | - |
| meowrpc | yes | 65585687 (0) | -3 | yes | - | 748 | 3/5 | 85 | rate_limited |
| 1rpc | yes | 65585684 (3) | -2 | yes | yes | 7612 | 5/5 | 79 | - |

Capability limits (not counted as wrong answers): meowrpc rate_limited on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477001797, common height 477001676, majority hash CZd4xJenfu…Bx5Tnx.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477001795 (2) | 0 | yes | yes | yes | 1002 | 4/4 | 95 | - |
| pocket | yes | 477001796 (1) | 0 | yes | yes | yes | 1342 | 4/4 | 92 | - |
| tatum | yes | 477001797 (0) | 0 | yes | - | yes | 1255 | 3/4 | 87 | unsupported |
| publicnode | yes | 477001796 (1) | 0 | yes | yes | - | 1328 | 3/4 | 86 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
