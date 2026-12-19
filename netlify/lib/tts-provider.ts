import { elevenLabsConfigured, synthesizeWithElevenLabs } from "./providers/elevenlabs";
import { googleConfigured, synthesizeWithGoogle } from "./providers/google";
import { TtsConfigError, TtsProviderError, type SynthesizedSpeech } from "./providers/shared";

export { TtsConfigError, TtsProviderError };
export type { SynthesizedSpeech };

/**
 * The only place that picks and calls a text-to-speech provider. Adding another provider means
 * adding a file under ./providers and one entry in PROFILES and `synthesizeSpeech`.
 */
export type SpeechProvider = "google" | "elevenlabs";

export interface SpeechProfile {
  provider: SpeechProvider | null;
  /** The provider secret, used to derive the key that signs speech tokens. */
  secret: string | null;
  /** Longest spoken answer, in characters (providers bill per character). */
  maxChars: number;
  maxSentences: number;
  /** Site-wide spoken characters per month. */
  monthlyBudget: number;
}

const LIMITS: Record<SpeechProvider, Omit<SpeechProfile, "provider" | "secret">> = {
  // Free plan: 10k characters a month, so replies are kept to a couple of short sentences.
  elevenlabs: { maxChars: 160, maxSentences: 2, monthlyBudget: 8_000 },
  // Whole replies. Budget sits under the free monthly allowance; credits cover anything above.
  google: { maxChars: 800, maxSentences: Number.POSITIVE_INFINITY, monthlyBudget: 800_000 },
};

const isConfigured = (provider: SpeechProvider) => (provider === "google" ? googleConfigured() : elevenLabsConfigured());

const selectProvider = (): SpeechProvider | null => {
  const requested = process.env.TTS_PROVIDER?.toLowerCase();
  if ((requested === "google" || requested === "elevenlabs") && isConfigured(requested)) return requested;
  if (googleConfigured()) return "google";
  if (elevenLabsConfigured()) return "elevenlabs";
  return null;
};

/** Read per call so tests and deploys can change the environment. */
export const getSpeechProfile = (): SpeechProfile => {
  const provider = selectProvider();
  const limits = LIMITS[provider ?? "elevenlabs"];
  const rawBudget = process.env.TTS_MONTHLY_CHAR_BUDGET;
  const parsedBudget = rawBudget !== undefined && rawBudget.trim() !== "" ? Number(rawBudget) : Number.NaN;
  const monthlyBudget = Number.isFinite(parsedBudget) && parsedBudget >= 0 ? parsedBudget : limits.monthlyBudget;
  const secret =
    provider === "google" ? process.env.GOOGLE_TTS_API_KEY ?? null : provider === "elevenlabs" ? process.env.ELEVENLABS_API_KEY ?? null : null;
  return { provider, secret, ...limits, monthlyBudget };
};

export const synthesizeSpeech = async (text: string, signal?: AbortSignal): Promise<SynthesizedSpeech> => {
  const { provider } = getSpeechProfile();
  if (provider === "google") return synthesizeWithGoogle(text, signal);
  if (provider === "elevenlabs") return synthesizeWithElevenLabs(text, signal);
  throw new TtsConfigError("No text-to-speech provider is configured");
};
