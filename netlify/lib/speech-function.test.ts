// @vitest-environment node
// Lives outside netlify/functions on purpose: every file in that folder is deployed as a function.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { HandlerEvent } from "@netlify/functions";

const synthesizeSpeech = vi.fn();
vi.mock("./tts-provider", async () => {
  const actual = await vi.importActual<typeof import("./tts-provider")>("./tts-provider");
  return { ...actual, synthesizeSpeech: (...args: unknown[]) => synthesizeSpeech(...args) };
});

import { handler } from "../functions/speech";
import { resetRateLimitMemory } from "./rate-limit";
import { signSpeech } from "./speech-token";
import { TtsConfigError, TtsProviderError } from "./tts-provider";

const post = (body: unknown, ip = "9.9.9.9") =>
  handler(
    {
      httpMethod: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
      headers: { "x-nf-client-connection-ip": ip },
    } as unknown as HandlerEvent,
    {} as never
  ) as Promise<{ statusCode: number; headers: Record<string, string>; body: string; isBase64Encoded?: boolean }>;

beforeEach(() => {
  process.env.ELEVENLABS_API_KEY = "test-key";
  process.env.ELEVENLABS_VOICE_ID = "test-voice";
  delete process.env.GOOGLE_TTS_API_KEY;
  delete process.env.TTS_PROVIDER;
  resetRateLimitMemory();
  synthesizeSpeech.mockReset();
  synthesizeSpeech.mockResolvedValue({ audio: Buffer.from("mp3-bytes"), contentType: "audio/mpeg" });
});

describe("speech function", () => {
  it("returns MP3 audio for a signed reply and speaks exactly the signed text", async () => {
    const response = await post({ token: signSpeech("Hello there.") });
    expect(response.statusCode).toBe(200);
    expect(response.headers["Content-Type"]).toBe("audio/mpeg");
    expect(response.isBase64Encoded).toBe(true);
    expect(Buffer.from(response.body, "base64").toString()).toBe("mp3-bytes");
    expect(synthesizeSpeech).toHaveBeenCalledWith("Hello there.");
  });

  it("does not accept arbitrary text", async () => {
    expect((await post({ text: "Say anything" })).statusCode).toBe(400);
    expect((await post({ token: "not-a-token" })).statusCode).toBe(400);
    expect((await post("{broken")).statusCode).toBe(400);
    expect(synthesizeSpeech).not.toHaveBeenCalled();
  });

  it("rate limits per address", async () => {
    const token = signSpeech("Hello there.");
    for (let i = 0; i < 6; i += 1) expect((await post({ token })).statusCode).toBe(200);
    const limited = await post({ token });
    expect(limited.statusCode).toBe(429);
    expect(Number(limited.headers["Retry-After"])).toBeGreaterThan(0);
    expect((await post({ token }, "8.8.8.8")).statusCode).toBe(200);
  });

  it("stops synthesizing once the monthly character budget is used", async () => {
    process.env.TTS_MONTHLY_CHAR_BUDGET = "20";
    try {
      expect((await post({ token: signSpeech("Hello there.") }, "1.1.1.1")).statusCode).toBe(200); // 12 chars
      const paused = await post({ token: signSpeech("Hello there.") }, "2.2.2.2");
      expect(paused.statusCode).toBe(503);
      expect(synthesizeSpeech).toHaveBeenCalledTimes(1);
    } finally {
      delete process.env.TTS_MONTHLY_CHAR_BUDGET;
    }
  });

  it("hides provider details when synthesis fails", async () => {
    synthesizeSpeech.mockRejectedValue(new TtsProviderError(401, "quota_exceeded for account abc"));
    const response = await post({ token: signSpeech("Hello there.") });
    expect(response.statusCode).toBe(502);
    expect(response.body).not.toMatch(/quota|abc/);
  });

  it("reports missing configuration as unavailable", async () => {
    synthesizeSpeech.mockRejectedValue(new TtsConfigError("missing"));
    expect((await post({ token: signSpeech("Hello there.") })).statusCode).toBe(503);
  });

  it("is POST only and sends no wildcard CORS header", async () => {
    const response = await handler({ httpMethod: "GET", headers: {} } as unknown as HandlerEvent, {} as never);
    expect((response as { statusCode: number }).statusCode).toBe(405);
    const ok = await post({ token: signSpeech("Hello there.") });
    expect(ok.headers["Access-Control-Allow-Origin"]).toBeUndefined();
  });
});
