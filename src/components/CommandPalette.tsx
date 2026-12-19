import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { portfolioKnowledge } from "@/data/profile";
import { projectAnchor } from "@/lib/project-anchor";

type Command = {
  id: string;
  label: string;
  group: string;
  keywords: string;
  target: string;
  kind: "section" | "skills" | "external";
};

const navigation: Command[] = [
  { id: "about", label: "About", group: "Navigate", keywords: "profile introduction", target: "about", kind: "section" },
  { id: "experience", label: "Experience", group: "Navigate", keywords: "work career", target: "experience", kind: "section" },
  { id: "projects", label: "Projects", group: "Navigate", keywords: "work gallery", target: "projects", kind: "section" },
  { id: "achievements", label: "Achievements", group: "Navigate", keywords: "milestones awards", target: "achievements", kind: "section" },
  { id: "skills", label: "Technology stack", group: "Navigate", keywords: "tools skills", target: "skills", kind: "skills" },
  { id: "contact", label: "Contact", group: "Navigate", keywords: "message email", target: "contact", kind: "section" },
];

const projects: Command[] = portfolioKnowledge.projects.map((project) => ({
  id: projectAnchor(project.name),
  label: project.name,
  group: "Project",
  keywords: [project.category, project.description, ...project.techStack].join(" "),
  target: projectAnchor(project.name),
  kind: "section",
}));

const technologies: Command[] = Array.from(
  new Set(portfolioKnowledge.skillCategories.flatMap((category) => category.skills.map((skill) => skill.name)))
).map((name) => ({
  id: projectAnchor("technology-" + name),
  label: name,
  group: "Technology",
  keywords: "skill stack tool",
  target: "skills",
  kind: "skills",
}));

const links: Command[] = portfolioKnowledge.identity.links
  .map((link) => ({
    id: link.kind,
    label: link.label,
    group: "Open link",
    keywords: link.kind,
    target: link.url,
    kind: "external",
  }));

const commands = [...navigation, ...projects, ...technologies, ...links];

const isEditing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || Boolean(target.closest("input, textarea, select, [role='textbox']")));

export const CommandPalette = ({ onClose, isOpen }: { onClose: () => void; isOpen: boolean }) => {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [...navigation, ...links];
    return commands
      .filter((item) => (item.label + " " + item.keywords).toLowerCase().includes(term))
      .slice(0, 12);
  }, [query]);

  useEffect(() => {
    setQuery("");
    setActiveIndex(0);
  }, [isOpen]);

  const run = (command: Command) => {
    onClose();
    if (command.kind === "external") {
      if (command.target.startsWith("mailto:")) {
        window.location.href = command.target;
      } else {
        window.open(command.target, "_blank", "noopener,noreferrer");
      }
      return;
    }

    requestAnimationFrame(() => {
      const element = document.getElementById(command.target);
      window.location.hash = command.target;
      const focusTarget = element?.querySelector<HTMLElement>("h1, h2, h3, summary") ?? element;
      if (focusTarget) {
        focusTarget.tabIndex = -1;
        focusTarget.focus({ preventScroll: true });
      }
      element?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Search portfolio"
      initialFocusRef={inputRef}
      showCloseButton={false}
      className="max-w-xl rounded-lg p-0"
    >
      <div className="flex items-center gap-2 border-b border-border py-1.5 pl-4 pr-1.5">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls="portfolio-command-results"
          aria-activedescendant={results[activeIndex] ? "command-" + results[activeIndex].id : undefined}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); }}
          onKeyDown={(event) => {
            if (!results.length) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) => Math.min(index + 1, results.length - 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            } else if (event.key === "Enter" && results[activeIndex]) {
              event.preventDefault();
              run(results[activeIndex]);
            }
          }}
          placeholder="Search sections, projects, technologies..."
          aria-label="Search sections, projects, and technologies"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <kbd className="hidden shrink-0 font-sans rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">Esc</kbd>
        <button
          type="button"
          onClick={onClose}
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">Close</span>
        </button>
      </div>
      <div id="portfolio-command-results" role="listbox" aria-label="Search results" className="max-h-[min(55vh,420px)] overflow-y-auto p-2">
        {results.length ? results.map((command, index) => (
          <button
            key={command.id}
            id={"command-" + command.id}
            role="option"
            aria-selected={index === activeIndex}
            type="button"
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => run(command)}
            className={"flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring " +
              (index === activeIndex ? "bg-secondary text-foreground" : "text-foreground/85 hover:bg-secondary/60")}
          >
            <span className="min-w-0 truncate">{command.label}</span>
            <span className="flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
              {command.group}
              {command.kind === "external" && <ArrowUpRight className="size-3" aria-hidden="true" />}
            </span>
          </button>
        )) : (
          <p className="px-3 py-5 text-sm text-muted-foreground">No matching sections, projects, or technologies.</p>
        )}
      </div>
      <p className="border-t border-border px-4 py-2 text-[10px] text-muted-foreground">
        ↑ ↓ to navigate · Enter to open · Esc to close
      </p>
    </Modal>
  );
};

export const useCommandPaletteShortcut = (open: () => void) => {
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !isEditing(event.target)) {
        event.preventDefault();
        openRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
};
