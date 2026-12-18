// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, hasSpeechBudget, monthlyCharBudget, recordSpeechSpend, resetRateLimitMemory } from "./rate-limit";

beforeEach(() => {
  resetRateLimitMemory();
  // Provider settings decide the default budget, so start from a clean environment.
  for (const name of ["GOOGLE_TTS_API_KEY", "ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID", "TTS_PROVIDER", "TTS_MONTHLY_CHAR_BUDGET"]) delete process.env[name];
});

describe("checkRateLimit (memory fallback)", () => {
  it("allows a burst then blocks with a retry time", async () => {
    const now = 1_700_000_000_000;
    for (let i = 0; i < 6; i += 1) expect((await checkRateLimit("1.2.3.4", undefined, now)).allowed).toBe(true);
    const blocked = await checkRateLimit("1.2.3.4", undefined, now);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
    expect(blocked.retryAfter).toBeLessThanOrEqual(60);
  });

  it("tracks each address separately", async () => {
    const now = 1_700_000_000_000;
    for (let i = 0; i < 6; i += 1) await checkRateLimit("1.2.3.4", undefined, now);
    expect((await checkRateLimit("5.6.7.8", undefined, now)).allowed).toBe(true);
  });

  it("opens again in the next minute window", async () => {
    const now = 1_700_000_000_000;
    for (let i = 0; i < 6; i += 1) await checkRateLimit("1.2.3.4", undefined, now);
    expect((await checkRateLimit("1.2.3.4", undefined, now + 61_000)).allowed).toBe(true);
  });

  it("enforces the daily cap across minutes", async () => {
    const start = 1_700_000_000_000;
    let allowed = 0;
    for (let minute = 0; minute < 30; minute += 1) {
      for (let i = 0; i < 6; i += 1) {
        if ((await checkRateLimit("1.2.3.4", undefined, start + minute * 60_000)).allowed) allowed += 1;
      }
    }
    expect(allowed).toBe(40);
  });
});

describe("monthly speech budget (memory fallback)", () => {
  const now = Date.UTC(2026, 11, 17);

  it("allows spend until the budget is used, then refuses", async () => {
    process.env.TTS_MONTHLY_CHAR_BUDGET = "300";
    expect(await hasSpeechBudget(160, undefined, now)).toBe(true);
    await recordSpeechSpend(160, undefined, now);
    expect(await hasSpeechBudget(160, undefined, now)).toBe(false);
    expect(await hasSpeechBudget(140, undefined, now)).toBe(true);
    delete process.env.TTS_MONTHLY_CHAR_BUDGET;
  });

  it("starts fresh in a new month", async () => {
    process.env.TTS_MONTHLY_CHAR_BUDGET = "100";
    await recordSpeechSpend(100, undefined, now);
    expect(await hasSpeechBudget(50, undefined, now)).toBe(false);
    expect(await hasSpeechBudget(50, undefined, Date.UTC(2027, 0, 2))).toBe(true);
    delete process.env.TTS_MONTHLY_CHAR_BUDGET;
  });

  it("defaults to a budget below the 10k free allowance", () => {
    delete process.env.TTS_MONTHLY_CHAR_BUDGET;
    expect(monthlyCharBudget()).toBeLessThan(10_000);
  });
});
