import type { Handler } from "@netlify/functions";
import { clientIp, jsonResponse, parseJsonBody } from "../lib/http";
import { checkRateLimit, hasSpeechBudget, recordSpeechSpend, type BlobsEvent } from "../lib/rate-limit";
import { verifySpeech } from "../lib/speech-token";
import { synthesizeSpeech, TtsConfigError, TtsProviderError } from "../lib/tts-provider";

// No CORS headers on purpose: only this site's own pages should read the audio.
const jsonHeaders = { "Content-Type": "application/json", "Cache-Control": "no-store" } as const;

const fail = (statusCode: number, error: string, extra: Record<string, string> = {}) =>
  jsonResponse(statusCode, { error }, { ...jsonHeaders, ...extra });

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") return fail(405, "Method Not Allowed", { Allow: "POST" });

  const parsed = parseJsonBody<{ token?: unknown }>(event, 4_096);
  if (!parsed.ok) return fail(parsed.statusCode === 413 ? 400 : parsed.statusCode, "Invalid request");

  const ip = clientIp(event.headers);
  // Only text signed by the chat function for this client IP can be spoken; raw text is rejected.
  const text = verifySpeech(parsed.data.token, Date.now(), ip);
  if (!text) return fail(400, "This reply can no longer be spoken. Ask again.");

  // Netlify adds `blobs` to the event at runtime; the Handler type does not declare it.
  const blobsEvent = event as unknown as BlobsEvent;
  const limit = await checkRateLimit(ip, blobsEvent);
  if (!limit.allowed) return fail(429, "Voice limit reached", { "Retry-After": String(limit.retryAfter) });

  // The provider plan is character-metered, so stop before the monthly allowance runs out.
  if (!(await hasSpeechBudget(text.length, blobsEvent))) return fail(503, "Voice is paused for now");

  try {
    const { audio, contentType } = await synthesizeSpeech(text);
    await recordSpeechSpend(text.length, blobsEvent).catch(() => undefined);
    return {
      statusCode: 200,
      headers: { "Content-Type": contentType, "Cache-Control": "private, no-store" },
      body: audio.toString("base64"),
      isBase64Encoded: true,
    };
  } catch (error) {
    if (error instanceof TtsConfigError) return fail(503, "Voice is not available");
    if (error instanceof TtsProviderError) {
      console.error("Speech provider failed", { status: error.status, details: error.message });
    } else {
      console.error("Speech function error", error);
    }
    return fail(502, "Voice is not available right now");
  }
};
