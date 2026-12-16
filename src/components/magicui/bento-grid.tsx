import { ArrowUpRight, Github, Globe } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { projectAnchor } from "@/lib/project-anchor";
import { compactFade, previewFade, ProjectCover, ProjectMedia } from "@/components/projects/ProjectMedia";
import type { Project } from "@/types/project";

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => (
  <div role="group" className={cn("grid w-full grid-cols-1 gap-4 md:grid-cols-2", className)} {...props}>
    {children}
  </div>
);

const linkClass =
  "inline-flex min-h-11 items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

interface BentoCardProps {
  project: Project;
  onOpen: () => void;
  index?: number;
  /** Small card for the scrolling archive row: no description or footer links, the whole card opens the details. */
  compact?: boolean;
}

const BentoCard = ({ project, onOpen, index = 0, compact = false }: BentoCardProps) => {
  const Icon = project.Icon;
  const images = project.images ?? [];

  // Compact cards are one big click target, so they always show a still screenshot rather than a live preview.
  const media = compact && images[0] ? (
    <ProjectCover src={images[0].src} alt={project.name} fade={compactFade} />
  ) : project.background ? (
    <div className={cn("absolute inset-0", previewFade)}>{project.background}</div>
  ) : images.length > 1 ? (
    <ProjectMedia images={images} alt={project.name} autoplayMs={5200 + index * 700} />
  ) : images[0] ? (
    <ProjectCover src={images[0].src} alt={project.name} />
  ) : null;

  return (
    <article
      id={projectAnchor(project.name)}
      onClick={compact ? onOpen : undefined}
      className={cn(
        compact && "cursor-pointer",
        "group/card relative flex w-full min-w-0 scroll-mt-6 flex-col overflow-hidden rounded-xl border border-border bg-card",
        "transition-[border-color,box-shadow,transform] duration-[var(--studio-duration-fast)] motion-reduce:transform-none",
        "hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[var(--elevated-shadow)]",
        project.className
      )}
    >
      <div
        data-reveal="clip"
        data-reveal-order={index % 4}
        className={cn(
          "project-preview-motion relative shrink-0 overflow-hidden bg-muted/30",
          compact ? "h-36" : project.featured ? "h-60 sm:h-72" : "h-52 sm:h-56"
        )}
      >
        {media}
      </div>
      <div data-reveal="up" data-reveal-order={(index + 1) % 5} className={cn("relative z-10 flex flex-1 flex-col px-5 sm:px-6", compact ? "-mt-6 pb-5" : "-mt-7 pb-5 sm:pb-6")}>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{project.category}</span>
          {project.timeline && !compact && <span className="ml-auto hidden truncate text-xs normal-case tracking-normal sm:inline">{project.timeline}</span>}
        </div>
        {compact ? (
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
        ) : (
          <h3 className="text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl">{project.name}</h3>
        )}
        {!compact && (
          <p className={cn("mt-2 max-w-[70ch] text-sm leading-6 text-muted-foreground", project.featured ? "line-clamp-3" : "line-clamp-2")}>{project.description}</p>
        )}
        <div role="group" className={cn("flex flex-wrap gap-1.5", compact ? "mt-3" : "mt-4")} aria-label="Technologies">
          {project.techStack.slice(0, 3).map((tech) => (
            <span key={tech} className="rounded-md border border-border bg-background/70 px-2 py-1 text-xs text-foreground/75">{tech}</span>
          ))}
          {project.techStack.length > 3 && (
            <span className="px-1 py-1 text-xs text-muted-foreground">+{project.techStack.length - 3}</span>
          )}
        </div>
        {!compact && (
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-sm">
            <button
              type="button"
              onClick={onOpen}
              aria-label={`View details for ${project.name}`}
              className="inline-flex min-h-11 items-center gap-1 font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              View details <ArrowUpRight className="size-4" aria-hidden="true" />
            </button>
            {project.liveHref && (
              <a href={project.liveHref} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} live preview (opens in a new tab)`} className={linkClass}>
                <Globe className="size-4" aria-hidden="true" /> Live
              </a>
            )}
            {project.sourceHref && (
              <a href={project.sourceHref} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} source code (opens in a new tab)`} className={linkClass}>
                <Github className="size-4" aria-hidden="true" /> Source
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export { BentoCard, BentoGrid };
