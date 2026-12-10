import { ArrowUpRight, Github, Globe } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { projectAnchor } from "@/lib/project-anchor";
import type { Project } from "@/types/project";

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => (
  <div role="group" className={cn("grid w-full grid-cols-1 gap-4 md:grid-cols-2", className)} {...props}>
    {children}
  </div>
);

const BentoCard = ({ project, onOpen }: { project: Project; onOpen: () => void }) => {
  const Icon = project.Icon;

  return (
    <article id={projectAnchor(project.name)} className={cn("flex min-w-0 scroll-mt-6 flex-col overflow-hidden rounded-lg border border-border bg-card transition-[border-color,box-shadow,transform] duration-[var(--studio-duration-fast)] hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[var(--elevated-shadow)] motion-reduce:transform-none", project.className)}>
      <div className={cn(
        "relative overflow-hidden border-b border-border bg-muted/30",
        project.featured ? "h-64" : "h-60"
      )}>
        {project.background}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-2 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span>{project.category}</span>
          {project.timeline && <span className="ml-auto hidden truncate text-xs normal-case tracking-normal sm:inline">{project.timeline}</span>}
        </div>
        <h3 className="text-xl font-bold leading-tight tracking-tight text-foreground">{project.name}</h3>
        <p className="mt-2 line-clamp-3 max-w-[70ch] text-sm leading-6 text-muted-foreground">{project.description}</p>
        <div role="group" className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.techStack.slice(0, 3).map((tech) => (
            <span key={tech} className="rounded-md border border-border bg-background/70 px-2 py-1 font-mono text-xs text-foreground/75">{tech}</span>
          ))}
          {project.techStack.length > 3 && (
            <span className="px-1 py-1 font-mono text-xs text-muted-foreground">+{project.techStack.length - 3}</span>
          )}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-sm">
          <button
            type="button"
            onClick={onOpen}
            aria-label={`View details for ${project.name}`}
            className="inline-flex min-h-11 items-center gap-1 font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            View details <ArrowUpRight className="size-4" aria-hidden="true" />
          </button>
          {project.liveHref && (
            <a href={project.liveHref} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} live preview (opens in a new tab)`} className="inline-flex min-h-11 items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <Globe className="size-4" aria-hidden="true" /> Live
            </a>
          )}
          {project.sourceHref && (
            <a href={project.sourceHref} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} source code (opens in a new tab)`} className="inline-flex min-h-11 items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <Github className="size-4" aria-hidden="true" /> Source
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

export { BentoCard, BentoGrid };
