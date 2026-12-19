import { createHash } from "node:crypto";
import { connectLambda, getStore } from "@netlify/blobs";
import { getSpeechProfile } from "./tts-provider";

export type BlobsEvent = Parameters<typeof connectLambda>[0];

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the blocking window resets. */
  retryAfter: number;
}

export interface RateLimitWindow {
  readonly name: string;
  readonly ms: number;
  readonly limit: number;
}

// Per visitor: a short burst limit and a daily limit (each reply is at most MAX_SPOKEN_CHARS characters).
const SPEECH_WINDOWS: readonly RateLimitWindow[] = [
  { name: "m", ms: 60_000, limit: 6 },
  { name: "d", ms: 86_400_000, limit: 40 },
];

export const CHAT_WINDOWS: readonly RateLimitWindow[] = [
  { name: "m", ms: 60_000, limit: 12 },
  { name: "d", ms: 86_400_000, limit: 80 },
];

export const CONTACT_WINDOWS: readonly RateLimitWindow[] = [
  { name: "m", ms: 60_000, limit: 3 },
  { name: "d", ms: 86_400_000, limit: 10 },
];

/** Site-wide characters per calendar month, kept under the active provider's free allowance. */
export const monthlyCharBudget = () => getSpeechProfile().monthlyBudget;

export const monthlyChatBudget = () => {
  const raw = process.env.CHAT_MONTHLY_REQUEST_BUDGET;
  const parsed = raw !== undefined && raw.trim() !== "" ? Number(raw) : Number.NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 10_000;
};

const monthKey = (prefix: string, now: number) => `${prefix}:${new Date(now).toISOString().slice(0, 7)}`;

const memory = new Map<string, number>();

export const hashIp = (ip: string) => createHash("sha256").update(ip || "unknown").digest("hex").slice(0, 32);

interface Counter {
  get(key: string): Promise<number>;
  set(key: string, value: number): Promise<void>;
  remove(key: string): Promise<void>;
}

const memoryCounter: Counter = {
  get: async (key) => memory.get(key) ?? 0,
  set: async (key, value) => {
    memory.set(key, value);
  },
  remove: async (key) => {
    memory.delete(key);
  },
};

const isDeployedNetlify = () => Boolean(process.env.CONTEXT && process.env.NETLIFY_DEV !== "true");

const blobCounter = (event?: BlobsEvent): Counter | null => {
  try {
    // v1 (Lambda-compatible) handlers must hand the event over before using Blobs.
    if (event) connectLambda(event);
    const store = getStore("tts-rate");
    return {
      get: async (key) => {
        const value = (await store.get(key, { type: "json" })) as { count?: number } | null;
        return value?.count ?? 0;
      },
      set: async (key, value) => {
        await store.setJSON(key, { count: value });
      },
      remove: async (key) => {
        await store.delete(key);
      },
    };
  } catch {
    // No Blobs context (local run, tests): fall back to per-instance memory.
    return null;
  }
};

/** Runs against Blobs when available; fails closed in deployed Netlify if Blobs fails, else uses memory. */
const withCounter = async <T>(
  event: BlobsEvent | undefined,
  run: (counter: Counter) => Promise<T>,
  onProdFailure?: () => T
): Promise<T> => {
  const blobs = blobCounter(event);
  if (blobs) {
    try {
      return await run(blobs);
    } catch (error) {
      console.error("Rate limit store failed", error);
      if (isDeployedNetlify() && onProdFailure) return onProdFailure();
    }
  } else if (isDeployedNetlify() && onProdFailure) {
    console.error("Rate limit store unavailable in deployed Netlify environment");
    return onProdFailure();
  }
  return run(memoryCounter);
};

/**
 * Fixed-window per-IP limit scoped by endpoint name, stored in Netlify Blobs so it holds across instances.
 * Fails closed in deployed Netlify if Blobs is unavailable.
 */
export const checkScopedRateLimit = async (
  scope: string,
  ip: string,
  windows: readonly RateLimitWindow[],
  event?: BlobsEvent,
  now = Date.now()
): Promise<RateLimitResult> => {
  const id = hashIp(ip);
  const run = async (counter: Counter): Promise<RateLimitResult> => {
    const slots = windows.map((window) => {
      const index = Math.floor(now / window.ms);
      return {
        ...window,
        key: `${scope}:${id}:${window.name}:${index}`,
        previous: `${scope}:${id}:${window.name}:${index - 1}`,
        resetIn: Math.ceil(((index + 1) * window.ms - now) / 1000),
      };
    });
    const counts = await Promise.all(slots.map((slot) => counter.get(slot.key)));
    const blocked = slots.find((slot, i) => counts[i] >= slot.limit);
    if (blocked) return { allowed: false, retryAfter: Math.max(1, blocked.resetIn) };
    await Promise.all(slots.map((slot, i) => counter.set(slot.key, counts[i] + 1)));
    // Drop last window's counters so the store does not grow without bound.
    void Promise.all(slots.map((slot) => counter.remove(slot.previous))).catch(() => undefined);
    return { allowed: true, retryAfter: 0 };
  };

  return withCounter(event, run, () => ({ allowed: false, retryAfter: 60 }));
};

export const checkRateLimit = (ip: string, event?: BlobsEvent, now = Date.now()) =>
  checkScopedRateLimit("speech", ip, SPEECH_WINDOWS, event, now);

/** True while this month's spoken characters plus `characters` still fit in the budget. */
export const hasSpeechBudget = (characters: number, event?: BlobsEvent, now = Date.now()) =>
  withCounter(
    event,
    async (counter) => (await counter.get(monthKey("budget", now))) + characters <= monthlyCharBudget(),
    () => false
  );

/** Record characters actually synthesized. */
export const recordSpeechSpend = (characters: number, event?: BlobsEvent, now = Date.now()) =>
  withCounter(event, async (counter) => {
    const key = monthKey("budget", now);
    await counter.set(key, (await counter.get(key)) + characters);
  });

/** True while this month's chat requests still fit in the monthly chat budget. */
export const hasChatBudget = (event?: BlobsEvent, now = Date.now()) =>
  withCounter(
    event,
    async (counter) => (await counter.get(monthKey("chat-budget", now))) + 1 <= monthlyChatBudget(),
    () => false
  );

export const recordChatSpend = (event?: BlobsEvent, now = Date.now()) =>
  withCounter(event, async (counter) => {
    const key = monthKey("chat-budget", now);
    await counter.set(key, (await counter.get(key)) + 1);
  });

/** Test helper. */
export const resetRateLimitMemory = () => memory.clear();
