import { ConnectButton } from "@rainbow-me/rainbowkit";
import Logo from "./Logo";

const LINKS = [
  { href: "#upload", label: "Upload" },
  { href: "#files", label: "My files" },
  { href: "#how", label: "How it works" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-30 bg-ink/80 backdrop-blur-lg border-b border-white/5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 h-16 sm:h-18">
        <a href="#top" className="text-white hover:opacity-90 transition" aria-label="BlockBin home">
          <Logo />
        </a>
        <nav className="hidden md:flex items-center gap-8" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="font-semibold text-white/70 hover:text-white transition">
              {l.label}
            </a>
          ))}
        </nav>
        <ConnectButton chainStatus="icon" accountStatus={{ smallScreen: "avatar", largeScreen: "full" }} showBalance={false} />
      </div>
    </header>
  );
}
