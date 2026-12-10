import { useState } from "react";
import { BentoCard, BentoGrid } from "@/components/magicui/bento-grid";
import { ProjectModal } from "@/shared/project-modal";
import type { Project } from "@/types/project";

export interface GridLayoutProps {
  features: Project[];
}

const GridLayout = ({ features }: GridLayoutProps) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const featured = features.filter((project) => project.featured);
  const archive = features.filter((project) => !project.featured);

  return (
    <>
      <BentoGrid className="lg:grid-cols-12" aria-label="Featured projects">
        {featured.map((project) => (
          <BentoCard key={project.name} project={project} onOpen={() => setSelectedProject(project)} />
        ))}
      </BentoGrid>

      {archive.length > 0 && (
        <div id="project-archive" className="mt-10 scroll-mt-6">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <h3 className="text-lg font-bold tracking-tight text-foreground">More projects</h3>
            <span className="font-mono text-xs text-muted-foreground">{archive.length} projects</span>
          </div>
          <BentoGrid aria-label="More projects">
            {archive.map((project) => (
              <BentoCard key={project.name} project={project} onOpen={() => setSelectedProject(project)} />
            ))}
          </BentoGrid>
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
