import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { ImageCarousel } from "@/components/ui/image-carousel";
import { cn } from "@/lib/utils";
import type { ExperienceEntry, ExperienceProject } from "@/types/profile";

const accentText = "text-blue-600 dark:text-[#8fb0d0]";
const accentBg = "bg-blue-600 dark:bg-[#8fb0d0]";

/** Where each card sits in the deck, by distance from the front. */
const slots = [
  { x: "0%", y: "0%", rotate: 0, scale: 1, opacity: 1 },
  { x: "2.5%", y: "-10%", rotate: 1.6, scale: 0.96, opacity: 0.85 },
  { x: "5%", y: "-20%", rotate: 3.2, scale: 0.92, opacity: 0.6 },
] as const;

const slotFor = (position: number) => slots[Math.min(position, slots.length - 1)];

interface DeckCardProps {
  project: ExperienceProject;
  images?: string[];
  position: number;
  count: number;
  flying: "out" | "in" | null;
  reducedMotion: boolean;
}

const DeckCard = ({ project, images, position, count, flying, reducedMotion }: DeckCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const front = position === 0;
  const slot = slotFor(position);

  // `inert` is not a known attribute to React 18, so toggle it directly.
  useEffect(() => {
    ref.current?.toggleAttribute("inert", !front);
  }, [front]);

  // The card changing between front and back swings out sideways and tucks under (or comes back over).
  const swing = flying === "out" ? "62%" : "-62%";
  const animate =
    flying && !reducedMotion
      ? {
          x: flying === "out" ? ["0%", swing, slot.x] : [slot.x, swing, "0%"],
          y: flying === "out" ? ["0%", "6%", slot.y] : [slot.y, "6%", "0%"],
          rotate: flying === "out" ? [0, 9, slot.rotate] : [slot.rotate, -9, 0],
          scale: flying === "out" ? [1, 1, slot.scale] : [slot.scale, 1, 1],
          opacity: slot.opacity,
        }
      : { ...slot };

  return (
    <motion.div
      ref={ref}
      aria-hidden={front ? undefined : true}
      initial={false}
      animate={animate}
      transition={
        reducedMotion
          ? { duration: 0 }
          : flying
            ? { duration: 0.62, ease: [0.22, 1, 0.36, 1], times: [0, 0.4, 1] }
            : { type: "spring", stiffness: 190, damping: 24, mass: 0.9 }
      }
      style={{ zIndex: flying === "out" ? count + 1 : count - position, transformOrigin: "50% 100%" }}
      className="absolute inset-x-0 bottom-0 flex h-[84%] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[0_18px_50px_rgba(0,0,0,0.18)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.55)]"
    >
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-border bg-muted/60 px-3.5 dark:bg-white/[0.04]">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="truncate text-xs font-medium text-muted-foreground">{project.title}</span>
      </div>
      <div className="relative min-h-0 flex-1">
        <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 z-20 bg-card transition-opacity duration-300", front ? "opacity-0" : "opacity-100 delay-300")} />
        <ImageCarousel images={images} alt={project.title} className="aspect-auto h-full rounded-none border-0" />
      </div>
    </motion.div>
  );
};

interface CaseStudyShowcaseProps {
  experience: ExperienceEntry;
  images: Record<string, string[]>;
}

export const CaseStudyShowcase = ({ experience, images }: CaseStudyShowcaseProps) => {
  const projects = experience.projects ?? [];
  const count = projects.length;
  const reducedMotion = useReducedMotion() === true;
  const [state, setState] = useState<{ active: number; direction: 1 | -1; flying: number | null; move: number }>({
    active: 0,
    direction: 1,
    flying: null,
    move: 0,
  });
  const { active, direction, flying: flyingIndex, move } = state;

  const goTo = useCallback(
    (target: number, dir: 1 | -1) => {
      if (count < 2) return;
      const next = ((target % count) + count) % count;
      setState((current) => {
        if (current.active === next) return current;
        // The card crossing between front and back is the one that swings.
        const flying = dir === 1 ? current.active : next;
        return { active: next, direction: dir, flying, move: current.move + 1 };
      });
    },
    [count]
  );

  const next = useCallback(() => goTo(active + 1, 1), [goTo, active]);
  const prev = useCallback(() => goTo(active - 1, -1), [goTo, active]);

  // Let the swing finish before the card settles into plain deck behaviour.
  useEffect(() => {
    if (move === 0) return;
    const timer = window.setTimeout(() => setState((current) => ({ ...current, flying: null })), 650);
    return () => window.clearTimeout(timer);
  }, [move]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") next();
      else if (event.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [next, prev]);

  if (count === 0) return null;

  const project = projects[active];
  const [overview, ...highlights] = project.description;
  const company = experience.company.split(" ")[0];
  const upNext = Array.from({ length: count - 1 }, (_, step) => (active + 1 + step) % count);
  const arrowButton =
    "flex size-11 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-background px-5 pb-8 pt-6 sm:px-10 lg:overflow-hidden lg:px-14 lg:pb-10 lg:pt-9">
      <div className="grid gap-10 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <div className="flex flex-col lg:min-h-0">
        <header className="shrink-0 pr-12 lg:pr-0">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Selected professional work
          </p>
          <h2 className="text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Work at {company}
            <span className={accentText}>.</span>
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            {experience.role} · {experience.period}
          </p>
        </header>

          <div className="flex items-center pt-10 lg:min-h-0 lg:flex-1 lg:pt-4">
          <div className="relative mx-auto w-full max-w-[60rem] aspect-[16/11.5]">
            {projects.map((item, index) => {
              const position = (index - active + count) % count;
              const flying = flyingIndex === index ? (direction === 1 ? "out" : "in") : null;
              return (
                <DeckCard
                  key={item.title}
                  project={item}
                  images={images[item.title] ?? item.images}
                  position={position}
                  count={count}
                  flying={flying}
                  reducedMotion={reducedMotion}
                />
              );
            })}
          </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col lg:min-h-0 lg:pt-4">
          <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-2 custom-scrollbar">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.title}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -14 }}
                transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
              >
                <span className={cn("mb-4 block h-0.5 w-14", accentBg)} aria-hidden="true" />
                <p className="text-base text-muted-foreground">
                  <span className={accentText}>0{active + 1}</span> / 0{count}
                </p>
                <h3 className="mt-1 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
                  {project.title}
                </h3>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {project.tag}
                </p>
                {overview && <p className="mt-4 text-[15px] leading-7 text-foreground/85">{overview}</p>}
                {highlights.length > 0 && (
                  <div className="mt-5">
                    <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Engineering highlights
                    </h4>
                    <ul className="list-disc space-y-2.5 pl-5 marker:text-muted-foreground">
                      {highlights.map((highlight) => (
                        <li key={highlight} className="text-[13px] leading-6 text-muted-foreground">
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
                  {project.tech.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground/80"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

          </div>

          {upNext.length > 0 && (
            <div className="mt-5 shrink-0">
              <h4 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Next up</h4>
              <ul className="divide-y divide-border">
                {upNext.map((index) => (
                  <li key={projects[index].title}>
                    <button
                      type="button"
                      onClick={() => goTo(index, 1)}
                      className="group/next flex min-h-12 w-full items-center gap-5 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="w-6 shrink-0 text-sm text-muted-foreground">0{index + 1}</span>
                      <span className="min-w-0 flex-1 truncate text-base font-semibold text-foreground">
                        {projects[index].title}
                      </span>
                      <ArrowUpRight
                        className={cn("size-4 shrink-0 transition-transform group-hover/next:-translate-y-0.5 group-hover/next:translate-x-0.5", accentText)}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {count > 1 && (
            <div className="mt-6 shrink-0">
              <div className="flex items-center gap-6">
                <div className="flex flex-1 gap-1.5" aria-hidden="true">
                  {projects.map((item, index) => (
                    <span
                      key={item.title}
                      className={cn("h-0.5 flex-1 rounded-full transition-colors duration-300", index === active ? accentBg : "bg-border")}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Previous project" onClick={prev} className={arrowButton}>
                    <ArrowLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button type="button" aria-label="Next project" onClick={next} className={cn(arrowButton, accentText)}>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="mt-3 hidden text-xs text-muted-foreground lg:block">Use the arrow keys to shuffle projects</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
