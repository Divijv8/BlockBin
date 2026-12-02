const UPLOAD_URL = "https://uploads.pinata.cloud/v3/files";
const AUTH_TEST_URL = "https://api.pinata.cloud/data/testAuthentication";

// A JWT is three base64url segments separated by dots.
export const looksLikeJwt = (value) => /^[\w-]+\.[\w-]+\.[\w-]+$/.test(value.trim());

/**
 * Asks Pinata whether the key is valid.
 * Resolves true/false; rejects only if Pinata couldn't be reached.
 */
export async function verifyPinataKey(jwt) {
  const res = await fetch(AUTH_TEST_URL, {
    headers: { Authorization: `Bearer ${jwt.trim()}` },
    signal: AbortSignal.timeout(15000),
  });
  return res.ok;
}

/**
 * Uploads a file to the public IPFS network via the user's Pinata account and resolves to its CID.
 * Uses XMLHttpRequest (not fetch) because only XHR reports upload progress.
 *
 * @param {File} file
 * @param {{ jwt: string, onProgress?: (fraction: number) => void, signal?: AbortSignal }} options
 * @returns {Promise<string>} the CID
 */
export function uploadToPinata(file, { jwt, onProgress, signal }) {
  return new Promise((resolve, reject) => {
    if (!jwt) {
      reject(new Error("Connect your Pinata account first."));
      return;
    }

    const form = new FormData();
    form.append("file", file);
    form.append("network", "public"); // Pinata defaults to private, which plain IPFS gateways can't serve
    form.append("name", file.name);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", UPLOAD_URL);
    xhr.setRequestHeader("Authorization", `Bearer ${jwt}`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total);
    };

    xhr.onload = () => {
      let body = null;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        // Non-JSON response; handled below.
      }

      if (xhr.status >= 200 && xhr.status < 300 && body?.data?.cid) {
        resolve(body.data.cid);
        return;
      }
      if (xhr.status === 401 || xhr.status === 403) {
        reject(
          new Error(
            "Pinata rejected your API key. Make sure it has Files: Write permission, or set up a new key via \"Change\"."
          )
        );
        return;
      }
      if (xhr.status === 429) {
        reject(new Error("Pinata rate limit reached. Wait a moment and try again."));
        return;
      }
      const detail = body?.error?.message || body?.error?.details || body?.message || xhr.statusText;
      reject(new Error(`Pinata upload failed (${xhr.status}${detail ? `: ${detail}` : ""}).`));
    };

    xhr.onerror = () => reject(new Error("Couldn't reach Pinata. Check your internet connection."));
    xhr.onabort = () => reject(new Error("Upload cancelled."));

    if (signal) {
      if (signal.aborted) {
        reject(new Error("Upload cancelled."));
        return;
      }
      signal.addEventListener("abort", () => xhr.abort(), { once: true });
    }

    xhr.send(form);
  });
}
