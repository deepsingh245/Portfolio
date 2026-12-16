import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { TechIcon } from "@/components/TechIcon";
import { portfolioKnowledge } from "@/data/profile";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

const categories = portfolioKnowledge.skillCategories;
const skills = categories.flatMap((category) => category.skills);
const featured = portfolioKnowledge.experience[0]?.skills
  .map((name) => skills.find((skill) => skill.name === name))
  .filter((skill): skill is (typeof skills)[number] => Boolean(skill)) ?? [];

const Skills = () => {
  const { theme } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const reducedMotion = useReducedMotion() === true;

  return (
    <div id="skills" className="mt-8 scroll-mt-6 border-t border-border pt-6 sm:mt-10 sm:pt-8">
      <div data-reveal="up" className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Tools I use
          </p>
          <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Technology stack
          </h3>
        </div>
        <span className="text-xs text-muted-foreground">Current role stack</span>
      </div>

      <ul className="flex flex-wrap gap-2.5" aria-label="Technologies used in the current role">
        {featured.map((skill, index) => (
          <li
            key={skill.name}
            data-reveal="up"
            data-reveal-order={index % 5}
            className="group inline-flex min-h-10 items-center gap-2.5 rounded-md border border-border bg-card/70 px-3 text-sm font-semibold text-foreground transition-colors duration-[var(--studio-duration-fast)] hover:bg-accent"
          >
            <TechIcon name={skill.icon} variant={theme} className="size-5 transition-transform duration-[var(--studio-duration-fast)] group-hover:scale-110 motion-reduce:transform-none" />
            {skill.name}
          </li>
        ))}
      </ul>

      <div data-reveal="up" data-reveal-order="2" className="mt-6 border-t border-border pt-4">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls="full-stack-panel"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex min-h-10 w-fit cursor-pointer items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Explore full stack
          <span className="text-xs font-normal text-muted-foreground">({skills.length})</span>
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-300 ease-[var(--studio-ease)]",
              isExpanded && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              id="full-stack-panel"
              role="group"
              aria-label="All technology categories"
              initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reducedMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-5 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                {categories.map((category) => (
                  <div key={category.title} className="border-t border-border pt-4">
                    <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {category.title}
                    </h4>
                    <ul className="flex flex-wrap gap-x-4 gap-y-3">
                      {category.skills.map((skill) => (
                        <li key={skill.name} className="inline-flex items-center gap-2 text-sm text-foreground/90">
                          <TechIcon name={skill.icon} variant={theme} className="size-4" />
                          <span>{skill.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Skills;
