import { CHAIN, EXPLORER_URL } from "../config";
import { CONTRACT_ADDRESS } from "../contract";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 text-sm text-white/55">
        <div className="space-y-2">
          <Logo className="text-white" />
          <p>Made by Divij · Files on IPFS via Pinata · Records on Ethereum {CHAIN.name}</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <a
            href={`${EXPLORER_URL}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white/70 hover:text-white transition"
          >
            Smart contract ↗
          </a>
          <a
            href="https://app.pinata.cloud"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white/70 hover:text-white transition"
          >
            Pinata ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
