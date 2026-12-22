// The site's own API client. It talks to the Worker under /api (worker/src/index.js) and keeps the same call shapes the
// pages used before (auth.*, entities.<Name>.*, functions.invoke, integrations.Core.*), so the pages barely change.
// Sign-in is a cookie the Worker sets (HttpOnly), so there is no token to keep in the page.

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.response = { status, data };
  }
}

async function call(method, path, body, { form = false } = {}) {
  const init = { method, credentials: "same-origin", headers: {} };
  if (body !== undefined) {
    if (form) init.body = body;
    else {
      init.headers["content-type"] = "application/json";
      init.body = JSON.stringify(body);
    }
  }
  const res = await fetch(`/api${path}`, init);
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  if (!res.ok) {
    const e = data?.error;
    throw new ApiError((typeof e === "string" ? e : e?.message) || `Request failed (${res.status})`, res.status, data);
  }
  return data;
}

const qs = (params) => {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) u.set(k, typeof v === "string" ? v : JSON.stringify(v));
  const s = u.toString();
  return s ? `?${s}` : "";
};

const entity = (name) => ({
  list: (sort, limit) => call("GET", `/entities/${name}${qs({ sort, limit })}`),
  filter: (query = {}, sort, limit) => call("GET", `/entities/${name}${qs({ q: query, sort, limit })}`),
  get: (id) => call("GET", `/entities/${name}/${encodeURIComponent(id)}`),
  create: (data) => call("POST", `/entities/${name}`, data),
  update: (id, data) => call("PATCH", `/entities/${name}/${encodeURIComponent(id)}`, data),
  delete: (id) => call("DELETE", `/entities/${name}/${encodeURIComponent(id)}`),
});

// Only same-site paths, never "//host" or "/\host".
const samePath = (url) => {
  try {
    const u = new URL(url || "/", window.location.origin);
    if (u.origin !== window.location.origin) return "/";
    const p = u.pathname + u.search + u.hash;
    return p.startsWith("/") && !p.startsWith("//") && !p.includes("\\") ? p : "/";
  } catch { return "/"; }
};

export const api = {
  auth: {
    me: async () => {
      const user = await call("GET", "/auth/me?soft=1");
      if (!user) throw new ApiError("Not signed in", 401, null);
      return user;
    },
    isAuthenticated: async () => !!(await call("GET", "/auth/me?soft=1").catch(() => null)),
    loginViaEmailPassword: (email, password) => call("POST", "/auth/login", { email, password }),
    register: ({ email, password }) => call("POST", "/auth/register", { email, password }),
    verifyOtp: ({ email, otpCode }) => call("POST", "/auth/verify", { email, code: otpCode }),
    resendOtp: (email) => call("POST", "/auth/resend", { email }),
    resetPasswordRequest: (email) => call("POST", "/auth/forgot", { email }),
    resetPassword: ({ resetToken, newPassword }) => call("POST", "/auth/reset", { token: resetToken, password: newPassword }),
    updateMe: (data) => call("PATCH", "/auth/me", data),
    logout: async (redirectUrl) => {
      try { await call("POST", "/auth/logout", {}); } catch { /* signed out already */ }
      if (redirectUrl) window.location.href = samePath(redirectUrl);
    },
    redirectToLogin: (returnUrl) => {
      window.location.href = `/login?redirect=${encodeURIComponent(samePath(returnUrl || window.location.href))}`;
    },
    // Sessions are cookies now; kept so older call sites don't break.
    setToken: () => {},
  },
  entities: new Proxy({}, { get: (_, name) => entity(String(name)) }),
  functions: {
    invoke: async (name, payload = {}) => ({ data: await call("POST", `/functions/${encodeURIComponent(name)}`, payload) }),
  },
  integrations: {
    Core: {
      InvokeLLM: async (params) => (await call("POST", "/integrations/llm", params)).result,
      SendEmail: (params) => call("POST", "/integrations/send-email", params),
      UploadFile: ({ file }) => { const f = new FormData(); f.append("file", file); return call("POST", "/integrations/upload", f, { form: true }); },
    },
  },
};

export { samePath };
