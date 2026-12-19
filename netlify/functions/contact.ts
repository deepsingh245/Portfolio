import type { Handler } from "@netlify/functions";
import fetch from "node-fetch";
import { buildCorsHeaders, clientIp, jsonResponse, parseJsonBody } from "../lib/http";
import { CONTACT_WINDOWS, checkScopedRateLimit, type BlobsEvent } from "../lib/rate-limit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LEN = 120;
const MAX_EMAIL_LEN = 254;
const MAX_MESSAGE_LEN = 5_000;

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
}

export const handler: Handler = async (event) => {
  const headers = buildCorsHeaders(event.headers.origin || event.headers.Origin);

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return jsonResponse(405, "Method Not Allowed", { ...headers, Allow: "POST" });
  }

  const parsed = parseJsonBody<ContactPayload>(event, 16_384);
  if (!parsed.ok) {
    return jsonResponse(parsed.statusCode, { error: parsed.error }, headers);
  }

  const rawName = parsed.data.name;
  const rawEmail = parsed.data.email;
  const rawMessage = parsed.data.message;

  if (typeof rawName !== "string" || typeof rawEmail !== "string" || typeof rawMessage !== "string") {
    return jsonResponse(400, { error: "Invalid field types" }, headers);
  }

  const name = rawName.trim();
  const email = rawEmail.trim();
  const message = rawMessage.trim();

  if (!name || !email || !message) {
    return jsonResponse(400, { error: "Missing fields" }, headers);
  }
  if (name.length > MAX_NAME_LEN || email.length > MAX_EMAIL_LEN || message.length > MAX_MESSAGE_LEN) {
    return jsonResponse(400, { error: "Field exceeds maximum length" }, headers);
  }
  if (!EMAIL_PATTERN.test(email)) {
    return jsonResponse(400, { error: "Invalid email address" }, headers);
  }

  const ip = clientIp(event.headers);
  const blobsEvent = event as unknown as BlobsEvent;
  const limit = await checkScopedRateLimit("contact", ip, CONTACT_WINDOWS, blobsEvent);
  if (!limit.allowed) {
    return jsonResponse(
      429,
      { error: "Too many messages sent. Please try again later." },
      { ...headers, "Retry-After": String(limit.retryAfter) }
    );
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const accessToken = process.env.EMAILJS_PRIVATE_KEY;
  if (!serviceId || !templateId || !publicKey) {
    return jsonResponse(500, { error: "Email service not configured" }, headers);
  }

  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken,
        template_params: {
          name,
          email,
          message,
          from_name: name,
          from_email: email,
          reply_to: email,
        },
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("EmailJS send failed", {
        status: res.status,
        statusText: res.statusText,
        response: text.slice(0, 300),
      });
      return jsonResponse(502, { error: "Email send failed" }, headers);
    }

    return jsonResponse(200, { ok: true }, headers);
  } catch (error: unknown) {
    console.error("Contact function error", error);
    return jsonResponse(500, { error: "Email service unavailable" }, headers);
  }
};
