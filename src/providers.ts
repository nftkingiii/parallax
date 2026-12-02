// The public, keyless endpoints Parallax watches, and what it reads from each chain. This is our own selection:
// endpoints that answered an unauthenticated request on 2026-12-02, plus two widely used defaults
// (eth.llamarpc.com, cloudflare-eth.com) kept on purpose because institutional code still points at them.
export type ChainId = "ethereum" | "base" | "solana";

export interface Provider {
  id: string;
  url: string;
}

export interface ChainConfig {
  chain: ChainId;
  kind: "evm" | "solana";
  /** EVM chain id the endpoint must report. */
  chainIdHex?: string;
  /** A head this many blocks/slots behind the best is stale. */
  staleAfter: number;
  /** The common height is this far behind the median head, so every healthy provider should have it. */
  commonLag: number;
  /** Head timestamps older than this (seconds) are not fresh. */
  maxAgeSec: number;
  providers: Provider[];
}

export const USDC_ETHEREUM = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
export const USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
/** Ethereum beacon deposit contract: a large, slowly changing balance, read at the common height. */
export const DEPOSIT_CONTRACT = "0x00000000219ab540356cBB839Cbe05303d7705Fa";
export const USDC_SOLANA_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
/** SPL Token program account: its lamport balance does not move, so every provider must agree on it. */
export const SOLANA_TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";

export const CHAINS: ChainConfig[] = [
  {
    chain: "ethereum",
    kind: "evm",
    chainIdHex: "0x1",
    staleAfter: 3,
    commonLag: 4,
    maxAgeSec: 60,
    providers: [
      { id: "publicnode", url: "https://ethereum-rpc.publicnode.com" },
      { id: "1rpc", url: "https://1rpc.io/eth" },
      { id: "drpc", url: "https://eth.drpc.org" },
      { id: "flashbots", url: "https://rpc.flashbots.net" },
      { id: "blastapi", url: "https://eth-mainnet.public.blastapi.io" },
      { id: "llamarpc", url: "https://eth.llamarpc.com" },
      { id: "cloudflare", url: "https://cloudflare-eth.com" },
    ],
  },
  {
    chain: "base",
    kind: "evm",
    chainIdHex: "0x2105",
    // Base now makes about 5 blocks a second (65,213,566 -> 65,218,746 in 1,046 s in our own runs), so 50 blocks is ~10 s.
    staleAfter: 50,
    commonLag: 60,
    maxAgeSec: 30,
    providers: [
      { id: "base.org", url: "https://mainnet.base.org" },
      { id: "publicnode", url: "https://base-rpc.publicnode.com" },
      { id: "drpc", url: "https://base.drpc.org" },
      { id: "1rpc", url: "https://1rpc.io/base" },
      { id: "meowrpc", url: "https://base.meowrpc.com" },
      { id: "tenderly", url: "https://base.gateway.tenderly.co" },
    ],
  },
  {
    chain: "solana",
    kind: "solana",
    staleAfter: 150,
    commonLag: 120,
    maxAgeSec: 90,
    providers: [
      { id: "mainnet-beta", url: "https://api.mainnet-beta.solana.com" },
      { id: "publicnode", url: "https://solana-rpc.publicnode.com" },
      { id: "pocket", url: "https://solana.api.pocket.network" },
      { id: "tatum", url: "https://solana-mainnet.gateway.tatum.io" },
    ],
  },
];
