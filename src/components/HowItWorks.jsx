const STEPS = [
  {
    color: "bg-tangerine text-ink",
    title: "Connect",
    body: "Link your wallet and your own free Pinata account. No sign-up with us.",
  },
  {
    color: "bg-mint text-ink",
    title: "Upload",
    body: "Your file is pinned to IPFS in your Pinata storage and gets a unique content ID.",
  },
  {
    color: "bg-sky text-ink",
    title: "Record",
    body: "The CID, name, size and time are written to an Ethereum smart contract, permanently.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how"
      className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-brand text-white p-6 sm:p-10"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -bottom-16 w-56 h-56 rounded-full border-[28px] border-white/10" />
      <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-white/70 mb-3">How it works</p>
      <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight leading-tight mb-8">
        Three steps.
        <br />
        Zero middlemen.
      </h2>
      <ol className="relative space-y-6">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-4">
            <span
              className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-display font-bold ${step.color}`}
            >
              {i + 1}
            </span>
            <div>
              <p className="font-display font-bold text-lg">{step.title}</p>
              <p className="text-white/75 leading-relaxed">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
