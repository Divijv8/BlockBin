import { formatFileSize } from "../lib/format";
import FileTile from "./FileTile";
import { CheckIcon, Spinner } from "./icons";

const STEPS = [
  { id: "ipfs", label: "Pin to IPFS", hint: "Uploading to your Pinata account" },
  { id: "signing", label: "Confirm in wallet", hint: "Approve the transaction in your wallet" },
  { id: "confirming", label: "Record on-chain", hint: "Waiting for the network to confirm" },
];

export default function UploadProgress({ file, stage, progress }) {
  const current = STEPS.findIndex((s) => s.id === stage);

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8">
      <div className="flex items-center gap-4 mb-6">
        <FileTile name={file.name} type={file.type} large />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink truncate">{file.name}</p>
          <p className="text-sm text-ink/55">{formatFileSize(file.size)}</p>
        </div>
        <span className="font-display font-bold text-2xl text-ink tabular-nums">{Math.round(progress)}%</span>
      </div>

      <div
        className="h-2.5 w-full rounded-full bg-ink/5 overflow-hidden mb-7"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        aria-label="Upload progress"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand via-sky to-mint transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className="space-y-4">
        {STEPS.map((step, i) => {
          const state = i < current ? "done" : i === current ? "active" : "pending";
          return (
            <li key={step.id} className="flex items-center gap-4">
              <span
                className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-sm font-bold transition ${
                  state === "done"
                    ? "bg-mint text-ink"
                    : state === "active"
                      ? "bg-brand text-white"
                      : "bg-ink/5 text-ink/40"
                }`}
              >
                {state === "done" ? (
                  <CheckIcon className="w-4 h-4" />
                ) : state === "active" ? (
                  <Spinner className="w-4 h-4" />
                ) : (
                  i + 1
                )}
              </span>
              <div>
                <p className={`font-semibold ${state === "pending" ? "text-ink/40" : "text-ink"}`}>{step.label}</p>
                {state === "active" && <p className="text-sm text-ink/55">{step.hint}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
