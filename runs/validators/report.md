# Validator rewards and incidents

Epochs 493931–493992 (62 epochs, 2026-12-05T18:23:20.909Z to 2026-12-06T00:49:30.279Z). Sample: about 6564 active validators spread evenly across the index range, read from the public beacon API (https://lodestar-mainnet.chainsafe.io). ETH at $1398.6 (CoinGecko simple/price at 2026-12-06T03:41:27.839Z).

## Sample totals

- Attestation duties observed: 406972. Missed target votes: 1772 (0.44%), missed source: 1387, missed or late head: 3581 (0.88%).
- Attestation rewards: ideal 4.868576 ETH, actual 4.835521 ETH, lost 0.033055 ETH ($46.23) (0.68% of the ideal).
- Validators that lost anything: 1623 of about 6564. Offline for every epoch watched (target missed each time): 20.
- Consensus-layer attestation APR of the sample, annualised from this window: 2.08%. Lido's reported 7-day SMA: 3.08%. They are not the same quantity: Lido's includes execution-layer rewards and proposals and is net of its 10% fee, so they cannot be reconciled one for one.

## Largest losses in the sample

| Validator | Effective balance | Epochs with a loss | Missed target | Missed head | Lost | Annualised at this rate |
|---|---|---|---|---|---|---|
| 1586412 | 2032 ETH | 11/62 | 0 | 11 | 0.001463 ETH ($2.05) | 1.938998 ETH ($2711.88) |
| 804942 | 2043 ETH | 8/62 | 0 | 8 | 0.001072 ETH ($1.50) | 1.421094 ETH ($1987.54) |
| 44657 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 143837 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 267527 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 362147 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 485172 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 486882 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 492297 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 595847 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 610382 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 851872 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 914097 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 991712 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |
| 1032752 | 32 ETH | 62/62 | 62 | 62 | 0.000881 ETH ($1.23) | 1.168213 ETH ($1633.86) |

## Missed block proposals (network-wide, every slot in the watched epochs)

4 of 1984 proposer slots had no block (0.20%). Median consensus-layer reward of a proposed block in the window (306 blocks sampled at the head): 0.052535 ETH ($73.48); that is the estimated loss per missed proposal, before execution-layer tips and MEV, which are not counted.

| Slot | Proposer | Estimated consensus-layer loss |
|---|---|---|
| 15805990 | unknown (duties not cached) | 0.052535 ETH ($73.48) |
| 15806983 | unknown (duties not cached) | 0.052535 ETH ($73.48) |
| 15807073 | unknown (duties not cached) | 0.052535 ETH ($73.48) |
| 15807520 | unknown (duties not cached) | 0.052535 ETH ($73.48) |

## Telegraph check: VALIDATOR_PERFORMANCE_VERIFY_GENERAL (effective balance), $0.05 test USDC

| Validator | Why asked | Beacon state | Miner (rank) | Answer | Check | Matches |
|---|---|---|---|---|---|---|
| 1586412 | among the sample's largest reward losses | 2032 ETH | 6220 verireceipt (1) | 2032 ETH | passed | yes |
| 804942 | among the sample's largest reward losses | 2043 ETH | 6220 verireceipt (1) | 2043 ETH | passed | yes |
| 44657 | among the sample's largest reward losses | 32 ETH | 6220 verireceipt (1) | 32 ETH | passed | yes |
| 1000 | control: effective balance 0 ETH, not the default 32 | 0 ETH | 6220 verireceipt (1) | 0 ETH | passed | yes |
| 0 | control: effective balance 34 ETH, not the default 32 | 34 ETH | 6220 verireceipt (1) | 34 ETH | passed | yes |

## Limits

- A sample, not every validator: rewards for all ~1M validators per epoch are too large for a public node. Missed proposals are network-wide.
- Public nodes keep reward data for the last epoch or two only, so this is recorded live; the window is only as long as the watcher ran.
- No operator labels: public operator attribution needs a keyed API (beaconcha.in now requires one). Losses are per validator index.
- Lost value is consensus-layer only. A missed proposal also loses execution tips and MEV, which are larger and not estimated here.
