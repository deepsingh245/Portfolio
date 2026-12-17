import fetch from "node-fetch";

/**
 * The only place that talks to a text-to-speech provider. To move to another provider
 * (for example Google Chirp 3 HD), replace the body of `synthesizeSpeech` and keep its signature.
 */
export interface SynthesizedSpeech {
  audio: Buffer;
  contentType: "audio/mpeg";
}

export class TtsConfigError extends Error {}

export class TtsProviderError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

const ELEVENLABS_MODEL = "eleven_flash_v2_5";

export const synthesizeSpeech = async (text: string, signal?: AbortSignal): Promise<SynthesizedSpeech> => {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) throw new TtsConfigError("ElevenLabs is not configured");

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({ text, model_id: ELEVENLABS_MODEL }),
      signal: signal as never,
    }
  );

  if (!response.ok) {
    // The body can echo account details, so it stays in the server logs only.
    const details = await response.text().catch(() => "");
    throw new TtsProviderError(response.status, details.slice(0, 300));
  }

  return { audio: Buffer.from(await response.arrayBuffer()), contentType: "audio/mpeg" };
};
