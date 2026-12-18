// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchMock = vi.hoisted(() => vi.fn());
vi.mock("node-fetch", () => ({ default: fetchMock }));

import { googleConfigured, languageCodeFor, synthesizeWithGoogle } from "./google";
import { TtsConfigError, TtsProviderError } from "./shared";

beforeEach(() => {
  fetchMock.mockReset();
  process.env.GOOGLE_TTS_API_KEY = "google-key";
  delete process.env.GOOGLE_TTS_VOICE;
});

afterEach(() => {
  delete process.env.GOOGLE_TTS_API_KEY;
  delete process.env.GOOGLE_TTS_VOICE;
});

describe("synthesizeWithGoogle", () => {
  it("calls text:synthesize with the API key header and returns the MP3 bytes", async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ audioContent: Buffer.from("mp3-bytes").toString("base64") }) });

    const result = await synthesizeWithGoogle("Hello there.");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://texttospeech.googleapis.com/v1/text:synthesize");
    expect(init.method).toBe("POST");
    expect(init.headers["X-Goog-Api-Key"]).toBe("google-key");
    expect(url).not.toContain("google-key");
    expect(JSON.parse(init.body)).toEqual({
      input: { text: "Hello there." },
      voice: { languageCode: "en-US", name: "en-US-Chirp3-HD-Aoede" },
      audioConfig: { audioEncoding: "MP3" },
    });
    expect(result.contentType).toBe("audio/mpeg");
    expect(result.audio.toString()).toBe("mp3-bytes");
  });

  it("uses the configured voice and derives its language code", async () => {
    process.env.GOOGLE_TTS_VOICE = "en-IN-Chirp3-HD-Charon";
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ audioContent: "AAAA" }) });
    await synthesizeWithGoogle("Hi.");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).voice).toEqual({
      languageCode: "en-IN",
      name: "en-IN-Chirp3-HD-Charon",
    });
    expect(languageCodeFor("en-GB-Chirp3-HD-Puck")).toBe("en-GB");
  });

  it("keeps Google's error text on the error for server logs only", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403, text: async () => "API key not valid for project 123" });
    const error = await synthesizeWithGoogle("Hi.").catch((e) => e);
    expect(error).toBeInstanceOf(TtsProviderError);
    expect(error.status).toBe(403);
  });

  it("fails when Google returns no audio", async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({}) });
    await expect(synthesizeWithGoogle("Hi.")).rejects.toBeInstanceOf(TtsProviderError);
  });

  it("needs the API key", async () => {
    delete process.env.GOOGLE_TTS_API_KEY;
    expect(googleConfigured()).toBe(false);
    await expect(synthesizeWithGoogle("Hi.")).rejects.toBeInstanceOf(TtsConfigError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
