// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isSpeechConfigured, SPEECH_TOKEN_TTL_MS, signSpeech, verifySpeech } from "./speech-token";
import { ABSOLUTE_MAX_SPOKEN_CHARS } from "./spoken-answer";

const original = { key: process.env.ELEVENLABS_API_KEY, voice: process.env.ELEVENLABS_VOICE_ID };

beforeEach(() => {
  process.env.ELEVENLABS_API_KEY = "test-key";
  process.env.ELEVENLABS_VOICE_ID = "test-voice";
  delete process.env.GOOGLE_TTS_API_KEY;
  delete process.env.TTS_PROVIDER;
});

afterEach(() => {
  process.env.ELEVENLABS_API_KEY = original.key;
  process.env.ELEVENLABS_VOICE_ID = original.voice;
  if (original.key === undefined) delete process.env.ELEVENLABS_API_KEY;
  if (original.voice === undefined) delete process.env.ELEVENLABS_VOICE_ID;
});

describe("speech tokens", () => {
  it("round-trips the bound text", () => {
    const token = signSpeech("Hello there.");
    expect(token).toBeTruthy();
    expect(verifySpeech(token)).toBe("Hello there.");
  });

  it("rejects tampered payloads and signatures", () => {
    const token = signSpeech("Hello there.")!;
    const [payload, signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ t: "Anything I like", e: Date.now() + 60_000 })).toString("base64url");
    expect(verifySpeech(`${forged}.${signature}`)).toBeNull();
    expect(verifySpeech(`${payload}.${signature.slice(0, -2)}AA`)).toBeNull();
    expect(verifySpeech(`${payload}.${signature}.extra`)).toBeNull();
    expect(verifySpeech("garbage")).toBeNull();
    expect(verifySpeech(undefined)).toBeNull();
  });

  it("expires", () => {
    const now = Date.now();
    const token = signSpeech("Hello there.", now)!;
    expect(verifySpeech(token, now + SPEECH_TOKEN_TTL_MS - 1)).toBe("Hello there.");
    expect(verifySpeech(token, now + SPEECH_TOKEN_TTL_MS + 1)).toBeNull();
  });

  it("is not valid under a different key", () => {
    const token = signSpeech("Hello there.")!;
    process.env.ELEVENLABS_API_KEY = "another-key";
    expect(verifySpeech(token)).toBeNull();
  });

  it("refuses text over the absolute spoken ceiling", () => {
    expect(verifySpeech(signSpeech("x".repeat(ABSOLUTE_MAX_SPOKEN_CHARS + 1)))).toBeNull();
    expect(verifySpeech(signSpeech("x".repeat(ABSOLUTE_MAX_SPOKEN_CHARS)))).toBeTruthy();
  });

  it("signs under the Google key when Google is the active provider", () => {
    process.env.GOOGLE_TTS_API_KEY = "google-key";
    const token = signSpeech("Hello there.")!;
    expect(verifySpeech(token)).toBe("Hello there.");
    process.env.TTS_PROVIDER = "elevenlabs";
    expect(verifySpeech(token)).toBeNull();
    delete process.env.GOOGLE_TTS_API_KEY;
  });

  it("is unavailable without configuration", () => {
    delete process.env.ELEVENLABS_API_KEY;
    expect(isSpeechConfigured()).toBe(false);
    expect(signSpeech("Hello there.")).toBeNull();
  });

  it("binds tokens to client IP when provided and rejects mismatched IPs", () => {
    const now = Date.now();
    const token = signSpeech("Hello there.", now, "203.0.113.10")!;
    expect(verifySpeech(token, now, "203.0.113.10")).toBe("Hello there.");
    expect(verifySpeech(token, now, "203.0.113.11")).toBeNull();
    expect(verifySpeech(token, now)).toBeNull();
  });
});
