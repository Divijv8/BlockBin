import { useCallback, useState } from "react";

const STORAGE_KEY = "blockbin:pinata";

// .env values are a convenience for local development only. `import.meta.env.DEV` is `false`
// in production builds, so these branches (and the key itself) are removed from the bundle:
// visitors to the published site always use their own Pinata account.
const DEV_JWT = import.meta.env.DEV ? import.meta.env.VITE_PINATA_JWT || "" : "";
const DEV_GATEWAY = import.meta.env.DEV ? import.meta.env.VITE_PINATA_GATEWAY || "" : "";

// Accepts "name.mypinata.cloud", "https://name.mypinata.cloud/" or ".../ipfs" and returns the bare domain.
export const normalizeGateway = (value) =>
  (value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/ipfs\/?$/i, "")
    .replace(/\/+$/, "");

function loadStored() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return parsed && typeof parsed.jwt === "string" && parsed.jwt ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * The visitor's own Pinata credentials, kept only in this browser (localStorage).
 *
 * source: "browser" (saved by the user), "dev-env" (from .env while running `npm run dev`) or null.
 */
export function usePinataSettings() {
  const [stored, setStored] = useState(loadStored);

  const save = useCallback(({ jwt, gateway }) => {
    const next = { jwt: jwt.trim(), gateway: normalizeGateway(gateway) };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable (e.g. some private modes): the key still works until the page is closed.
    }
    setStored(next);
  }, []);

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing to remove.
    }
    setStored(null);
  }, []);

  if (stored) return { jwt: stored.jwt, gateway: stored.gateway, source: "browser", save, clear };
  if (DEV_JWT) return { jwt: DEV_JWT, gateway: normalizeGateway(DEV_GATEWAY), source: "dev-env", save, clear };
  return { jwt: "", gateway: "", source: null, save, clear };
}
