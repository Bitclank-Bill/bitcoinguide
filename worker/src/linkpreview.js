// base44/functions/fetchLinkPreview, unchanged in what it answers: title, description, image and favicon for a link.
// Only http(s) links; the page is read no further than 512 KB.
const decodeHtml = (str) => (str ? str.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&apos;/g, "'") : null);

const KNOWN = {
  "strike.me": {
    title: "Strike | Buy, sell & send bitcoin – low fees & high limits",
    description: "Strike is the best place for bitcoin with ultra-low fees, high trading limits, and easy transactions. Buy, sell, or send bitcoin seamlessly–ideal for all users.",
    image: "https://www.datocms-assets.com/99305/1728911016-og.png?auto=format&fit=max&w=1200",
  },
};

const readCapped = async (res, max = 512 * 1024) => {
  if (!res.body) return "";
  const reader = res.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.byteLength; if (n >= max) { await reader.cancel(); break; } }
  return new TextDecoder().decode(await new Blob(parts).arrayBuffer());
};

export const fetchLinkPreview = async (url) => {
  let parsed;
  try { parsed = new URL(String(url || "")); } catch { return { error: "URL required" }; }
  if (!/^https?:$/.test(parsed.protocol)) return { error: "URL required" };
  const hostname = parsed.hostname.replace(/^www\./, "");
  const favicon = `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`;
  const lower = parsed.href.toLowerCase();
  if (lower.endsWith(".pdf") || lower.includes("bitcoin-whitepaper")) return { type: "pdf", title: null, description: null, image: null, favicon, url: parsed.href, hostname };
  const yt = parsed.href.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]+)/);
  if (yt) {
    try {
      const r = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${yt[1]}&format=json`);
      if (r.ok) { const o = await r.json(); return { title: o.title, description: `By ${o.author_name} on YouTube`, image: o.thumbnail_url, favicon: "https://www.google.com/s2/favicons?domain=youtube.com&sz=64", url: parsed.href, hostname: "youtube.com" }; }
    } catch { /* fall through */ }
  }
  if (KNOWN[hostname]) return { ...KNOWN[hostname], favicon, url: parsed.href, hostname };
  try {
    const res = await fetch(parsed.href, { headers: { "User-Agent": "Mozilla/5.0 (compatible; BitcoinGuideLinkPreview/1.0)", Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "en-US,en;q=0.9" }, redirect: "follow" });
    const html = await readCapped(res);
    const getMeta = (p) => {
      for (const re of [new RegExp(`<meta[^>]*(?:property|name)=["']${p}["'][^>]*content=["']([^"']*)["']`, "i"), new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*(?:property|name)=["']${p}["']`, "i")]) { const m = html.match(re); if (m) return decodeHtml(m[1]); }
      return null;
    };
    let title = decodeHtml(getMeta("og:title") || getMeta("twitter:title") || html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() || null);
    if (!title) { const h1 = html.match(/<h1[^>]*>([^<]+)<\/h1>/i); if (h1) title = decodeHtml(h1[1].trim()); }
    const description = getMeta("og:description") || getMeta("twitter:description") || getMeta("description") || null;
    let image = getMeta("og:image") || getMeta("twitter:image") || null;
    if (image && !image.startsWith("http")) { try { image = new URL(image, parsed.href).href; } catch { /* keep */ } }
    return { title, description, image, favicon, url: parsed.href, hostname };
  } catch {
    return { title: null, description: null, image: null, favicon, url: parsed.href, hostname };
  }
};
