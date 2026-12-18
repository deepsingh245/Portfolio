import fetch from "node-fetch";
import { TtsConfigError, TtsProviderError, type SynthesizedSpeech } from "./shared";

const ENDPOINT = "https://texttospeech.googleapis.com/v1/text:synthesize";
const DEFAULT_VOICE = "en-US-Chirp3-HD-Aoede";

export const googleConfigured = () => Boolean(process.env.GOOGLE_TTS_API_KEY);

/** "en-US-Chirp3-HD-Aoede" -> "en-US". Chirp voice names start with their locale. */
export const languageCodeFor = (voiceName: string) => voiceName.split("-").slice(0, 2).join("-");

export const synthesizeWithGoogle = async (text: string, signal?: AbortSignal): Promise<SynthesizedSpeech> => {
  const apiKey = process.env.GOOGLE_TTS_API_KEY;
  if (!apiKey) throw new TtsConfigError("Google Text-to-Speech is not configured");

  const voiceName = process.env.GOOGLE_TTS_VOICE || DEFAULT_VOICE;
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "X-Goog-Api-Key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: languageCodeFor(voiceName), name: voiceName },
      audioConfig: { audioEncoding: "MP3" },
    }),
    signal: signal as never,
  });

  if (!response.ok) {
    // Google's error body can name the project and key, so it stays in the server logs only.
    const details = await response.text().catch(() => "");
    throw new TtsProviderError(response.status, details.slice(0, 300));
  }

  const payload = (await response.json()) as { audioContent?: string };
  if (!payload.audioContent) throw new TtsProviderError(502, "Google returned no audio");
  return { audio: Buffer.from(payload.audioContent, "base64"), contentType: "audio/mpeg" };
};
