import { useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { BentoCard, BentoGrid } from "@/components/magicui/bento-grid";
import { ProjectShowcase } from "@/components/projects/ProjectShowcase";
import { ProjectModal } from "@/shared/project-modal";
import type { Project } from "@/types/project";

export interface GridLayoutProps {
  features: Project[];
}

const GridLayout = ({ features }: GridLayoutProps) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const featured = features.filter((project) => project.featured);
  const archive = features.filter((project) => !project.featured);
  const rowRef = useRef<HTMLDivElement>(null);

  // Mouse users have no horizontal wheel, so the arrows step the row by one card.
  const scrollRow = (direction: 1 | -1) => {
    const row = rowRef.current;
    const card = row?.firstElementChild as HTMLElement | null;
    if (!row || !card) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    row.scrollBy({ left: direction * (card.offsetWidth + 16), behavior: reduced ? "auto" : "smooth" });
  };

  const arrowClass =
    "flex size-9 items-center justify-center rounded-full border border-border text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <>
      <BentoGrid className="gap-y-16 md:grid-cols-1 lg:gap-y-24" aria-label="Featured projects">
        {featured.map((project, index) => (
          <ProjectShowcase key={project.name} project={project} index={index} onOpen={() => setSelectedProject(project)} />
        ))}
      </BentoGrid>

      {archive.length > 0 && (
        <div id="project-archive" className="mt-14 scroll-mt-6 border-t border-border pt-6">
          <div data-reveal="up" className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-3">
              <h3 className="text-lg font-bold tracking-tight text-foreground">More projects</h3>
              <span className="text-xs text-muted-foreground">{archive.length} projects · scroll →</span>
            </div>
            <div className="hidden gap-2 sm:flex">
              <button type="button" aria-label="Scroll projects left" onClick={() => scrollRow(-1)} className={arrowClass}>
                <ChevronLeftIcon className="size-4" aria-hidden="true" />
              </button>
              <button type="button" aria-label="Scroll projects right" onClick={() => scrollRow(1)} className={arrowClass}>
                <ChevronRightIcon className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div
            ref={rowRef}
            role="group"
            aria-label="More projects"
            className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-1 px-1 pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {archive.map((project, index) => (
              <div key={project.name} className="flex w-[72%] shrink-0 snap-start sm:w-[calc((100%-2rem)/2.5)]">
                <BentoCard project={project} index={index} onOpen={() => setSelectedProject(project)} />
              </div>
            ))}
          </div>
        </div>
      )}

      <ProjectModal
        project={selectedProject}
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
};

export default GridLayout;
