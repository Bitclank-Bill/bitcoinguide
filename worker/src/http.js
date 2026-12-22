// The response helpers and request checks every route shares. From My Go-To (go-to-hands/worker/src/http.js), trimmed.

export const HSTS = "max-age=31536000; includeSubDomains";
const BASE_HEADERS = { "cache-control": "no-store", "x-content-type-options": "nosniff", "strict-transport-security": HSTS };

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { ...BASE_HEADERS, "content-type": "application/json; charset=utf-8", ...headers } });

/** A refusal the pages can show: `{ error: { code, message } }`, with Retry-After when there is a wait to tell. */
export const refusal = (code, status, message = code, { retryAfter = 0 } = {}) =>
  json({ error: { code, message, ...(retryAfter ? { retryAfter } : {}) } }, status, retryAfter ? { "retry-after": String(retryAfter) } : {});

/** A request's body as text, read no further than `max` bytes (chunked bodies included); null past that. */
export const readBody = async (request, max) => {
  if (Number(request.headers.get("content-length") || 0) > max) return null;
  if (!request.body) return "";
  const reader = request.body.getReader(), bytes = new Uint8Array(max);
  let used = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (used + value.byteLength > max) { await reader.cancel(); return null; }
      bytes.set(value, used); used += value.byteLength;
    }
    return new TextDecoder().decode(bytes.subarray(0, used));
  } finally { reader.releaseLock(); }
};

/** State-changing requests come from the site's own pages: a matching Origin, or same-origin fetch metadata. */
export const fromSite = (request, siteOrigin) => {
  const origin = request.headers.get("origin");
  if (origin) return origin === siteOrigin;
  return request.headers.get("sec-fetch-site") === "same-origin";
};

/** The address a limit counts: an IPv4 address whole, an IPv6 address by its /64. */
export const clientIp = (request) => {
  const ip = request.headers.get("cf-connecting-ip") || "local";
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [], right = tail ? tail.split(":") : [];
  const groups = ip.includes("::") ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left;
  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
};

/** Errors the pages may see: a short message, never a stack or a secret. */
export class Problem extends Error {
  constructor(status, message, code = "error") { super(message); this.status = status; this.code = code; }
}
