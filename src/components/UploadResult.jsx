import { ipfsUrl, txUrl } from "../config";
import { btn } from "../lib/ui";
import CopyButton from "./CopyButton";
import { CheckIcon, ExternalIcon } from "./icons";

function ValueRow({ label, value, href, linkLabel, copyLabel }) {
  return (
    <div className="rounded-2xl bg-paper border border-ink/5 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-ink/45 mb-1.5">{label}</p>
      <div className="flex items-center gap-2">
        <p className="flex-1 min-w-0 font-mono text-sm text-ink truncate" title={value}>
          {value}
        </p>
        <CopyButton value={value} label={copyLabel} iconOnly />
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={linkLabel}
          title={linkLabel}
          className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full bg-ink text-white hover:bg-ink-2 transition"
        >
          <ExternalIcon className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}

export default function UploadResult({ cid, txHash, fileName, gateway, onReset }) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 shrink-0 rounded-2xl bg-mint flex items-center justify-center">
          <CheckIcon className="w-6 h-6 text-ink" />
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-bold text-xl text-ink">Pinned &amp; recorded</h3>
          <p className="text-ink/60 break-all">
            <span className="font-medium text-ink">{fileName}</span> is on IPFS and recorded on Ethereum.
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <ValueRow
          label="IPFS content ID (CID)"
          value={cid}
          href={ipfsUrl(cid, gateway)}
          linkLabel="View file on IPFS"
          copyLabel="Copy CID"
        />
        <ValueRow
          label="Transaction"
          value={txHash}
          href={txUrl(txHash)}
          linkLabel="View transaction on Etherscan"
          copyLabel="Copy transaction hash"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <a href={ipfsUrl(cid, gateway)} target="_blank" rel="noopener noreferrer" className={btn.primary}>
          View file
          <ExternalIcon className="w-4 h-4" />
        </a>
        <button type="button" onClick={onReset} className={btn.secondary}>
          Upload another
        </button>
      </div>
    </div>
  );
}
