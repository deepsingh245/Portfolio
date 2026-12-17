/**
 * Plays the spoken version of assistant replies.
 *
 * Audio is requested once per message and kept as a blob URL, so replaying never hits the
 * speech endpoint again. Every `play`/`stop` bumps a generation counter, which makes any
 * earlier, still-pending request resolve as "superseded" instead of starting late audio.
 */
export type PlayResult = "playing" | "blocked" | "limited" | "error" | "superseded";

export interface ReplyVoiceOptions {
  endpoint?: string;
  fetchImpl?: typeof fetch;
  createAudio?: () => HTMLAudioElement;
  /** Called when a reply finishes playing on its own. */
  onEnded?: (messageId: string) => void;
}

export class SpeechRequestError extends Error {
  constructor(public readonly status: number) {
    super(`Speech request failed with ${status}`);
  }
}

// A 100ms silent WAV, used to unlock the audio element from a click.
const SILENT_WAV =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=";

export interface ReplyVoice {
  play: (messageId: string, token: string) => Promise<PlayResult>;
  stop: () => void;
  /** Call from a user gesture (the Voice toggle) so later autoplay is allowed. */
  prime: () => void;
  dispose: () => void;
}

export const createReplyVoice = ({
  endpoint = "/.netlify/functions/speech",
  fetchImpl,
  createAudio = () => new Audio(),
  onEnded,
}: ReplyVoiceOptions = {}): ReplyVoice => {
  let audio: HTMLAudioElement | null = null;
  let generation = 0;
  let currentId: string | null = null;
  const cache = new Map<string, Promise<string>>();
  const inflight = new Set<AbortController>();

  const getAudio = () => {
    if (!audio) {
      audio = createAudio();
      audio.preload = "auto";
      audio.addEventListener("ended", () => {
        if (currentId) onEnded?.(currentId);
        currentId = null;
      });
    }
    return audio;
  };

  const request = (messageId: string, token: string) => {
    const cached = cache.get(messageId);
    if (cached) return cached;

    const controller = new AbortController();
    inflight.add(controller);
    const pending = (async () => {
      const response = await (fetchImpl ?? fetch)(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
        signal: controller.signal,
      });
      if (!response.ok) throw new SpeechRequestError(response.status);
      const blob = await response.blob();
      if (blob.size === 0) throw new SpeechRequestError(502);
      return URL.createObjectURL(blob);
    })();

    cache.set(messageId, pending);
    // A failure (or an abort) must not be cached, or a retry could never succeed.
    pending
      .catch(() => cache.delete(messageId))
      .finally(() => inflight.delete(controller));
    return pending;
  };

  const halt = () => {
    generation += 1;
    inflight.forEach((controller) => controller.abort());
    inflight.clear();
    currentId = null;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load?.();
    }
  };

  return {
    async play(messageId, token) {
      halt();
      const mine = generation;
      let url: string;
      try {
        url = await request(messageId, token);
      } catch (error) {
        if (mine !== generation) return "superseded";
        return error instanceof SpeechRequestError && error.status === 429 ? "limited" : "error";
      }
      if (mine !== generation) return "superseded";

      const element = getAudio();
      element.src = url;
      currentId = messageId;
      try {
        await element.play();
      } catch (error) {
        if (mine !== generation) return "superseded";
        currentId = null;
        return (error as { name?: string })?.name === "NotAllowedError" ? "blocked" : "error";
      }
      return mine === generation ? "playing" : "superseded";
    },

    stop: halt,

    prime() {
      try {
        const element = getAudio();
        if (!element.paused || element.src) return;
        element.src = SILENT_WAV;
        void element.play().then(
          () => {
            if (element.src === SILENT_WAV) element.pause();
          },
          () => undefined
        );
      } catch {
        // Autoplay stays best effort; the Play reply button covers the rest.
      }
    },

    dispose() {
      halt();
      cache.forEach((pending) => {
        void pending.then((url) => URL.revokeObjectURL(url), () => undefined);
      });
      cache.clear();
    },
  };
};
