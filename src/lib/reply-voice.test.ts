import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createReplyVoice } from "./reply-voice";

const makeAudio = () => {
  const listeners: Record<string, () => void> = {};
  const element = {
    preload: "",
    src: "",
    paused: true,
    play: vi.fn(async () => {
      element.paused = false;
    }),
    pause: vi.fn(() => {
      element.paused = true;
    }),
    load: vi.fn(),
    removeAttribute: vi.fn((name: string) => {
      if (name === "src") element.src = "";
    }),
    addEventListener: vi.fn((event: string, handler: () => void) => {
      listeners[event] = handler;
    }),
    finish: () => listeners.ended?.(),
  };
  return element;
};

const audioResponse = () => ({ ok: true, status: 200, blob: async () => new Blob(["mp3"]) });

let urlCount = 0;
beforeEach(() => {
  urlCount = 0;
  vi.stubGlobal("URL", Object.assign(URL, {
    createObjectURL: vi.fn(() => `blob:reply-${++urlCount}`),
    revokeObjectURL: vi.fn(),
  }));
});
afterEach(() => vi.unstubAllGlobals());

const setup = (fetchImpl: ReturnType<typeof vi.fn>, onEnded = vi.fn()) => {
  const audio = makeAudio();
  const voice = createReplyVoice({ fetchImpl: fetchImpl as unknown as typeof fetch, createAudio: () => audio as unknown as HTMLAudioElement, onEnded });
  return { audio, voice, onEnded };
};

describe("createReplyVoice", () => {
  it("fetches the reply audio and autoplays it", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(audioResponse());
    const { audio, voice } = setup(fetchImpl);

    await expect(voice.play("m1", "token-1")).resolves.toBe("playing");
    expect(fetchImpl).toHaveBeenCalledWith(
      "/.netlify/functions/speech",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ token: "token-1" }) })
    );
    expect(audio.src).toBe("blob:reply-1");
    expect(audio.play).toHaveBeenCalledTimes(1);
  });

  it("replays from the cached audio without a second speech request", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(audioResponse());
    const { audio, voice } = setup(fetchImpl);

    await voice.play("m1", "token-1");
    audio.finish();
    await voice.play("m1", "token-1");
    await voice.play("m1", "token-1");

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(audio.play).toHaveBeenCalledTimes(3);
  });

  it("reports blocked autoplay, then plays manually from the cache", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(audioResponse());
    const { audio, voice } = setup(fetchImpl);
    audio.play.mockRejectedValueOnce(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));

    await expect(voice.play("m1", "token-1")).resolves.toBe("blocked");
    await expect(voice.play("m1", "token-1")).resolves.toBe("playing");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("only lets the latest of rapid consecutive replies play", async () => {
    const resolvers: Array<(value: unknown) => void> = [];
    const signals: AbortSignal[] = [];
    const fetchImpl = vi.fn((_url: string, init: RequestInit) => {
      signals.push(init.signal as AbortSignal);
      return new Promise((resolve, reject) => {
        resolvers.push(resolve);
        init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      });
    });
    const { audio, voice } = setup(fetchImpl);

    const first = voice.play("m1", "token-1");
    const second = voice.play("m2", "token-2");
    expect(signals[0].aborted).toBe(true);

    resolvers[1](audioResponse());
    await expect(first).resolves.toBe("superseded");
    await expect(second).resolves.toBe("playing");
    expect(audio.src).toBe("blob:reply-1");
    expect(audio.play).toHaveBeenCalledTimes(1);
  });

  it("ignores audio that finishes loading after stop()", async () => {
    let resolve!: (value: unknown) => void;
    const fetchImpl = vi.fn(() => new Promise((r) => (resolve = r)));
    const { audio, voice } = setup(fetchImpl);

    const pending = voice.play("m1", "token-1");
    voice.stop();
    resolve(audioResponse());

    await expect(pending).resolves.toBe("superseded");
    expect(audio.play).not.toHaveBeenCalled();
  });

  it("stops current playback on stop()", async () => {
    const { audio, voice } = setup(vi.fn().mockResolvedValue(audioResponse()));
    await voice.play("m1", "token-1");
    voice.stop();
    expect(audio.pause).toHaveBeenCalled();
    expect(audio.src).toBe("");
  });

  it("reports failures without caching them, so a retry can succeed", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 502 })
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce(audioResponse());
    const { voice } = setup(fetchImpl);

    await expect(voice.play("m1", "token-1")).resolves.toBe("error");
    await expect(voice.play("m1", "token-1")).resolves.toBe("limited");
    await expect(voice.play("m1", "token-1")).resolves.toBe("playing");
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it("treats a network failure as an error", async () => {
    const { voice } = setup(vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(voice.play("m1", "token-1")).resolves.toBe("error");
  });

  it("tells the caller when a reply finishes", async () => {
    const { audio, voice, onEnded } = setup(vi.fn().mockResolvedValue(audioResponse()));
    await voice.play("m1", "token-1");
    audio.finish();
    expect(onEnded).toHaveBeenCalledWith("m1");
  });

  it("releases cached audio on dispose", async () => {
    const { voice } = setup(vi.fn().mockResolvedValue(audioResponse()));
    await voice.play("m1", "token-1");
    voice.dispose();
    await Promise.resolve();
    await Promise.resolve();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:reply-1");
  });
});
