// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HandlerEvent } from "@netlify/functions";

const fetchMock = vi.hoisted(() => vi.fn());
vi.mock("node-fetch", () => ({ default: fetchMock }));

import { handler } from "../functions/contact";
import { resetRateLimitMemory } from "./rate-limit";

const callContact = (
  body: unknown,
  { method = "POST", ip = "198.51.100.20", origin }: { method?: string; ip?: string; origin?: string } = {}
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

beforeEach(() => {
  resetRateLimitMemory();
  fetchMock.mockReset().mockResolvedValue({ ok: true });
  process.env.EMAILJS_SERVICE_ID = "svc";
  process.env.EMAILJS_TEMPLATE_ID = "tpl";
  process.env.EMAILJS_PUBLIC_KEY = "pub";
  process.env.EMAILJS_PRIVATE_KEY = "priv";
  delete process.env.ALLOWED_ORIGIN;
  delete process.env.URL;
});

afterEach(() => {
  delete process.env.EMAILJS_SERVICE_ID;
  delete process.env.EMAILJS_TEMPLATE_ID;
  delete process.env.EMAILJS_PUBLIC_KEY;
  delete process.env.EMAILJS_PRIVATE_KEY;
  delete process.env.ALLOWED_ORIGIN;
  delete process.env.URL;
});

describe("contact function security", () => {
  it("omits wildcard CORS and validates JSON, email format, and field bounds", async () => {
    const badJson = await callContact("{bad", { origin: "https://evil.example" });
    expect(badJson.statusCode).toBe(400);
    expect(badJson.headers["Access-Control-Allow-Origin"]).toBeUndefined();
    expect(badJson.body).not.toContain("SyntaxError");

    expect((await callContact({ name: 123, email: "a@b.com", message: "hi" })).statusCode).toBe(400);
    expect((await callContact({ name: "Ada", email: "not-an-email", message: "hi" })).statusCode).toBe(400);
    expect((await callContact({ name: "Ada", email: "ada@example.com", message: "x".repeat(5001) })).statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rate limits contact submissions per IP", async () => {
    const valid = { name: "Ada", email: "ada@example.com", message: "Hello" };
    for (let i = 0; i < 3; i += 1) {
      expect((await callContact(valid, { ip: "198.51.100.55" })).statusCode).toBe(200);
    }
    const blocked = await callContact(valid, { ip: "198.51.100.55" });
    expect(blocked.statusCode).toBe(429);
    expect(Number(blocked.headers["Retry-After"])).toBeGreaterThan(0);
  });

  it("redacts EmailJS error text and internal exceptions from responses", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 403, statusText: "Forbidden", text: async () => "EmailJS key_secret_leak" });
    const upstreamFail = await callContact({ name: "Ada", email: "ada@example.com", message: "Hi" });
    expect(upstreamFail.statusCode).toBe(502);
    expect(upstreamFail.body).not.toContain("key_secret_leak");

    fetchMock.mockRejectedValueOnce(new Error("internal_socket_detail"));
    const errFail = await callContact({ name: "Ada", email: "ada@example.com", message: "Hi" }, { ip: "198.51.100.56" });
    expect(errFail.statusCode).toBe(500);
    expect(errFail.body).not.toContain("internal_socket_detail");
  });
});
