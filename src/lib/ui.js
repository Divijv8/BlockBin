// Shared Tailwind class strings for buttons, so every button has the same shape and states.
const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-4";

export const btn = {
  // Purple pill, for the main action.
  primary: `${base} bg-brand text-white px-6 py-3 shadow-[0_10px_30px_-10px_rgba(109,93,252,0.8)] hover:bg-brand-dark focus-visible:ring-brand/30`,
  // Outlined pill, on light panels.
  secondary: `${base} bg-white text-ink px-6 py-3 border-2 border-ink/10 hover:border-ink/30 focus-visible:ring-ink/10`,
  // Dark pill, on light panels.
  dark: `${base} bg-ink text-white px-5 py-2.5 hover:bg-ink-2 focus-visible:ring-ink/20`,
  // Small outlined pill, on light panels.
  small: `${base} bg-white text-ink/80 px-3.5 py-1.5 text-sm border border-ink/10 hover:text-ink hover:border-ink/25 focus-visible:ring-ink/10`,
};
