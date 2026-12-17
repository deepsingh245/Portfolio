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

  const flipped = index % 2 === 1;
  const techLine = project.techStack.slice(0, 3).join(", ") + (project.techStack.length > 3 ? ` +${project.techStack.length - 3}` : "");
  const meta = [project.category, project.timeline, techLine].filter(Boolean).join(" · ");

  return (
    <article
      id={projectAnchor(project.name)}
      className="group/showcase grid min-w-0 scroll-mt-6 items-center gap-6 lg:grid-cols-12 lg:gap-12"
      {...carousel.pauseProps}
    >
      <div data-reveal="clip" data-reveal-order={index % 4} className={cn("min-w-0 lg:col-span-7", flipped && "lg:order-2")}>
        {device === "phone" ? (
          <div className="relative h-[24rem] rounded-2xl bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_srgb,var(--foreground)_9%,transparent),transparent_70%)] lg:h-[28rem]">
            <div className="absolute inset-0 flex items-center justify-center px-4 py-5 transition-transform duration-[var(--studio-duration-fast)] group-hover/showcase:-translate-y-1 motion-reduce:transform-none">
              {media}
            </div>
          </div>
        ) : (
          <div className="transition-transform duration-[var(--studio-duration-fast)] group-hover/showcase:-translate-y-1 motion-reduce:transform-none">
            {media}
          </div>
        )}
        {images.length > 1 && device !== "desktop" && (
          <div className="mt-3 flex h-8 items-center">
            <CarouselControls alt={project.name} selected={carousel.selected} images={images} step={carousel.step} />
          </div>
        )}
      </div>

      <div data-reveal="up" data-reveal-order={(index + 1) % 5} className={cn("flex min-w-0 flex-col lg:col-span-5", flipped && "lg:order-1")}>
        <h3 className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">{project.name}</h3>
        <p className="mt-3 line-clamp-3 max-w-[60ch] text-[15px] leading-7 text-muted-foreground">{project.description}</p>
        <p className="mt-3 text-xs leading-5 text-muted-foreground/80">{meta}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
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
