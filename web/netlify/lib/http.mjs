import crypto from "node:crypto";

export function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

// If APP_PASSWORD is set in Netlify, every request must send it in the x-app-password header.
export function checkAuth(req) {
  const password = process.env.APP_PASSWORD;
  if (!password) return null;
  const hash = (s) => crypto.createHash("sha256").update(s).digest();
  if (crypto.timingSafeEqual(hash(req.headers.get("x-app-password") || ""), hash(password))) return null;
  return json(401, { error: "Password required.", code: "password_required" });
}

const MAX_BODY = 1_000_000; // 1 MB
export async function readJson(req) {
  const text = await req.text();
  if (text.length > MAX_BODY) throw new HttpError(413, "Request is too large (max 1 MB).");
  try {
    return JSON.parse(text || "{}");
  } catch {
    throw new HttpError(400, "Request body must be JSON.");
  }
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Wrap a handler: auth check, method check, and errors → JSON.
export function handler(methods) {
  return async (req, context = {}) => {
    const denied = checkAuth(req);
    if (denied) return denied;
    const fn = methods[req.method];
    if (!fn) return json(405, { error: `Use ${Object.keys(methods).join(" or ")}.` });
    try {
      return await fn(req, context.params || {});
    } catch (err) {
      if (err instanceof HttpError) return json(err.status, { error: err.message });
      if (err?.name === "ZodError") return json(400, { error: err.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ") });
      console.error("Unhandled error:", err?.message);
      return json(500, { error: "Something went wrong on the server. Try again." });
    }
  };
}
