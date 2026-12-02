import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

// Copies `value` to the clipboard. `iconOnly` renders a compact round button.
export default function CopyButton({ value, label = "Copy", iconOnly = false }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard is unavailable (e.g. non-secure context); the value is still selectable.
    }
  };

  const icon = copied ? <CheckIcon className="w-4 h-4 text-emerald-600" /> : <CopyIcon className="w-4 h-4" />;

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={copy}
        title={copied ? "Copied" : label}
        aria-label={label}
        className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border border-ink/10 bg-white text-ink/60 hover:text-ink hover:border-ink/25 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/10"
      >
        {icon}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-sm font-semibold text-ink/80 hover:text-ink hover:border-ink/25 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/10"
    >
      {icon}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
