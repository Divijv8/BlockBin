import { useState } from "react";
import { btn } from "../lib/ui";
import { UploadIcon } from "./icons";

/**
 * Drag-and-drop (or click-to-browse) file picker.
 * When `blocker` is set ({ message, actionLabel, onAction }), shows what's missing instead.
 */
export default function Dropzone({ inputRef, blocker, onFile }) {
  const [dragging, setDragging] = useState(false);

  if (blocker) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-ink/15 bg-white/60 px-6 py-12 text-center">
        <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-ink/5 text-ink/40 flex items-center justify-center">
          <UploadIcon className="w-7 h-7" />
        </div>
        <p className="text-ink/70 max-w-sm mx-auto mb-5">{blocker.message}</p>
        {blocker.onAction && (
          <button type="button" onClick={blocker.onAction} className={btn.primary}>
            {blocker.actionLabel}
          </button>
        )}
      </div>
    );
  }

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  return (
    <label
      onDragEnter={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => {
        // Ignore leave events fired when moving between child elements.
        if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false);
      }}
      onDrop={handleDrop}
      className={`group block cursor-pointer rounded-3xl border-2 border-dashed px-6 py-12 text-center transition duration-200 focus-within:ring-4 focus-within:ring-brand/25 ${
        dragging ? "border-brand bg-brand/5 scale-[1.01]" : "border-ink/15 bg-white hover:border-brand/60 hover:bg-brand/[0.03]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // allow picking the same file again later
          if (file) onFile(file);
        }}
      />
      <div
        className={`mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center transition ${
          dragging ? "bg-brand text-white" : "bg-brand/10 text-brand group-hover:bg-brand group-hover:text-white"
        }`}
      >
        <UploadIcon className="w-7 h-7" />
      </div>
      <p className="font-display font-bold text-lg text-ink mb-1">
        {dragging ? "Drop it here" : "Drop a file or click to browse"}
      </p>
      <p className="text-sm text-ink/55">Any file type · pinned publicly on IPFS · recorded on Ethereum</p>
    </label>
  );
}
