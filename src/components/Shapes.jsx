// Decorative shapes for the hero panel. Purely visual, hidden from screen readers.
export default function HeroShapes() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden md:block w-[42%]">
      {/* Blue arc */}
      <svg
        className="absolute right-[6%] top-[10%] w-36 lg:w-48 motion-safe:animate-float"
        viewBox="0 0 100 60"
      >
        <path d="M10 10 A40 40 0 0 0 90 10" fill="none" stroke="#4da3ff" strokeWidth="18" />
      </svg>

      {/* Orange dot */}
      <div className="absolute right-[40%] top-[16%] w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-tangerine motion-safe:animate-float-delayed" />

      {/* Mint squiggle */}
      <svg className="absolute right-[30%] bottom-[12%] w-44 lg:w-60" viewBox="0 0 120 80">
        <path
          d="M10 66 C 18 8, 48 8, 54 42 S 92 72, 110 18"
          fill="none"
          stroke="#3ddc97"
          strokeWidth="16"
          strokeLinecap="round"
        />
      </svg>

      {/* Block stack */}
      <div className="absolute right-[8%] bottom-[16%] grid grid-cols-2 gap-2 rotate-12 motion-safe:animate-float-delayed">
        <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-brand" />
        <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-rose" />
        <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-ink" />
        <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-sky" />
      </div>
    </div>
  );
}
