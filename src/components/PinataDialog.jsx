import { useEffect, useState } from "react";
import { looksLikeJwt, verifyPinataKey } from "../lib/pinata";
import { btn } from "../lib/ui";
import { CloseIcon, Spinner } from "./icons";

const STEPS = [
  <>
    Sign up or log in at{" "}
    <a
      href="https://app.pinata.cloud"
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-brand underline underline-offset-2 hover:text-brand-dark"
    >
      app.pinata.cloud
    </a>
  </>,
  <>
    Open <b>API Keys</b> and click <b>New Key</b>
  </>,
  <>
    Leave Admin off and set <b>Files</b> to <b>Write</b>
  </>,
  <>
    Click Create and copy the <b>JWT</b>
  </>,
];

const inputClass =
  "w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-2.5 text-ink placeholder:text-ink/35 focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/15 transition";

/**
 * Lets a visitor connect their own Pinata account by pasting an API key (JWT).
 * The key is checked with Pinata before it's saved.
 */
export default function PinataDialog({ initialGateway, canRemove, onSave, onRemove, onClose }) {
  const [jwt, setJwt] = useState("");
  const [gateway, setGateway] = useState(initialGateway || "");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !checking) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [checking, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const key = jwt.trim();
    if (!looksLikeJwt(key)) {
      setError('That doesn\'t look like a Pinata JWT. Copy the long "JWT" value (it starts with "eyJ"), not the API Key or Secret.');
      return;
    }

    setChecking(true);
    setError(null);
    try {
      const valid = await verifyPinataKey(key);
      if (!valid) {
        setError("Pinata didn't accept this key. Check that you copied the whole JWT, or create a new key.");
        return;
      }
      onSave({ jwt: key, gateway });
    } catch {
      setError("Couldn't reach Pinata to check the key. Check your internet connection and try again.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 backdrop-blur-sm px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !checking) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pinata-dialog-title"
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-[2rem] bg-paper text-ink p-6 sm:p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={checking}
          aria-label="Close"
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-ink/50 hover:text-ink hover:bg-ink/5 transition"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-tangerine mb-2">Storage</p>
        <h2 id="pinata-dialog-title" className="font-display font-extrabold text-2xl uppercase tracking-tight mb-2 pr-10">
          Connect your Pinata
        </h2>
        <p className="text-ink/60 mb-6">BlockBin stores your files on IPFS through your own free Pinata account.</p>

        <ol className="rounded-2xl bg-white border border-ink/5 p-5 mb-6 space-y-3">
          {STEPS.map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-ink/80">
              <span className="w-6 h-6 shrink-0 rounded-full bg-brand/10 text-brand text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5" htmlFor="pinata-jwt">
              Pinata JWT
            </label>
            <input
              id="pinata-jwt"
              type="password"
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} font-mono text-sm`}
              placeholder="eyJhbGciOi..."
              value={jwt}
              onChange={(e) => setJwt(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5" htmlFor="pinata-gateway">
              Gateway domain <span className="font-normal text-ink/45">(optional)</span>
            </label>
            <input
              id="pinata-gateway"
              type="text"
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} text-sm`}
              placeholder="your-name-123.mypinata.cloud"
              value={gateway}
              onChange={(e) => setGateway(e.target.value)}
            />
            <p className="text-xs text-ink/50 mt-1.5">
              From Pinata's Gateways page. Makes "View" faster; leave empty to use a public gateway.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-[#b4234f] bg-rose/10 border border-rose/30 rounded-xl px-4 py-3">
              {error}
            </p>
          )}

          <button type="submit" disabled={!jwt.trim() || checking} className={`${btn.primary} w-full`}>
            {checking && <Spinner className="w-4 h-4" />}
            {checking ? "Checking key..." : "Save & connect"}
          </button>

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-ink/50">Saved only in this browser. Sent only to Pinata.</p>
            {canRemove && (
              <button
                type="button"
                onClick={onRemove}
                disabled={checking}
                className="shrink-0 text-sm font-semibold text-[#b4234f] hover:underline"
              >
                Disconnect
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
