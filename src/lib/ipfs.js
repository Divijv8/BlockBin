import { AVAILABILITY_GATEWAY } from "../config";

const GATEWAY_TIMEOUT_MS = 10000;
// Browsers queue requests above ~6 per host; queued requests would hit the timeout without ever being sent.
const MAX_CONCURRENT_CHECKS = 6;

/**
 * HEAD request to the gateway, so nothing is downloaded.
 * Returns "accessible", "inaccessible" (gateway says the content doesn't exist) or
 * "unknown" (timeout, rate limit, network/CORS error): a failed check alone doesn't mean the file is gone.
 */
export async function checkCid(cid) {
  try {
    const res = await fetch(`${AVAILABILITY_GATEWAY}/${cid}`, {
      method: "HEAD",
      signal: AbortSignal.timeout(GATEWAY_TIMEOUT_MS),
    });
    if (res.ok) return "accessible";
    if (res.status === 404 || res.status === 410) return "inaccessible";
    return "unknown";
  } catch {
    return "unknown";
  }
}

// Checks many CIDs in parallel (bounded) and returns statuses in the same order.
export async function checkAvailability(cids) {
  const results = new Array(cids.length);
  let next = 0;
  const worker = async () => {
    while (next < cids.length) {
      const i = next++;
      results[i] = await checkCid(cids[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(MAX_CONCURRENT_CHECKS, cids.length) }, worker));
  return results;
}
