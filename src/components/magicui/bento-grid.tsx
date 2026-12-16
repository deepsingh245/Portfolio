import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { projectAnchor } from "@/lib/project-anchor";
import { compactFade, ProjectCover } from "@/components/projects/ProjectMedia";
import type { Project } from "@/types/project";

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => (
  <div role="group" className={cn("grid w-full grid-cols-1 gap-4 md:grid-cols-2", className)} {...props}>
    {children}
  </div>
);

interface BentoCardProps {
  project: Project;
  onOpen: () => void;
  index?: number;
}

/** Small card for the scrolling archive row: no description or links, the whole card opens the details. */
const BentoCard = ({ project, onOpen, index = 0 }: BentoCardProps) => {
  const Icon = project.Icon;
  const cover = project.images?.[0];

  return (
    <article
      id={projectAnchor(project.name)}
      onClick={onOpen}
      className={cn(
        "group/card relative flex w-full min-w-0 scroll-mt-6 cursor-pointer flex-col overflow-hidden rounded-xl border border-border bg-card",
        "transition-[border-color,box-shadow,transform] duration-[var(--studio-duration-fast)] motion-reduce:transform-none",
        "hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[var(--elevated-shadow)]",
        project.className
      )}
    >
      <div data-reveal="clip" data-reveal-order={index % 4} className="project-preview-motion relative h-36 shrink-0 overflow-hidden bg-muted/30">
        {cover && <ProjectCover src={cover.src} alt={project.name} fade={compactFade} />}
      </div>
      <div data-reveal="up" data-reveal-order={(index + 1) % 5} className="relative z-10 -mt-6 flex flex-1 flex-col px-5 pb-5 sm:px-6">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{project.category}</span>
        </div>
        <h3 className="text-lg font-bold leading-tight tracking-tight text-foreground">
          {/* No handler here: the click bubbles to the card, which opens the details for mouse and keyboard alike. */}
          <button
            type="button"
            aria-label={`View details for ${project.name}`}
            className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            {project.name}
          </button>
        </h3>
        <div role="group" className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.techStack.slice(0, 3).map((tech) => (
            <span key={tech} className="rounded-md border border-border bg-background/70 px-2 py-1 text-xs text-foreground/75">{tech}</span>
          ))}
          {project.techStack.length > 3 && (
            <span className="px-1 py-1 text-xs text-muted-foreground">+{project.techStack.length - 3}</span>
          )}
        </div>
      </div>
    </article>
  );
};

export { BentoCard, BentoGrid };
