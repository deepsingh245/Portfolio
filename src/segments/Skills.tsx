import { ChevronDown } from "lucide-react";
import { TechIcon } from "@/components/TechIcon";
import { portfolioKnowledge } from "@/data/profile";
import { useTheme } from "@/hooks/useTheme";

const categories = portfolioKnowledge.skillCategories;
const skills = categories.flatMap((category) => category.skills);
const featured = portfolioKnowledge.experience[0]?.skills
  .map((name) => skills.find((skill) => skill.name === name))
  .filter((skill): skill is (typeof skills)[number] => Boolean(skill)) ?? [];

const Skills = () => {
  const { theme } = useTheme();

  return (
    <div id="skills" className="mt-8 scroll-mt-6 border-t border-border pt-6 sm:mt-10 sm:pt-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Tools I use
          </p>
          <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Technology stack
          </h3>
        </div>
        <span className="font-mono text-xs text-muted-foreground">Current role stack</span>
      </div>

      <ul className="flex flex-wrap gap-2.5" aria-label="Technologies used in the current role">
        {featured.map((skill) => (
          <li
            key={skill.name}
            className="group inline-flex min-h-10 items-center gap-2.5 rounded-md border border-border bg-card/70 px-3 text-sm font-semibold text-foreground transition-colors duration-[var(--studio-duration-fast)] hover:bg-accent"
          >
            <TechIcon name={skill.icon} variant={theme} className="size-5 transition-transform duration-[var(--studio-duration-fast)] group-hover:scale-110 motion-reduce:transform-none" />
            {skill.name}
          </li>
        ))}
      </ul>

      <details className="group mt-6 border-t border-border pt-4">
        <summary className="flex min-h-10 w-fit cursor-pointer list-none items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          Explore full stack
          <span className="font-mono text-xs font-normal text-muted-foreground">({skills.length})</span>
          <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
        </summary>

        <div role="group" className="mt-5 grid gap-x-8 gap-y-7 sm:grid-cols-2" aria-label="All technology categories">
          {categories.map((category) => (
            <div key={category.title} className="border-t border-border pt-4">
              <h4 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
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
      </details>
    </div>
  );
};

export default Skills;
