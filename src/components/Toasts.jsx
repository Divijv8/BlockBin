import { AlertIcon, CheckIcon, CloseIcon } from "./icons";

const ICON_STYLES = {
  info: "bg-sky/15 text-sky",
  success: "bg-mint/15 text-mint",
  error: "bg-rose/15 text-rose",
};

export default function Toasts({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="fixed z-40 top-20 right-4 left-4 sm:left-auto sm:w-[24rem] flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.type === "error" ? "alert" : "status"}
          className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-white/10 bg-ink-2/95 backdrop-blur px-4 py-3 text-sm text-white/90 shadow-2xl shadow-black/40"
        >
          <span
            className={`mt-0.5 shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${ICON_STYLES[t.type] ?? ICON_STYLES.info}`}
          >
            {t.type === "success" ? <CheckIcon className="w-3.5 h-3.5" /> : <AlertIcon className="w-3.5 h-3.5" />}
          </span>
          <p className="flex-1 break-words text-left leading-relaxed pt-0.5">{t.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="shrink-0 mt-0.5 text-white/50 hover:text-white transition"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
