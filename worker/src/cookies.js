// The session cookie. On https the name carries the __Host- prefix (Secure, Path=/, no Domain), so no subdomain can plant
// one; under `wrangler dev` on http://localhost the plain name is used without Secure. From My Go-To's cookies.js.

export const parseCookies = (header) => {
  const out = new Map();
  if (!header) return out;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const name = part.slice(0, eq).trim();
    if (!name || out.has(name)) continue;
    out.set(name, part.slice(eq + 1).trim());
  }
  return out;
};

export const isSecureOrigin = (siteOrigin) => String(siteOrigin).startsWith("https://");
export const sessionCookieName = (siteOrigin) => (isSecureOrigin(siteOrigin) ? "__Host-bg_session" : "bg_session");

/** maxAge 0 clears the cookie. */
export const serializeCookie = (name, value, { maxAge, secure }) =>
  `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
