import NPMIcon from "@/assets/icons/NPMIcon";
import attendifyDashboard from "@/assets/images/attendify-dashboard.png";
import billetyDashboard from "@/assets/images/billety-dashboard.png";
import cssGridPlaygroundImage from "@/assets/images/css-playground.png";
import hukumnamaScreenshot from "@/assets/images/hukumnama-screenshot.png";
import kryvexScreenshot from "@/assets/images/kryvex-screenshot.png";
import linkedLoomScreenshot from "@/assets/images/linkedloom.png";
import monWinLogo from "@/assets/images/monwin-logo-optimized.jpg";
import npmImage from "@/assets/images/npm-image.png";
import { GridPlaygroundPreview, MonWinPreview } from "@/components/projects/ProjectPreview";
import type { ElementType } from "react";
import { portfolioKnowledge } from "@/data/profile";
import GridLayout from "@/shared/GridLayout";
import type { ProfileProject } from "@/types/profile";
import type { Project } from "@/types/project";
import { ArrowDownRight, BookOpenIcon, FileTextIcon, GlobeIcon, MonitorIcon, ScanFaceIcon, ShieldCheckIcon } from "lucide-react";

const projectIconMap: Record<ProfileProject["icon"], ElementType> = {
  "file-text": FileTextIcon,
  npm: NPMIcon,
  globe: GlobeIcon,
  "scan-face": ScanFaceIcon,
  monitor: MonitorIcon,
  "book-open": BookOpenIcon,
  "shield-check": ShieldCheckIcon,
};

const projectImages: Record<ProfileProject["visual"], string> = {
  billety: billetyDashboard,
  "client-trace": npmImage,
  "css-grid-playground": cssGridPlaygroundImage,
  linkedloom: linkedLoomScreenshot,
  attendify: attendifyDashboard,
  monwin: monWinLogo,
  hukumnama: hukumnamaScreenshot,
  kryvex: kryvexScreenshot,
};

const featuredClassMap: Partial<Record<ProfileProject["visual"], string>> = {
  kryvex: "lg:col-span-7",
  linkedloom: "lg:col-span-5",
  monwin: "lg:col-span-5",
  billety: "lg:col-span-7",
};

const projectPreview = (project: ProfileProject) => {
  if (project.visual === "monwin") return <MonWinPreview />;
  if (project.visual === "css-grid-playground") return <GridPlaygroundPreview />;

  return (
    <img
      loading="lazy"
      decoding="async"
      src={projectImages[project.visual]}
      alt={project.name + " interface preview"}
      className="h-full w-full object-contain"
    />
  );
};

const features: Project[] = portfolioKnowledge.projects.map((project) => ({
  Icon: projectIconMap[project.icon],
  name: project.name,
  category: project.category,
  featured: project.featured,
  description: project.description,
  longDescription: project.longDescription,
  timeline: project.timeline ?? undefined,
  techStack: project.techStack,
  featuredFor: project.featuredFor,
  liveHref: project.liveHref ?? undefined,
  sourceHref: project.sourceHref ?? undefined,
  images: [projectImages[project.visual]],
  downloads: project.downloads,
  background: projectPreview(project),
  className: project.featured ? featuredClassMap[project.visual] ?? "lg:col-span-6" : undefined,
}));

const Projects = () => (
  <section id="projects" aria-labelledby="projects-heading" className="studio-section scroll-mt-6 border-b-2 border-border">
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          02 / Selected work
        </p>
        <h2 id="projects-heading" className="studio-section-title">Things I've built.</h2>
      </div>
      <a
        href="#project-archive"
        className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        More projects <ArrowDownRight className="size-4" aria-hidden="true" />
      </a>
    </header>
    <GridLayout features={features} />
  </section>
);

export default Projects;
