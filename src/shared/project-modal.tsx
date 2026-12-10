import { ArrowUpRight, Download, Github, Globe } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import type { Project } from "@/types/project";

interface ProjectModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

const downloadLabels: Record<string, string> = {
  android: "Android APK",
  ios: "iOS IPA",
  windows: "Windows EXE",
  mac: "macOS DMG",
  linux: "Linux DEB",
};

export const ProjectModal = ({ project, isOpen, onClose }: ProjectModalProps) => {
  if (!project) return null;

  const Icon = project.Icon;
  const downloads = Object.entries(project.downloads ?? {}).filter(
    (entry): entry is [string, string] => Boolean(entry[1])
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={project.name + " project details"}
      className="max-w-5xl rounded-lg p-0"
    >
      <div className="bg-background">
        <header className="border-b border-border px-5 py-6 pr-16 sm:px-8 sm:py-8 sm:pr-16">
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            {project.category}{project.timeline ? " / " + project.timeline : ""}
          </p>
          <div className="flex items-center gap-3">
            <Icon className="size-6 shrink-0 text-foreground/75" aria-hidden="true" />
            <h2 className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">{project.name}</h2>
          </div>
          <p className="mt-3 max-w-[70ch] text-sm leading-6 text-muted-foreground">{project.description}</p>
        </header>

        <div className="grid gap-0 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="min-w-0 border-b border-border p-5 sm:p-8 lg:border-b-0 lg:border-r">
            {project.images?.[0] && (
              <div className="aspect-video overflow-hidden rounded-md border border-border bg-muted/30">
                <img
                  src={project.images[0]}
                  alt={project.name + " screenshot"}
                  className="h-full w-full object-contain"
                />
              </div>
            )}
            <div className="mt-7">
              <h3 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Overview</h3>
              <p className="text-[15px] leading-7 text-foreground/85">{project.longDescription || project.description}</p>
            </div>
          </div>

          <div className="min-w-0 p-5 sm:p-8">
            {project.featuredFor.length > 0 && (
              <div>
                <h3 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Highlights</h3>
                <ul className="space-y-3 border-l border-border pl-4">
                  {project.featuredFor.map((highlight) => (
                    <li key={highlight} className="text-sm leading-6 text-foreground/80">{highlight}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 border-t border-border pt-5">
              <h3 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Built with</h3>
              <ul className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <li key={tech} className="rounded-md border border-border bg-card px-2.5 py-1 text-xs text-foreground/80">{tech}</li>
                ))}
              </ul>
            </div>

            {(project.liveHref || project.sourceHref || downloads.length > 0) && (
              <div className="mt-7 border-t border-border pt-5">
                <h3 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Explore</h3>
                <div className="flex flex-wrap gap-2">
                  {project.liveHref && (
                    <a href={project.liveHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-foreground bg-foreground px-3 text-sm font-semibold text-background hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                      <Globe className="size-4" aria-hidden="true" /> Live preview <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  )}
                  {project.sourceHref && (
                    <a href={project.sourceHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                      <Github className="size-4" aria-hidden="true" /> Repository <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  )}
                  {downloads.map(([platform, href]) => (
                    <a key={platform} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                      <Download className="size-4" aria-hidden="true" /> {downloadLabels[platform] ?? platform}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
