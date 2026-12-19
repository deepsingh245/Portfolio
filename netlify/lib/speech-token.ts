import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { hashIp } from "./rate-limit";
import { ABSOLUTE_MAX_SPOKEN_CHARS } from "./spoken-answer";
import { getSpeechProfile } from "./tts-provider";

/** How long a reply may be turned into audio after the chat function produced it. */
export const SPEECH_TOKEN_TTL_MS = 15 * 60 * 1000;

const signingKey = () => {
  const secret = getSpeechProfile().secret;
  // Derived, so the provider key itself is never used as the MAC key and never leaves the server.
  return secret ? createHash("sha256").update("tts-binding:" + secret).digest() : null;
};

/** Voice is available only when a provider is fully configured. */
export const isSpeechConfigured = () => getSpeechProfile().provider !== null;

const toBase64Url = (value: Buffer | string) => Buffer.from(value).toString("base64url");

const mac = (key: Buffer, payload: string) => createHmac("sha256", key).update(payload).digest();

/**
 * Bind a server-produced spoken answer to a token. When `ip` is supplied, the token is also
 * bound to that hashed client address so a token cannot be replayed from rotating IPs.
 */
export const signSpeech = (text: string, now = Date.now(), ip?: string): string | null => {
  const key = signingKey();
  if (!key || !text) return null;
  const claims: { t: string; e: number; h?: string } = { t: text, e: now + SPEECH_TOKEN_TTL_MS };
  if (ip) claims.h = hashIp(ip).slice(0, 16);
  const payload = toBase64Url(JSON.stringify(claims));
  return `${payload}.${toBase64Url(mac(key, payload))}`;
};

/** Returns the bound text, or null when the token is malformed, tampered with, IP-mismatched, or expired. */
export const verifySpeech = (token: unknown, now = Date.now(), ip?: string): string | null => {
  const key = signingKey();
  if (!key || typeof token !== "string" || token.length > 2048) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  const expected = mac(key, payload);
  const given = Buffer.from(signature, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;

  try {
    const { t, e, h } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      t?: unknown;
      e?: unknown;
      h?: unknown;
    };
    if (typeof t !== "string" || !t || t.length > ABSOLUTE_MAX_SPOKEN_CHARS) return null;
    if (typeof e !== "number" || e < now) return null;
    if (h !== undefined) {
      if (typeof h !== "string" || !ip) return null;
      const expectedIp = Buffer.from(hashIp(ip).slice(0, 16));
      const givenIp = Buffer.from(h);
      if (givenIp.length !== expectedIp.length || !timingSafeEqual(givenIp, expectedIp)) return null;
    }
    return t;
  } catch {
    return null;
  }
};
