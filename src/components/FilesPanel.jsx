import { ipfsUrl } from "../config";
import { formatFileSize, formatTimestamp } from "../lib/format";
import { btn } from "../lib/ui";
import CopyButton from "./CopyButton";
import FileTile from "./FileTile";
import { AlertIcon, ExternalIcon, RefreshIcon, WalletIcon } from "./icons";

function EmptyState({ title, body, action }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-ink/10 px-6 py-12 text-center">
      <p className="font-display font-bold text-lg text-ink mb-1">{title}</p>
      <p className="text-ink/55 max-w-sm mx-auto">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-4 rounded-2xl bg-white border border-ink/5 p-4 animate-pulse">
          <div className="w-11 h-11 rounded-xl bg-ink/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-1/3 rounded bg-ink/10" />
            <div className="h-3 w-1/2 rounded bg-ink/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FileRow({ file, gateway }) {
  const missing = file.status === "inaccessible";
  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-2xl bg-white border border-ink/5 p-4 hover:border-ink/15 hover:shadow-sm transition">
      <div className="flex items-center gap-4 min-w-0 flex-1">
        <FileTile name={file.fileName} type={file.fileType} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <p className="font-semibold text-ink truncate" title={file.fileName}>
              {file.fileName}
            </p>
            {missing && (
              <span
                className="shrink-0 rounded-full bg-tangerine/15 px-2 py-0.5 text-[11px] font-semibold text-[#b86200]"
                title="The IPFS gateway reports this content as not found."
              >
                Unavailable
              </span>
            )}
          </div>
          <p className="text-sm text-ink/55 truncate">
            {formatFileSize(file.fileSize)} · {file.fileType || "unknown"} · {formatTimestamp(file.timestamp)}
          </p>
          <p className="font-mono text-xs text-ink/40 truncate mt-0.5" title={file.fileHash}>
            {file.fileHash}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:shrink-0 pl-15 sm:pl-0">
        <CopyButton value={file.fileHash} label="Copy CID" iconOnly />
        <a
          href={ipfsUrl(file.fileHash, gateway)}
          target="_blank"
          rel="noopener noreferrer"
          className={btn.dark}
        >
          View
          <ExternalIcon className="w-4 h-4" />
        </a>
      </div>
    </li>
  );
}

export default function FilesPanel({ address, files, loading, error, gateway, onRefresh, onConnect }) {
  const missing = files?.filter((f) => f.status === "inaccessible").length ?? 0;
  // Newest first.
  const sorted = files ? [...files].sort((a, b) => b.id - a.id) : null;

  return (
    <section id="files" className="rounded-[2rem] sm:rounded-[2.5rem] bg-paper text-ink p-6 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight">My files</h2>
          {files && (
            <span className="rounded-full bg-ink text-white px-2.5 py-0.5 text-sm font-semibold tabular-nums">
              {files.length}
            </span>
          )}
        </div>
        {address && (
          <button type="button" onClick={onRefresh} disabled={loading} className={btn.small}>
            <RefreshIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Loading" : "Refresh"}
          </button>
        )}
      </div>

      {missing > 0 && (
        <div className="mb-4 flex items-start gap-3 rounded-2xl bg-tangerine/10 border border-tangerine/30 px-4 py-3 text-sm text-ink/80">
          <AlertIcon className="w-5 h-5 shrink-0 text-[#b86200]" />
          <p>
            {missing === files.length
              ? "None of these files could be found on IPFS."
              : `${missing} of ${files.length} files couldn't be found on IPFS.`}{" "}
            Older uploads were stored on Web3.Storage, which has shut down. Their records stay on-chain.
          </p>
        </div>
      )}

      {!address ? (
        <EmptyState
          title="Connect your wallet"
          body="Your file records live on Ethereum, tied to your wallet address. Connect it to see them."
          action={
            onConnect && (
              <button type="button" onClick={onConnect} className={btn.primary}>
                <WalletIcon className="w-5 h-5" />
                Connect wallet
              </button>
            )
          }
        />
      ) : !files && (loading || !error) ? (
        <SkeletonRows />
      ) : !files ? (
        <EmptyState
          title="Couldn't load your files"
          body="Something went wrong reading the blockchain."
          action={
            <button type="button" onClick={onRefresh} className={btn.secondary}>
              Try again
            </button>
          }
        />
      ) : files.length === 0 ? (
        <EmptyState title="No files yet" body="Files you upload with this wallet will show up here." />
      ) : (
        <ul className="space-y-3">
          {sorted.map((file) => (
            <FileRow key={file.id} file={file} gateway={gateway} />
          ))}
        </ul>
      )}
    </section>
  );
}
