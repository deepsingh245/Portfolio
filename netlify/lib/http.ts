import type { HandlerEvent } from "@netlify/functions";

/** Extract client IP, trusting Netlify's edge header exclusively in deployed Netlify environments. */
export const clientIp = (headers: Record<string, string | undefined>): string => {
  const nfIp = headers["x-nf-client-connection-ip"]?.trim();
  if (nfIp) return nfIp;
  if (process.env.CONTEXT && process.env.NETLIFY_DEV !== "true") return "unknown";
  return headers["x-forwarded-for"]?.split(",")[0]?.trim() || "unknown";
};

/** Same-origin by default; only echo CORS headers when an explicit allowed origin matches. */
export const buildCorsHeaders = (
  originHeader: string | undefined,
  methods = "POST, OPTIONS"
): Record<string, string> => {
  const base: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };
  const allowed = [process.env.ALLOWED_ORIGIN, process.env.URL]
    .map((v) => v?.trim().replace(/\/+$/, ""))
    .filter((v): v is string => Boolean(v));
  const origin = originHeader?.trim().replace(/\/+$/, "");
  if (origin && allowed.includes(origin)) {
    base["Access-Control-Allow-Origin"] = origin;
    base["Access-Control-Allow-Headers"] = "Content-Type";
    base["Access-Control-Allow-Methods"] = methods;
    base["Vary"] = "Origin";
  }
  return base;
};

export const jsonResponse = (
  statusCode: number,
  body: Record<string, unknown> | string,
  headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store" }
) => ({
  statusCode,
  headers,
  body: typeof body === "string" ? body : JSON.stringify(body),
});

export const parseJsonBody = <T = Record<string, unknown>>(
  event: Pick<HandlerEvent, "body">,
  maxBytes = 32_768
): { ok: true; data: T } | { ok: false; statusCode: number; error: string } => {
  const raw = event.body ?? "";
  if (Buffer.byteLength(raw, "utf8") > maxBytes) {
    return { ok: false, statusCode: 413, error: "Request body too large" };
  }
  try {
    const parsed = JSON.parse(raw || "{}") as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, statusCode: 400, error: "Invalid request" };
    }
    return { ok: true, data: parsed as T };
  } catch {
    return { ok: false, statusCode: 400, error: "Invalid request" };
  }
};
