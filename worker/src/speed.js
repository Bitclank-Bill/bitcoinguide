// Speed (tryspeed.com) checkout sessions, which the debate payments used (base44/shared/speed.ts), unchanged in what they
// send. Auth: HTTP Basic with the secret key SPEED_SECRET_KEY as the user name. Docs: https://apidocs.tryspeed.com/
const SPEED_API = "https://api.tryspeed.com";
const SPEED_VERSION = "2022-10-15";

const speedApi = async (env, path, init = {}) => {
  if (!env.SPEED_SECRET_KEY) throw new Error("Speed isn't set up yet (SPEED_SECRET_KEY)");
  const res = await fetch(`${SPEED_API}${path}`, { ...init, headers: { Authorization: `Basic ${btoa(`${env.SPEED_SECRET_KEY}:`)}`, "Content-Type": "application/json", "speed-version": SPEED_VERSION, ...(init.headers || {}) } });
  if (!res.ok) { console.error(JSON.stringify({ app: "bg", error: "speed", status: res.status })); throw new Error(`Speed answered ${res.status}`); }
  return res.json();
};

export const createCheckoutSession = (env, { currency, amount, metadata, description, successUrl, cancelUrl }) => speedApi(env, "/checkout-sessions", {
  method: "POST",
  body: JSON.stringify({ currency: currency || "SATS", amount, ...(description ? { description } : {}), ...(metadata ? { metadata } : {}), ...(successUrl ? { success_url: successUrl } : {}), ...(cancelUrl ? { cancel_url: cancelUrl } : {}) }),
});
export const getCheckoutSession = (env, id) => speedApi(env, `/checkout-sessions/${encodeURIComponent(id)}`);

export const mapSessionStatus = (status) => (status === "paid" ? { internal: "paid", settled: true } : status === "deactivated" ? { internal: "failed", settled: false } : { internal: "new", settled: false });

/** Lightning-first, as before; the transaction id is the last payment's. */
export const extractSessionPayment = (session) => { const p = session?.payments || []; return { paymentMethod: "lightning", transactionId: p.length ? p[p.length - 1].id || "" : "" }; };
