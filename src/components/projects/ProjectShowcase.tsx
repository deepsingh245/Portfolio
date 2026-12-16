import { ArrowUpRight, Github, Globe } from "lucide-react";
import { Iphone } from "@/components/magicui/iphone";
import { Safari } from "@/components/magicui/safari";
import { DesktopMockup } from "@/components/projects/DesktopMockup";
import { CarouselControls, CarouselSlides, useProjectCarousel } from "@/components/projects/ProjectCarousel";
import { projectAnchor } from "@/lib/project-anchor";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

const linkClass =
  "inline-flex min-h-11 items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const hostOf = (href?: string) => {
  if (!href) return undefined;
  try {
    return new URL(href).host;
  } catch {
    return undefined;
  }
};

interface ProjectShowcaseProps {
  project: Project;
  onOpen: () => void;
  index?: number;
}

/**
 * Featured project: the screenshots live inside the device the product was built for (browser, phone or
 * Windows desktop), with the details underneath. No card chrome. The rectangular devices (browser, desktop)
 * span the full column, so the details line up with the device's left and right edges.
 */
export const ProjectShowcase = ({ project, onOpen, index = 0 }: ProjectShowcaseProps) => {
  const Icon = project.Icon;
  const all = project.images ?? [];
  const device = project.device ?? "browser";
  // A phone frame only suits portrait screenshots, so it shows just those.
  const images = device === "phone" ? all.filter((image) => image.variant === "phone") : all;
  const carousel = useProjectCarousel(images.length, 5200 + index * 700);
  const slides = <CarouselSlides emblaRef={carousel.emblaRef} images={images} alt={project.name} />;

  const media =
    device === "desktop" && project.background ? (
      <DesktopMockup>{project.background}</DesktopMockup>
    ) : device === "phone" ? (
      <Iphone style={{ width: "auto", height: "100%" }}>
        {/* Top inset so the dynamic island sits above the app's header instead of covering it. */}
        <div className="size-full bg-[#080c14] pt-[7%]">{slides}</div>
      </Iphone>
    ) : (
      <Safari url={hostOf(project.liveHref)}>{slides}</Safari>
    );

  return (
    <article
      id={projectAnchor(project.name)}
      className={cn("group/showcase flex min-w-0 scroll-mt-6 flex-col", project.className)}
      {...carousel.pauseProps}
    >
      <div data-reveal="clip" data-reveal-order={index % 4}>
        {device === "phone" ? (
          // Same height as the browser mockup next to it (5 and 7 of 12 columns), so the details start level.
          <div className="relative h-[24rem] rounded-2xl bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_srgb,var(--foreground)_9%,transparent),transparent_70%)] lg:aspect-[1.123] lg:h-auto">
            <div className="absolute inset-0 flex items-center justify-center px-4 py-5 transition-transform duration-[var(--studio-duration-fast)] group-hover/showcase:-translate-y-1 motion-reduce:transform-none">
              {media}
            </div>
          </div>
        ) : (
          <div className="transition-transform duration-[var(--studio-duration-fast)] group-hover/showcase:-translate-y-1 motion-reduce:transform-none">
            {media}
          </div>
        )}
      </div>

      {/* Reserved on every project so the details start at the same height whether or not there are arrows. */}
      <div className="mt-3 flex h-8 items-center">
        {images.length > 1 && device !== "desktop" && (
          <CarouselControls alt={project.name} selected={carousel.selected} images={images} step={carousel.step} />
        )}
      </div>

      <div data-reveal="up" data-reveal-order={(index + 1) % 5} className="flex flex-1 flex-col pt-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{project.category}</span>
          {project.timeline && <span className="ml-auto hidden truncate text-xs normal-case tracking-normal sm:inline">{project.timeline}</span>}
        </div>
        <h3 className="text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl">{project.name}</h3>
        <p className="mt-2 line-clamp-3 max-w-[70ch] text-sm leading-6 text-muted-foreground">{project.description}</p>
        <div role="group" className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.techStack.slice(0, 3).map((tech) => (
            <span key={tech} className="rounded-md border border-border bg-background/70 px-2 py-1 text-xs text-foreground/75">{tech}</span>
          ))}
          {project.techStack.length > 3 && (
            <span className="px-1 py-1 text-xs text-muted-foreground">+{project.techStack.length - 3}</span>
          )}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-sm">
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
      </div>
    </article>
  );
};
