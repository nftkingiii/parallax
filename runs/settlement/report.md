# Cross-chain settlement

Run 2026-12-05T18:32:14.481Z. Quotes from Across and LI.FI public APIs; every audited transfer was read back from public RPCs on both chains.

## What a USDC transfer costs

| Route | Size | Across fee | Across est. fill | LI.FI best route | LI.FI cost (sent minus received) | of which LI.FI's own fee | LI.FI gas | LI.FI est. time |
|---|---|---|---|---|---|---|---|---|
| ethereum → base | $100 | $0.0124 | 1 s | AcrossV4 | $0.2624 | $0.2493 | $0.3226 | 1 s |
| ethereum → base | $10,000 | $1.0024 | 4 s | Polymer (Standard) | $25.0000 | $24.9268 | $0.3933 | 1080 s |
| ethereum → base | $250,000 | $25.0024 | 900 s | Polymer (Standard) | $625.0000 | $623.1707 | $0.3933 | 1080 s |
| ethereum → arbitrum | $100 | $0.0148 | 1 s | AcrossV4 | $0.2647 | $0.2493 | $0.3226 | 1 s |
| ethereum → arbitrum | $10,000 | $1.0049 | 4 s | Polymer (Standard) | $25.0000 | $24.9268 | $0.3933 | 1080 s |
| ethereum → arbitrum | $250,000 | above available liquidity | - s | Polymer (Standard) | $625.0000 | $623.1707 | $0.3920 | 1080 s |
| base → arbitrum | $100 | $0.0148 | 1 s | Polymer (Standard) | $0.2500 | $0.2498 | $0.0021 | 1080 s |
| base → arbitrum | $10,000 | $1.0049 | 1 s | Polymer (Standard) | $25.0000 | $24.9796 | $0.0021 | 1080 s |
| base → arbitrum | $250,000 | above available liquidity | - s | Polymer (Standard) | $625.0000 | $624.4910 | $0.0021 | 1080 s |

## Did recent transfers settle? (checked on chain)

36 Across deposits between Ethereum, Base, Arbitrum and Optimism, picked by the status Across reports. Verdicts: settled and verified 19, fill found but promised amount not seen at the recipient 1, fill reverted 0, fill transaction missing 0, refund verified 7, refund amount not found 1, expired with refund still pending 8, unreadable 0.
Fill time for filled transfers: median 3 s, p90 17 s, slowest 30 s.

| Deposit | Reported | Route | Verdict | Detail |
|---|---|---|---|---|
| 25834784 | filled | arbitrum → optimism | settled_verified | fill moved 376214809 to the recipient on optimism |
| 25834782 | filled | optimism → arbitrum | settled_verified | fill moved 865096 to the recipient on arbitrum |
| 25834772 | filled | ethereum → arbitrum | settled_verified | fill paid 850146159015093 wei as native ETH (recipient balance change at block 530530641) |
| 25834773 | filled | ethereum → base | settled_verified | fill moved 10000000 to the recipient on base |
| 25834775 | filled | ethereum → base | settled_verified | fill moved 2100000000 to the recipient on base |
| 25834770 | filled | arbitrum → ethereum | settled_verified | fill paid 124678674670453027 wei as native ETH (recipient balance change at block 26565790) |
| 25834767 | filled | arbitrum → base | settled_verified | fill moved 399917569 to the recipient on base |
| 25834756 | filled | optimism → arbitrum | settled_verified | fill moved 858142 to the recipient on arbitrum |
| 25834757 | filled | arbitrum → optimism | settled_verified | fill moved 375649333 to the recipient on optimism |
| 25834754 | filled | optimism → arbitrum | settled_verified | fill moved 100000 to the recipient on arbitrum |
| 1535103 | filled | base → ethereum | fill_amount_not_found | no transfer of 4203018 to 0x096801a60775AD089322E8A8db1F374e12C38d79; deposit carries a message/action, funds may route via a handler contract |
| 25834747 | filled | ethereum → arbitrum | settled_verified | fill moved 422319956 to the recipient on arbitrum |
| 25834745 | filled | arbitrum → optimism | settled_verified | fill moved 375328900 to the recipient on optimism |
| 25834744 | filled | optimism → arbitrum | settled_verified | fill moved 856113 to the recipient on arbitrum |
| 25834740 | filled | ethereum → base | settled_verified | fill moved 130984580 to the recipient on base |
| 25834737 | filled | base → arbitrum | settled_verified | fill moved 10000000 to the recipient on arbitrum |
| 25834736 | filled | arbitrum → base | settled_verified | fill moved 10000000 to the recipient on base |
| 25834735 | filled | ethereum → base | settled_verified | fill moved 319965361 to the recipient on base |
| 25834730 | filled | arbitrum → base | settled_verified | fill moved 3528181 to the recipient on base |
| 25834727 | filled | arbitrum → ethereum | settled_verified | fill moved 99622506 to the recipient on ethereum |
| 25826499 | refunded | optimism → ethereum | refund_verified | refund of 500000000 reached 0x8d886E7073E49DaCF7CDb1AA0B888948d06A86b1 on optimism (fill deadline was 2.0 h after deposit) |
| 25826244 | refunded | base → arbitrum | refund_verified | refund of 605000000000000000 reached 0xF5ee4fCdDE811FF31f6f31A32f299C53402a61DA on base (fill deadline was 1.3 h after deposit) |
| 25824619 | refunded | arbitrum → ethereum | refund_amount_not_found | refund transaction has no transfer of 5631142986 to 0x6Cd1b8cFCD2cA2bCdb46A2D96Bd22b92e16Ba427 (saw 7904909089); refunds can be batched and paid in another token |
| 25824609 | refunded | base → ethereum | refund_verified | refund of 35811111650600026 reached 0x3b444D7eD9609651BE287CF8b75309ed4C959d37 on base (fill deadline was 2.0 h after deposit) |
| 25824365 | refunded | arbitrum → ethereum | refund_verified | refund of 12850322 reached 0x2f904618FB7d1949D16f0bFe92e494B3606BFE60 on arbitrum (fill deadline was 1.9 h after deposit) |
| 25821962 | refunded | optimism → ethereum | refund_verified | refund of 750000000 reached 0x8d886E7073E49DaCF7CDb1AA0B888948d06A86b1 on optimism (fill deadline was 2.0 h after deposit) |
| 25821809 | refunded | arbitrum → ethereum | refund_verified | refund of 331676062521969302 reached 0x6841fB363ed8954d8bA6c85CaceFFEAa947da189 on arbitrum (fill deadline was 0.5 h after deposit) |
| 25821802 | refunded | optimism → ethereum | refund_verified | refund of 500000000 reached 0x8d886E7073E49DaCF7CDb1AA0B888948d06A86b1 on optimism (fill deadline was 2.0 h after deposit) |
| 25830395 | expired | ethereum → arbitrum | expired_refund_pending | no fill; deadline passed 0.9 h ago; Across reports no refund transaction |
| 25830284 | expired | ethereum → arbitrum | expired_refund_pending | no fill; deadline passed 0.9 h ago; Across reports no refund transaction |
| 25390273 | expired | base → arbitrum | expired_refund_pending | no fill; deadline passed 404.9 h ago; Across reports no refund transaction |
| 25390213 | expired | base → ethereum | expired_refund_pending | no fill; deadline passed 404.9 h ago; Across reports no refund transaction |
| 25390153 | expired | base → ethereum | expired_refund_pending | no fill; deadline passed 405.0 h ago; Across reports no refund transaction |
| 25390147 | expired | base → arbitrum | expired_refund_pending | no fill; deadline passed 405.0 h ago; Across reports no refund transaction |
| 25390077 | expired | base → ethereum | expired_refund_pending | no fill; deadline passed 405.1 h ago; Across reports no refund transaction |
| 25390005 | expired | base → arbitrum | expired_refund_pending | no fill; deadline passed 405.1 h ago; Across reports no refund transaction |

## Telegraph check: CROSS_CHAIN_STATE_VERIFY_GENERAL, $0.04 test USDC

| Deposit tx | On chain | Miner (rank) | Check | Telegraph said consistent | Matches |
|---|---|---|---|---|---|
| 0xbd6d62d7c9… | settled | 4338 xchain-lifi-chains (1) | failed: answer is about chains=[{"chainType":"EVM","coin":"ETH","diamondAddress":"0x1231 | - | - |
| 0xbd6d62d7c9… | settled | 4699  (2) | expected a 402 challenge, got 503 | - | - |
| 0xc05d40b510… | settled | 4338 xchain-lifi-chains (1) | failed: answer is about chains=[{"chainType":"EVM","coin":"ETH","diamondAddress":"0x1231 | - | - |
| 0xc05d40b510… | settled | 4699 xchain-beacon-publicnode (2) | failed: answer leaves chains empty | false | **no** |
| 0x9b88cd03c8… | never filled | 4338 xchain-lifi-chains (1) | failed: answer is about chains=[{"chainType":"EVM","coin":"ETH","diamondAddress":"0x1231 | - | - |
| 0x9b88cd03c8… | never filled | 4699  (2) | expected a 402 challenge, got 503 | - | - |

## Limits

- One bridge (Across) audited, by its own status labels; LI.FI is used for route quotes only.
- A sample of recent deposits per status, not every transfer. EVM chains only (Ethereum, Base, Arbitrum, Optimism).
- Quotes are for a placeholder sender address and exclude the sender's own origin-chain gas unless LI.FI lists it.
- Deposits carrying a message or action route funds through a handler contract, and native-ETH fills leave no token transfer log, so a missing direct transfer to the recipient is flagged for review, not called a failure.
- "Refund pending" means Across's API lists no refund transaction. It does not prove no refund happened on chain: refunds are paid in batches, to the depositor or a refund address.
