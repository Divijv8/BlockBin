const DOTS = {
  ok: "bg-mint",
  warn: "bg-tangerine",
  idle: "bg-ink/25",
};

// Small status pill for light panels, with an optional inline action.
export default function StatusChip({ tone = "idle", label, actionLabel, onAction }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white pl-3 pr-1.5 py-1.5 text-sm text-ink/80 shadow-sm">
      <span className={`w-2 h-2 rounded-full ${DOTS[tone]}`} aria-hidden="true" />
      <span className="font-medium">{label}</span>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white hover:bg-ink-2 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/15"
        >
          {actionLabel}
        </button>
      ) : (
        <span className="pr-1.5" />
      )}
    </div>
  );
}
