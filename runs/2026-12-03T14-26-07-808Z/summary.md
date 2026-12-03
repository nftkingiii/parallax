# Parallax run 2026-12-03T14-26-07-808Z

2026-12-03T14:26:07.808Z to 2026-12-03T14:27:40.482Z. Vantage: local machine.

## ethereum

Best head 26550199, common height 26550195, majority hash 0xc345d237…f66423.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | depositContractBalance agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| publicnode | yes | 26550199 (0) | 8 | yes | yes | yes | 619 | 6/6 | 98 | - |
| blastapi | yes | 26550199 (0) | 8 | yes | yes | yes | 626 | 6/6 | 98 | - |
| drpc | yes | 26550199 (0) | 8 | yes | yes | - | 280 | 5/6 | 95 | rate_limited |
| flashbots | yes | 26550199 (0) | 8 | yes | - | yes | 1000 | 5/6 | 89 | unsupported |
| 1rpc | **no** | - | - | - | - | - | - | 2/6 | 0 | timeout |
| llamarpc | **no** | - | - | - | - | - | - | 0/6 | 0 | http |
| cloudflare | **no** | - | - | - | - | - | - | 0/6 | 0 | rate_limited |

Discrepancies:

- **warn** 1rpc timeout (head): {"detail":"no reply in 10000 ms","latencyMs":10012}
- **warn** llamarpc http (head): {"status":525,"detail":"{\"type\":\"https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-525/\",\"title\":\"Error 525: SSL handshake failed\"","latencyMs":616}

Capability limits (not counted as wrong answers): drpc rate_limited on depositContractBalance; flashbots unsupported on usdcTotalSupply; cloudflare rate_limited on head.

## base

Best head 65588330, common height 65588210, majority hash 0x1370b8bb…157377.

| Provider | Up | Head (lag) | Age s | Hash agrees | usdcTotalSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|
| drpc | yes | 65588267 (63) | -6 | yes | yes | 205 | 5/5 | 81 | stale_head |
| publicnode | yes | 65588270 (60) | -6 | yes | yes | 574 | 5/5 | 80 | stale_head |
| tenderly | yes | 65588270 (60) | -6 | yes | yes | 527 | 5/5 | 80 | stale_head |
| base.org | yes | 65588269 (61) | -6 | yes | yes | 632 | 5/5 | 79 | stale_head |
| 1rpc | yes | 65588330 (0) | -18 | yes | yes | 7381 | 4/5 | 78 | timeout |
| meowrpc | yes | 65588270 (60) | -6 | yes | - | 730 | 3/5 | 67 | stale_head, rate_limited |

Discrepancies:

- **warn** base.org stale_head (head): {"head":65588269,"bestHead":65588330,"lag":61,"staleAfter":50}
- **warn** publicnode stale_head (head): {"head":65588270,"bestHead":65588330,"lag":60,"staleAfter":50}
- **warn** drpc stale_head (head): {"head":65588267,"bestHead":65588330,"lag":63,"staleAfter":50}
- **warn** 1rpc timeout (eth_chainId): {"detail":"no reply in 10000 ms","latencyMs":10008}
- **warn** meowrpc stale_head (head): {"head":65588270,"bestHead":65588330,"lag":60,"staleAfter":50}
- **warn** tenderly stale_head (head): {"head":65588270,"bestHead":65588330,"lag":60,"staleAfter":50}

Capability limits (not counted as wrong answers): meowrpc rate_limited on usdcTotalSupply; meowrpc rate_limited on gas price.

## solana

Best head 477004265, common height 477004141, majority hash 5KNEskZ3S5…bvNuau.

| Provider | Up | Head (lag) | Age s | Hash agrees | tokenProgramLamports agrees | usdcSupply agrees | Head ms | Calls ok | Score | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| mainnet-beta | yes | 477004263 (2) | 0 | yes | yes | yes | 1039 | 4/4 | 94 | - |
| pocket | yes | 477004261 (4) | 0 | yes | yes | - | 956 | 4/4 | 91 | - |
| publicnode | yes | 477004261 (4) | 0 | yes | yes | - | 722 | 3/4 | 90 | unsupported |
| tatum | yes | 477004265 (0) | 0 | yes | - | yes | 1637 | 3/4 | 84 | unsupported |

Capability limits (not counted as wrong answers): publicnode unsupported on usdcSupply; tatum unsupported on tokenProgramLamports.

## Telegraph checks

Not bought this run: run without --buy.
