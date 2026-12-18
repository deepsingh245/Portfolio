/** Conservative defaults (the frugal provider's limits); callers pass the active provider's limits. */
export const MAX_SPOKEN_CHARS = 160;
const DEFAULT_MAX_SENTENCES = 2;
/** Hard ceiling for any spoken text, whatever the provider. */
export const ABSOLUTE_MAX_SPOKEN_CHARS = 1000;

export interface SpokenLimits {
  maxChars?: number;
  /** Use Infinity to speak every sentence that fits. */
  maxSentences?: number;
}

/** Words that end in a period without ending a sentence. */
const ABBREVIATIONS = /(?:^|\s)(?:pvt|ltd|inc|co|corp|vs|mr|mrs|ms|dr|sr|jr|st|e\.g|i\.e|etc|approx)$/i;

const stripFormatting = (input: string) =>
  input
    // Fenced and indented code never reads well aloud.
    .replace(/```[\s\S]*?(?:```|$)/g, " ")
    // Inline code: keep plain identifiers (React, useState), drop commands and snippets.
    .replace(/`([^`]*)`/g, (_, code: string) => (/^[\w.\- ]{1,24}$/.test(code) && code.split(" ").length <= 2 ? code : " "))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, " ")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s{0,3}>\s?/gm, "")
    .replace(/^\s*(?:[-*+•]|\d+[.)])\s+/gm, "")
    .replace(/(\*\*|__|\*|_|~~)(\S(?:[\s\S]*?\S)?)\1/g, "$2")
    .replace(/[*_~|]/g, " ")
    .replace(/([.!?:;,])\s*\n+\s*/g, "$1 ")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/\s+/g, " ")
    .replace(/(?:\.\s*){2,}/g, ". ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .replace(/^[\s.,;:]+/, "")
    .trim();

const splitSentences = (text: string) => {
  const sentences: string[] = [];
  let start = 0;
  const boundary = /[.!?]+["')\]]*(?=\s|$)/g;
  let match: RegExpExecArray | null;
  while ((match = boundary.exec(text))) {
    const end = match.index + match[0].length;
    const candidate = text.slice(start, match.index);
    const next = text.slice(end).trimStart();
    // A period after an abbreviation or before a lowercase word keeps the sentence going.
    if (match[0].startsWith(".") && (ABBREVIATIONS.test(candidate) || /^[a-z]/.test(next))) continue;
    sentences.push(text.slice(start, end).trim());
    start = end;
  }
  const rest = text.slice(start).trim();
  if (rest) sentences.push(rest);
  return sentences;
};

/** A bare "Hello!" or "Sure." costs credits and says nothing, so it is not spoken when more follows. */
const dropInterjections = (sentences: string[]) => {
  const kept = sentences.filter((sentence, i) => sentence.length > 12 || i === sentences.length - 1);
  return kept.length ? kept : sentences;
};

/** Cut an over-long sentence at the last clause break, or the last word, before `max`. */
const cutAtPhrase = (text: string, max: number) => {
  const window = text.slice(0, max);
  const clause = Math.max(window.lastIndexOf(", "), window.lastIndexOf("; "), window.lastIndexOf(": "), window.lastIndexOf(" — "), window.lastIndexOf(" - "));
  const cut = clause > max * 0.4 ? clause : window.lastIndexOf(" ");
  const head = (cut > 0 ? window.slice(0, cut) : window).replace(/[\s,;:\-—–]+$/, "");
  return head ? head + "." : "";
};

/**
 * Turn a written reply into one or two conversational sentences for speech:
 * no Markdown, links or code, capped at `max` characters, ending on a phrase boundary.
 */
export const toSpokenAnswer = (input: string, limits: SpokenLimits = {}): string => {
  const max = Math.min(limits.maxChars ?? MAX_SPOKEN_CHARS, ABSOLUTE_MAX_SPOKEN_CHARS);
  const maxSentences = limits.maxSentences ?? DEFAULT_MAX_SENTENCES;
  const text = stripFormatting(input ?? "");
  if (!text) return "";

  const picked: string[] = [];
  let length = 0;
  for (const sentence of dropInterjections(splitSentences(text)).slice(0, maxSentences)) {
    const next = length + (picked.length ? 1 : 0) + sentence.length;
    if (next > max) break;
    picked.push(sentence);
    length = next;
  }

  if (picked.length === 0) return cutAtPhrase(splitSentences(text)[0] ?? text, max);

  const spoken = picked.join(" ");
  return /[.!?]["')\]]*$/.test(spoken) ? spoken : spoken + ".";
};
