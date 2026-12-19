// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HandlerEvent } from "@netlify/functions";

const fetchMock = vi.hoisted(() => vi.fn());
vi.mock("node-fetch", () => ({ default: fetchMock }));

import { handler } from "../functions/chat";
import { resetRateLimitMemory } from "./rate-limit";

const callChat = (
  body: unknown,
  { method = "POST", ip = "198.51.100.1", origin }: { method?: string; ip?: string; origin?: string } = {}
) =>
  handler(
    {
      httpMethod: method,
      body: typeof body === "string" ? body : JSON.stringify(body),
      headers: {
        "x-nf-client-connection-ip": ip,
        ...(origin ? { origin } : {}),
      },
    } as unknown as HandlerEvent,
    {} as never
  ) as Promise<{ statusCode: number; headers: Record<string, string>; body: string }>;

const okGemini = (reply = "Simrandeep builds React and TypeScript apps.") => ({
  ok: true,
  json: async () => ({
    candidates: [
      {
        content: {
          parts: [{ text: JSON.stringify({ reply, citations: ["Identity"], suggestedQuestions: ["Skills?"] }) }],
        },
      },
    ],
  }),
});

beforeEach(() => {
  resetRateLimitMemory();
  fetchMock.mockReset().mockResolvedValue(okGemini());
  process.env.GOOGLE_AI_API_KEY = "test-ai-key";
  delete process.env.ALLOWED_ORIGIN;
  delete process.env.URL;
  delete process.env.CHAT_MONTHLY_REQUEST_BUDGET;
});

afterEach(() => {
  delete process.env.GOOGLE_AI_API_KEY;
  delete process.env.ALLOWED_ORIGIN;
  delete process.env.URL;
  delete process.env.CHAT_MONTHLY_REQUEST_BUDGET;
});

describe("chat function security", () => {
  it("omits wildcard CORS by default and echoes only matching ALLOWED_ORIGIN", async () => {
    const res1 = await callChat({ messages: [{ role: "user", content: "Hi" }] }, { origin: "https://evil.example" });
    expect(res1.headers["Access-Control-Allow-Origin"]).toBeUndefined();

    process.env.ALLOWED_ORIGIN = "https://portfolio.example";
    const res2 = await callChat({}, { method: "OPTIONS", origin: "https://portfolio.example" });
    expect(res2.statusCode).toBe(204);
    expect(res2.headers["Access-Control-Allow-Origin"]).toBe("https://portfolio.example");
  });

  it("returns 400 on malformed JSON and rejects oversized messages", async () => {
    expect((await callChat("{bad")).statusCode).toBe(400);
    expect((await callChat({ messages: [{ role: "user", content: "a".repeat(1001) }] })).statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("separates systemInstruction from user contents and sends API key via header", async () => {
    const res = await callChat({ messages: [{ role: "user", content: "What stack?" }] });
    expect(res.statusCode).toBe(200);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).not.toContain("key=");
    expect(init.headers["x-goog-api-key"]).toBe("test-ai-key");
    const sent = JSON.parse(init.body);
    expect(sent.systemInstruction.parts[0].text).toContain("Simrandeep Singh's portfolio assistant");
    expect(sent.contents).toEqual([{ role: "user", parts: [{ text: "What stack?" }] }]);
  });

  it("rate limits excessive requests per IP", async () => {
    for (let i = 0; i < 12; i += 1) {
      expect((await callChat({ messages: [{ role: "user", content: "Hi" }] }, { ip: "198.51.100.9" })).statusCode).toBe(200);
    }
    const blocked = await callChat({ messages: [{ role: "user", content: "Hi" }] }, { ip: "198.51.100.9" });
    expect(blocked.statusCode).toBe(429);
    expect(Number(blocked.headers["Retry-After"])).toBeGreaterThan(0);
  });

  it("does not leak internal exception messages on failure", async () => {
    fetchMock.mockRejectedValue(new Error("secret_internal_connection_string"));
    const res = await callChat({ messages: [{ role: "user", content: "Hi" }] });
    expect(res.statusCode).toBe(500);
    expect(res.body).not.toContain("secret_internal_connection_string");
  });
});
