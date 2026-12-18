import { createHash } from "node:crypto";
import { connectLambda, getStore } from "@netlify/blobs";
import { getSpeechProfile } from "./tts-provider";

export type BlobsEvent = Parameters<typeof connectLambda>[0];

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the blocking window resets. */
  retryAfter: number;
}

// Per visitor: a short burst limit and a daily limit (each reply is at most MAX_SPOKEN_CHARS characters).
const WINDOWS = [
  { name: "m", ms: 60_000, limit: 6 },
  { name: "d", ms: 86_400_000, limit: 40 },
] as const;

/** Site-wide characters per calendar month, kept under the active provider's free allowance. */
export const monthlyCharBudget = () => getSpeechProfile().monthlyBudget;

const monthKey = (now: number) => `budget:${new Date(now).toISOString().slice(0, 7)}`;

const memory = new Map<string, number>();

const hashIp = (ip: string) => createHash("sha256").update(ip).digest("hex").slice(0, 32);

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

/**
 * Fixed-window per-IP limit, stored in Netlify Blobs so it holds across function instances.
 * Counters are read-then-written (not atomic), so treat the limit as best effort. When Blobs is
 * unavailable it degrades to an in-memory counter instead of failing the request.
 */
export const checkRateLimit = async (
  ip: string,
  event?: BlobsEvent,
  now = Date.now()
): Promise<RateLimitResult> => {
  const id = hashIp(ip || "unknown");
  const run = async (counter: Counter): Promise<RateLimitResult> => {
    const slots = WINDOWS.map((window) => {
      const index = Math.floor(now / window.ms);
      return { ...window, key: `${id}:${window.name}:${index}`, previous: `${id}:${window.name}:${index - 1}`, resetIn: Math.ceil(((index + 1) * window.ms - now) / 1000) };
    });
    const counts = await Promise.all(slots.map((slot) => counter.get(slot.key)));
    const blocked = slots.find((slot, i) => counts[i] >= slot.limit);
    if (blocked) return { allowed: false, retryAfter: Math.max(1, blocked.resetIn) };
    await Promise.all(slots.map((slot, i) => counter.set(slot.key, counts[i] + 1)));
    // Drop last window's counters so the store does not grow without bound.
    void Promise.all(slots.map((slot) => counter.remove(slot.previous))).catch(() => undefined);
    return { allowed: true, retryAfter: 0 };
  };

  return withCounter(event, run);
};

/** Runs against Blobs when available, otherwise (or if Blobs fails) against in-memory counters. */
const withCounter = async <T>(event: BlobsEvent | undefined, run: (counter: Counter) => Promise<T>): Promise<T> => {
  const blobs = blobCounter(event);
  if (blobs) {
    try {
      return await run(blobs);
    } catch (error) {
      console.error("Rate limit store failed, using memory", error);
    }
  }
  return run(memoryCounter);
};

/** True while this month's spoken characters plus `characters` still fit in the budget. */
export const hasSpeechBudget = (characters: number, event?: BlobsEvent, now = Date.now()) =>
  withCounter(event, async (counter) => (await counter.get(monthKey(now))) + characters <= monthlyCharBudget());

/** Record characters actually synthesized. Non-atomic, so the default budget leaves headroom. */
export const recordSpeechSpend = (characters: number, event?: BlobsEvent, now = Date.now()) =>
  withCounter(event, async (counter) => {
    const key = monthKey(now);
    await counter.set(key, (await counter.get(key)) + characters);
  });

/** Test helper. */
export const resetRateLimitMemory = () => memory.clear();
