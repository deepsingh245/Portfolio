import { useEffect, useRef, useState } from "react";
import { portfolioKnowledge } from "@/data/profile";
import { Terminal } from "../ui/terminal";

type Entry = {
  command: string;
  output: string[];
  href?: string;
  linkLabel?: string;
};

const identity = portfolioKnowledge.identity;
const role = portfolioKnowledge.experience[0];
const resume = identity.links.find((link) => link.kind === "resume");

const responses: Record<string, () => Omit<Entry, "command">> = {
  help: () => ({
    output: ["Available: help, whoami, skills, experience, projects, resume, contact, clear"],
  }),
  whoami: () => ({
    output: [identity.name + " — " + identity.title, identity.intro],
  }),
  skills: () => ({
    output: [role ? "Current role: " + role.skills.join(", ") : "See the technology stack."],
    href: "#skills",
    linkLabel: "Explore full stack",
  }),
  experience: () => ({
    output: portfolioKnowledge.experience.map((item) => item.role + " · " + item.company + " · " + item.period),
    href: "#experience",
    linkLabel: "View experience",
  }),
  projects: () => ({
    output: portfolioKnowledge.projects.map((project) => project.name),
    href: "#projects",
    linkLabel: "View projects",
  }),
  resume: () => ({
    output: [resume ? "Résumé is available." : "Résumé link is unavailable."],
    href: resume?.url,
    linkLabel: resume ? "Open résumé" : undefined,
  }),
  contact: () => ({
    output: ["Use the contact form to send a message."],
    href: "#contact",
    linkLabel: "Go to contact form",
  }),
};

export function TerminalBox() {
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const outputRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [entries]);

  const submit = () => {
    const command = input.trim().toLowerCase();
    if (!command) return;
    setInput("");
    if (command === "clear") {
      setEntries([]);
      return;
    }
    const response = Object.prototype.hasOwnProperty.call(responses, command)
      ? responses[command]()
      : { output: ["Command not found. Type help to see available commands."] };
    setEntries((current) => [...current, { command, ...response }]);
  };

  return (
    <Terminal
      sequence={false}
      startOnView={false}
      contentRef={outputRef}
      className="h-full w-full border-[color:var(--terminal-border)] bg-[color:var(--terminal-bg)] text-[color:var(--terminal-text)] shadow-[var(--elevated-shadow)]"
      footer={
        <form
          onSubmit={(event) => { event.preventDefault(); submit(); }}
          className="flex shrink-0 items-center gap-2 border-t border-[color:var(--terminal-border)] px-4 py-2 font-mono text-sm"
        >
          <label htmlFor="portfolio-terminal-command" className="text-[color:var(--terminal-success)]">$</label>
          <input
            id="portfolio-terminal-command"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-label="Terminal command"
            placeholder="Type help and press Enter"
            className="min-w-0 flex-1 bg-transparent text-[color:var(--terminal-text)] outline-none placeholder:text-[color:var(--terminal-muted)] focus-visible:ring-1 focus-visible:ring-[color:var(--terminal-success)]"
          />
        </form>
      }
    >
      <span className="block text-[color:var(--terminal-muted)]">
        Portfolio terminal · type help for commands
      </span>
      {entries.map((entry, index) => (
        <span key={index} className="studio-terminal-entry block">
          <span className="block font-semibold text-[color:var(--terminal-text)]">$ {entry.command}</span>
          {entry.output.map((line, lineIndex) => (
            <span key={lineIndex} className="block text-[color:var(--terminal-muted)]">{line}</span>
          ))}
          {entry.href && entry.linkLabel && (
            <a href={entry.href} className="inline-block text-[color:var(--terminal-success)] underline-offset-2 hover:underline focus-visible:outline-2">
              {entry.linkLabel}
            </a>
          )}
        </span>
      ))}
    </Terminal>
  );
}

export function TerminalDemo() {
  return <TerminalBox />;
}
