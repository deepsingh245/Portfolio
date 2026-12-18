// @vitest-environment node
import { describe, expect, it } from "vitest";
import { MAX_SPOKEN_CHARS, toSpokenAnswer } from "./spoken-answer";

describe("toSpokenAnswer", () => {
  it("strips Markdown, links and code", () => {
    const spoken = toSpokenAnswer(
      "## Summary\n**Simrandeep** builds [Kryvex](https://kryvex.app) with `React`.\n```ts\nconst x = 1;\n```\nSee https://example.com for more."
    );
    expect(spoken).not.toMatch(/[#*`]|https?:|const x/);
    expect(spoken).toContain("Simrandeep builds Kryvex with React.");
  });

  it("drops inline code that is a command rather than a name", () => {
    expect(toSpokenAnswer("Run `npm run build --prod` to ship it.")).toBe("Run to ship it.");
  });

  it("keeps at most two sentences", () => {
    expect(toSpokenAnswer("One is short. Two is short. Three is short.")).toBe("One is short. Two is short.");
  });

  it("does not split on abbreviations", () => {
    expect(toSpokenAnswer("He works at Daffodils Software Pvt. Ltd. on HR products.")).toBe(
      "He works at Daffodils Software Pvt. Ltd. on HR products."
    );
  });

  it("never exceeds the cap and ends at a phrase boundary", () => {
    const long = "He designed a multi-tenant HR platform, with recruitment, onboarding, attendance, payroll and performance modules, " +
      "and also integrated independent services over REST while building scheduled background jobs for the whole organisation.";
    const spoken = toSpokenAnswer(long);
    expect(spoken.length).toBeLessThanOrEqual(MAX_SPOKEN_CHARS);
    expect(spoken).toMatch(/[.!?]$/);
    expect(long.startsWith(spoken.slice(0, -1))).toBe(true);
    expect(spoken).not.toMatch(/,\.$/);
  });

  it("drops a second sentence that would overflow instead of cutting it", () => {
    const first = "A".repeat(10) + " is the first sentence.";
    const second = "B".repeat(240) + ".";
    expect(toSpokenAnswer(`${first} ${second}`)).toBe(first);
  });

  it("skips a bare greeting so the key point fits", () => {
    const spoken = toSpokenAnswer(
      "Hello! I'm Simrandeep Singh's portfolio assistant. Simrandeep is a software engineer based in India, specializing in frontend and full-stack product development. He is passionate about turning ideas into sleek, interactive experiences. How can I help?"
    );
    expect(spoken).toContain("software engineer based in India");
    expect(spoken.length).toBeLessThanOrEqual(MAX_SPOKEN_CHARS);
  });

  it("speaks every sentence that fits when there is no sentence limit", () => {
    const reply = "He builds web products. He leads front-end work. He ships fast. He mentors juniors. He cares about accessibility.";
    const spoken = toSpokenAnswer(reply, { maxChars: 800, maxSentences: Infinity });
    expect(spoken).toBe(reply);
  });

  it("drops trailing sentences, not words, when the whole reply is over the cap", () => {
    const sentence = "This sentence is exactly fifty characters long ok.";
    const reply = Array.from({ length: 30 }, () => sentence).join(" ");
    const spoken = toSpokenAnswer(reply, { maxChars: 800, maxSentences: Infinity });
    expect(spoken.length).toBeLessThanOrEqual(800);
    expect(spoken.endsWith(sentence)).toBe(true);
    expect(spoken.split(sentence).length - 1).toBe(15);
  });

  it("flattens lists into plain sentences in whole-reply mode", () => {
    const spoken = toSpokenAnswer("Skills:\n- **React**\n- TypeScript\n- Node.js", { maxChars: 800, maxSentences: Infinity });
    expect(spoken).not.toMatch(/[-*]/);
    expect(spoken).toContain("React");
    expect(spoken).toContain("Node.js");
  });

  it("returns an empty string for empty input", () => {
    expect(toSpokenAnswer("")).toBe("");
    expect(toSpokenAnswer("   \n ")).toBe("");
  });
});
