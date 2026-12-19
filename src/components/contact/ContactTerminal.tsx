import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { portfolioKnowledge } from "@/data/profile";
import { cn } from "@/lib/utils";

type LineKind = "cmd" | "out" | "ok" | "err" | "hint" | "link";

interface Line {
  id: number;
  kind: LineKind;
  text: string;
  href?: string;
  prompt?: string;
}

type Mode = "idle" | "name" | "email" | "message" | "confirm" | "sending";

interface Draft {
  name: string;
  email: string;
  message: string;
}

const { identity, experience, projects } = portfolioKnowledge;
const role = experience[0];
const linkOf = (kind: string) => identity.links.find((link) => link.kind === kind);

const ENDPOINT = "/.netlify/functions/contact";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LENGTH: Record<Mode, number> = { idle: 200, name: 120, email: 254, message: 5000, confirm: 10, sending: 0 };

const COMMANDS = ["send", "email", "linkedin", "github", "x", "resume", "whoami", "skills", "projects", "experience", "status", "help", "clear"] as const;
const MENU_ALIASES: Record<string, string> = { "1": "send", "2": "email", "3": "linkedin", "4": "github", "5": "resume", "6": "projects" };

const PROMPT = "guest@simran:~$";
const promptFor: Record<Mode, string> = {
  idle: PROMPT,
  name: "your name ›",
  email: "your email ›",
  message: "message ›",
  confirm: "send it? (y/n) ›",
  sending: "…",
};

const chipsFor = (mode: Mode): string[] => {
  if (mode === "idle") return ["send", "email", "linkedin", "github", "resume", "projects", "help"];
  if (mode === "confirm") return ["yes", "no"];
  if (mode === "sending") return [];
  return ["cancel"];
};

let nextId = 0;
const line = (kind: LineKind, text: string, extra: Partial<Line> = {}): Line => ({ id: nextId++, kind, text, ...extra });

const menu = (): Line[] => [
  line("hint", "pick a number or type a command:"),
  line("out", "  [1] send       leave me a message (I'll guide you)"),
  line("out", "  [2] email      write to me directly"),
  line("out", "  [3] linkedin   let's connect"),
  line("out", "  [4] github     browse the code"),
  line("out", "  [5] resume     grab the résumé"),
  line("out", "  [6] projects   what I've built"),
  line("hint", "more: whoami · skills · experience · status · help · clear"),
];

const boot = (): Line[] => [
  line("ok", "● contact shell ready — no forms here, just talk to me."),
  line("out", `${identity.name} · ${role ? `${role.role} @ ${role.company}` : identity.title} · ${identity.location}`),
  line("out", ""),
  ...menu(),
  line("out", ""),
  line("hint", "tip: type send, or click a quick key below. Tab autocompletes, ↑ recalls history."),
];

export const ContactTerminal = () => {
  const [lines, setLines] = useState<Line[]>(boot);
  const [mode, setMode] = useState<Mode>("idle");
  const [draft, setDraft] = useState<Draft>({ name: "", email: "", message: "" });
  const [input, setInput] = useState("");
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasInteracted = useRef(false);

  // Keep the greeting in view on load; follow the conversation once the visitor starts typing.
  useEffect(() => {
    if (!hasInteracted.current) return;
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [lines]);

  const print = useCallback((...next: Line[]) => setLines((current) => [...current, ...next]), []);

  const reset = () => {
    setMode("idle");
    setDraft({ name: "", email: "", message: "" });
  };

  const deliver = async (payload: Draft) => {
    setMode("sending");
    print(line("hint", "transmitting…"));
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Message delivery failed");
      print(
        line("ok", "✔ delivered. Thanks for reaching out!"),
        line("out", `I'll reply to ${payload.email}.`),
        line("hint", "type help to keep exploring.")
      );
      reset();
    } catch {
      print(
        line("err", "✖ the message didn't go through."),
        line("hint", "type y to retry, n to cancel — or use `email` to write directly.")
      );
      setMode("confirm");
    }
  };

  const runCommand = (raw: string) => {
    const [first, ...rest] = raw.toLowerCase().split(/\s+/);
    const command = MENU_ALIASES[first] ?? first;

    switch (command) {
      case "help":
      case "menu":
      case "?":
        return print(...menu());
      case "clear":
        return setLines([]);
      case "send":
      case "message":
      case "contact":
      case "write":
        print(line("out", "let's do it. (type cancel any time)"), line("out", "what's your name?"));
        return setMode("name");
      case "email": {
        const email = linkOf("email");
        return print(line("out", "prefer your own mail app?"), line("link", email?.url.replace("mailto:", "") ?? "email", { href: email?.url }));
      }
      case "linkedin":
      case "github":
      case "x":
      case "resume": {
        const link = linkOf(command);
        return link
          ? print(line("out", `${link.label} →`), line("link", link.url.replace(/^https?:\/\//, ""), { href: link.url }))
          : print(line("err", `no ${command} link available.`));
      }
      case "whoami":
        return print(line("out", `${identity.name} — ${identity.title}`), line("out", identity.intro));
      case "status":
        return print(line("ok", "● open to opportunities"), line("out", role ? `${role.role} @ ${role.company} · ${identity.location}` : identity.location));
      case "skills":
        return print(line("out", role ? role.skills.join(" · ") : "see the technology stack on this page."), line("link", "→ full stack", { href: "#skills" }));
      case "experience":
        return print(...experience.map((item) => line("out", `${item.role} · ${item.company} · ${item.period}`)), line("link", "→ experience", { href: "#experience" }));
      case "projects":
        return print(...projects.filter((project) => project.featured).map((project) => line("out", `• ${project.name}`)), line("link", "→ see them all", { href: "#projects" }));
      case "ls":
        return print(line("out", "about/  experience/  projects/  contact/  resume.pdf"));
      case "coffee":
        return print(line("out", "☕ brewing… ready. Now tell me about your project: send"));
      case "sudo":
        return print(line("ok", rest.join(" ").includes("hire") ? "permission granted 😄 — type send and tell me about the role." : "nice try. Type help instead."));
      case "exit":
        return print(line("out", "there is no escape. Only `send`."));
      default:
        return print(line("err", `command not found: ${first}`), line("hint", "try help — or just type send."));
    }
  };

  const submit = (valueOverride?: string) => {
    const value = (valueOverride ?? input).trim();
    if (mode === "sending") return;
    hasInteracted.current = true;
    setInput("");
    historyIndex.current = -1;

    if (!value) return;
    const lower = value.toLowerCase();

    if (mode === "idle") {
      history.current = [value, ...history.current].slice(0, 30);
      print(line("cmd", value, { prompt: PROMPT }));
      return runCommand(value);
    }

    // Guided flow: echo what was typed (never echo a plain-text message as a command)
    print(line("cmd", value, { prompt: promptFor[mode] }));

    if (lower === "cancel" || lower === "exit") {
      reset();
      return print(line("hint", "cancelled. nothing was sent."));
    }

    if (mode === "name") {
      setDraft((current) => ({ ...current, name: value }));
      print(line("out", `nice to meet you, ${value}.`), line("out", "where can I reach you? (email)"));
      return setMode("email");
    }

    if (mode === "email") {
      if (!EMAIL_PATTERN.test(value)) {
        return print(line("err", "that doesn't look like an email."), line("hint", "try name@example.com"));
      }
      setDraft((current) => ({ ...current, email: value }));
      print(line("out", "what are you working on? (one message — press Enter to submit)"));
      return setMode("message");
    }

    if (mode === "message") {
      const next = { ...draft, message: value };
      setDraft(next);
      print(
        line("out", "── review ─────────────"),
        line("out", `from:    ${next.name} <${next.email}>`),
        line("out", `message: ${value.length > 160 ? value.slice(0, 157) + "…" : value}`),
        line("out", "───────────────────────"),
        line("out", "send it? (y/n)")
      );
      return setMode("confirm");
    }

    if (mode === "confirm") {
      if (["y", "yes"].includes(lower)) return void deliver(draft);
      if (["n", "no"].includes(lower)) {
        reset();
        return print(line("hint", "cancelled. nothing was sent."));
      }
      return print(line("hint", "type y to send or n to cancel."));
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && mode !== "idle" && mode !== "sending") {
      event.preventDefault();
      setInput("");
      reset();
      print(line("hint", "cancelled. nothing was sent."));
      return;
    }
    if (mode !== "idle") return;

    if (event.key === "Tab") {
      event.preventDefault();
      const prefix = input.trim().toLowerCase();
      if (!prefix) return;
      const match = COMMANDS.find((command) => command.startsWith(prefix));
      if (match) setInput(match);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.min(historyIndex.current + 1, history.current.length - 1);
      if (next >= 0) {
        historyIndex.current = next;
        setInput(history.current[next]);
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = historyIndex.current - 1;
      historyIndex.current = next;
      setInput(next >= 0 ? history.current[next] : "");
    }
  };

  const chips = chipsFor(mode);
  const placeholder =
    mode === "idle" ? "type send — or help" :
    mode === "name" ? "e.g. Ada Lovelace" :
    mode === "email" ? "you@example.com" :
    mode === "message" ? "share a project, question, or idea…" :
    mode === "confirm" ? "y / n" : "";

  return (
    <div
      role="group"
      aria-label="Contact terminal"
      className="flex h-[min(78dvh,41rem)] min-h-[30rem] w-full flex-col overflow-hidden rounded-xl border border-[color:var(--terminal-border)] bg-[color:var(--terminal-bg)] font-mono text-[13px] text-[color:var(--terminal-text)] shadow-[var(--elevated-shadow)] sm:text-sm"
      onClick={(event) => {
        if (window.getSelection()?.toString()) return;
        if ((event.target as HTMLElement).closest("a,button")) return;
        inputRef.current?.focus({ preventScroll: true });
      }}
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-[color:var(--terminal-border)] px-4 py-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-red-500" />
          <span className="size-2.5 rounded-full bg-yellow-500" />
          <span className="size-2.5 rounded-full bg-green-500" />
        </div>
        <p className="min-w-0 flex-1 truncate text-center text-xs text-[color:var(--terminal-muted)]">guest@simran: ~/contact — zsh</p>
        <span className="flex items-center gap-1.5 text-[11px] text-[color:var(--terminal-success)]">
          <span className="size-1.5 animate-pulse rounded-full bg-[color:var(--terminal-success)]" aria-hidden="true" />
          online
        </span>
      </div>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overflow-x-hidden px-4 py-4 leading-6 sm:px-5"
      >
        {lines.map((entry) => (
          <p key={entry.id} className={cn("whitespace-pre-wrap break-words", entry.kind === "cmd" && "studio-terminal-entry pt-1 font-semibold", entry.kind === "out" && "min-h-6", entry.kind === "hint" && "text-[color:var(--terminal-muted)]", entry.kind === "ok" && "text-[color:var(--terminal-success)]", entry.kind === "err" && "text-red-500 dark:text-red-400")}>
            {entry.kind === "cmd" && <span className="mr-2 text-[color:var(--terminal-success)]">{entry.prompt}</span>}
            {entry.kind === "link" ? (
              <a
                href={entry.href}
                {...(entry.href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="text-[color:var(--terminal-success)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {entry.text}
              </a>
            ) : (
              entry.text
            )}
          </p>
        ))}
      </div>

      <div className="shrink-0 border-t border-[color:var(--terminal-border)]">
        <form
          onSubmit={(event) => { event.preventDefault(); submit(); }}
          className="flex items-center gap-2 px-4 py-3 sm:px-5"
        >
          <label htmlFor="contact-terminal-input" className="shrink-0 text-[color:var(--terminal-success)]">
            {promptFor[mode]}
          </label>
          <input
            ref={inputRef}
            id="contact-terminal-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            disabled={mode === "sending"}
            maxLength={MAX_LENGTH[mode] || undefined}
            type="text"
            inputMode={mode === "email" ? "email" : "text"}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Terminal command"
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent py-1 text-[color:var(--terminal-text)] caret-[color:var(--terminal-success)] outline-none placeholder:text-[color:var(--terminal-muted)]/70"
          />
          <button
            type="submit"
            disabled={mode === "sending"}
            className="hidden min-h-9 rounded-md border border-[color:var(--terminal-border)] px-3 text-xs text-[color:var(--terminal-muted)] hover:text-[color:var(--terminal-text)] focus-visible:outline-2 focus-visible:outline-offset-2 sm:inline-flex sm:items-center"
          >
            ↵ run
          </button>
        </form>
        {chips.length > 0 && (
          <div role="group" aria-label="Quick commands" className="flex flex-wrap items-center gap-2 border-t border-[color:var(--terminal-border)] px-4 py-2.5 sm:px-5">
            <span className="mr-1 text-[11px] uppercase tracking-[0.12em] text-[color:var(--terminal-muted)]">quick keys</span>
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => { submit(chip); inputRef.current?.focus({ preventScroll: true }); }}
                className="min-h-9 rounded-md border border-[color:var(--terminal-border)] px-3 text-xs text-[color:var(--terminal-text)] transition-colors hover:border-[color:var(--terminal-success)] hover:text-[color:var(--terminal-success)] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {chip}
              </button>
            ))}
            <span className="ml-auto hidden text-[11px] text-[color:var(--terminal-muted)] md:inline">Tab autocomplete · ↑ history · Esc cancel</span>
          </div>
        )}
      </div>
    </div>
  );
};
