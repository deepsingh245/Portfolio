// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const googleSynth = vi.hoisted(() => vi.fn());
const elevenSynth = vi.hoisted(() => vi.fn());
vi.mock("./providers/google", async () => {
  const actual = await vi.importActual<typeof import("./providers/google")>("./providers/google");
  return { ...actual, synthesizeWithGoogle: googleSynth };
});
vi.mock("./providers/elevenlabs", async () => {
  const actual = await vi.importActual<typeof import("./providers/elevenlabs")>("./providers/elevenlabs");
  return { ...actual, synthesizeWithElevenLabs: elevenSynth };
});

import { getSpeechProfile, synthesizeSpeech, TtsConfigError } from "./tts-provider";

const clear = () => {
  for (const name of ["GOOGLE_TTS_API_KEY", "ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID", "TTS_PROVIDER", "TTS_MONTHLY_CHAR_BUDGET"]) {
    delete process.env[name];
  }
};

beforeEach(() => {
  clear();
  googleSynth.mockReset().mockResolvedValue({ audio: Buffer.from("g"), contentType: "audio/mpeg" });
  elevenSynth.mockReset().mockResolvedValue({ audio: Buffer.from("e"), contentType: "audio/mpeg" });
});

afterEach(clear);

describe("speech provider selection", () => {
  it("is unconfigured by default", async () => {
    expect(getSpeechProfile().provider).toBeNull();
    await expect(synthesizeSpeech("Hi.")).rejects.toBeInstanceOf(TtsConfigError);
  });

  it("prefers Google when it is configured, with roomy whole-reply limits", async () => {
    process.env.GOOGLE_TTS_API_KEY = "g";
    process.env.ELEVENLABS_API_KEY = "e";
    process.env.ELEVENLABS_VOICE_ID = "v";
    const profile = getSpeechProfile();
    expect(profile).toMatchObject({ provider: "google", secret: "g", maxChars: 800 });
    expect(profile.maxSentences).toBe(Number.POSITIVE_INFINITY);
    expect((await synthesizeSpeech("Hi.")).audio.toString()).toBe("g");
  });

  it("uses ElevenLabs, with its frugal limits, when only ElevenLabs is configured", async () => {
    process.env.ELEVENLABS_API_KEY = "e";
    process.env.ELEVENLABS_VOICE_ID = "v";
    expect(getSpeechProfile()).toMatchObject({ provider: "elevenlabs", maxChars: 160, maxSentences: 2, monthlyBudget: 8000 });
    expect((await synthesizeSpeech("Hi.")).audio.toString()).toBe("e");
  });

  it("honours TTS_PROVIDER when that provider is configured, and falls back when it is not", () => {
    process.env.GOOGLE_TTS_API_KEY = "g";
    process.env.ELEVENLABS_API_KEY = "e";
    process.env.ELEVENLABS_VOICE_ID = "v";
    process.env.TTS_PROVIDER = "elevenlabs";
    expect(getSpeechProfile().provider).toBe("elevenlabs");
    delete process.env.ELEVENLABS_API_KEY;
    expect(getSpeechProfile().provider).toBe("google");
  });

  it("lets TTS_MONTHLY_CHAR_BUDGET override the default budget, including 0 to pause", () => {
    process.env.GOOGLE_TTS_API_KEY = "g";
    expect(getSpeechProfile().monthlyBudget).toBe(800_000);
    process.env.TTS_MONTHLY_CHAR_BUDGET = "5000";
    expect(getSpeechProfile().monthlyBudget).toBe(5000);
    process.env.TTS_MONTHLY_CHAR_BUDGET = "0";
    expect(getSpeechProfile().monthlyBudget).toBe(0);
  });
});
