import { sepolia } from "wagmi/chains";

// The chain the BlockBin contract is deployed on.
export const CHAIN = sepolia;

// WalletConnect Cloud project ID. Override with VITE_WALLETCONNECT_PROJECT_ID in .env.
export const WALLETCONNECT_PROJECT_ID =
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "22ea5156ffe0626d75227fbc4c5b1731";

// RPC endpoints tried in order. A custom VITE_SEPOLIA_RPC_URL (Alchemy, Infura, ...) goes first.
// viem's built-in Sepolia default (dRPC) no longer serves Sepolia on its free plan, so it isn't used.
export const RPC_URLS = [
  import.meta.env.VITE_SEPOLIA_RPC_URL,
  "https://ethereum-sepolia-rpc.publicnode.com",
  "https://1rpc.io/sepolia",
].filter(Boolean);

// Public gateway: serves any public CID. Also used for availability checks (it sends CORS headers).
export const PUBLIC_GATEWAY = "https://dweb.link/ipfs";
export const AVAILABILITY_GATEWAY = PUBLIC_GATEWAY;
export const EXPLORER_URL = CHAIN.blockExplorers.default.url;

// "View" link for a CID. `gateway` is the user's own Pinata gateway domain, if they set one
// (faster, but it only serves files pinned to their Pinata account).
export const ipfsUrl = (cid, gateway) => (gateway ? `https://${gateway}/ipfs/${cid}` : `${PUBLIC_GATEWAY}/${cid}`);
export const txUrl = (hash) => `${EXPLORER_URL}/tx/${hash}`;
