import NPMIcon from "@/assets/icons/NPMIcon";
import billetyDashboard from "@/assets/images/billety-dashboard.png";
import cssGridPlaygroundImage from "@/assets/images/css-playground.png";
import hukumnamaScreenshot from "@/assets/images/hukumnama-screenshot.png";
import linkedLoomScreenshot from "@/assets/images/linkedloom.png";
import npmImage from "@/assets/images/npm-image.png";
import attendifyFaceDetection from "@/assets/images/projects/attendify-face-detection.webp";
import attendifyStudentProfile from "@/assets/images/projects/attendify-student-profile.webp";
import attendifyTeacherProfile from "@/assets/images/projects/attendify-teacher-profile.webp";
import kryvexExtension from "@/assets/images/projects/kryvex-extension.webp";
import kryvexVaultLight from "@/assets/images/projects/kryvex-vault-light.webp";
import kryvexMobile from "@/assets/images/projects/kryvex-mobile.webp";
import kryvexVault from "@/assets/images/projects/kryvex-vault.webp";
import linkedLoomAnalytics from "@/assets/images/projects/linkedloom-analytics.webp";
import linkedLoomCalendar from "@/assets/images/projects/linkedloom-calendar.webp";
import linkedLoomImage from "@/assets/images/projects/linkedloom-image.webp";
import monWinSystemMonitor from "@/assets/images/projects/monwin-system-monitor.webp";
import { MonWinPreview } from "@/components/projects/ProjectPreview";
import type { ElementType } from "react";
import { portfolioKnowledge } from "@/data/profile";
import GridLayout from "@/shared/GridLayout";
import type { ProfileProject } from "@/types/profile";
import type { Project, ProjectImage } from "@/types/project";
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

// Bento rhythm for the four featured cards: wide / narrow, then narrow / wide.
const featuredClassMap: Partial<Record<ProfileProject["visual"], string>> = {
  kryvex: "lg:col-span-7",
  linkedloom: "lg:col-span-5",
  monwin: "lg:col-span-5",
  attendify: "lg:col-span-7",
};

// Several screenshots turn a card into a carousel; one keeps it a plain cover image.
const projectGallery: Record<ProfileProject["visual"], ProjectImage[]> = {
  kryvex: [
    { src: kryvexVault, label: "Vault" },
    { src: kryvexMobile, label: "Mobile", variant: "phone" },
    { src: kryvexVaultLight, label: "Light theme" },
    { src: kryvexExtension, label: "Extension" },
  ],
  linkedloom: [
    { src: linkedLoomScreenshot, label: "Landing" },
    { src: linkedLoomCalendar, label: "Calendar" },
    { src: linkedLoomAnalytics, label: "Analytics" },
    { src: linkedLoomImage, label: "AI images" },
  ],
  attendify: [
    { src: attendifyFaceDetection, label: "Face detection" },
    { src: attendifyStudentProfile, label: "Student profile" },
    { src: attendifyTeacherProfile, label: "Teacher profile" },
  ],
  monwin: [{ src: monWinSystemMonitor, label: "Overlay and settings" }],
  billety: [{ src: billetyDashboard, label: "Dashboard" }],
  "client-trace": [{ src: npmImage, label: "NPM package" }],
  "css-grid-playground": [{ src: cssGridPlaygroundImage, label: "Playground" }],
  hukumnama: [{ src: hukumnamaScreenshot, label: "Daily Hukumnama" }],
};

// Featured cards that draw their own live preview instead of showing screenshots.
const projectPreview = (project: ProfileProject) => {
  if (project.visual === "monwin") return <MonWinPreview />;
  return undefined;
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
  images: projectGallery[project.visual],
  downloads: project.downloads,
  background: projectPreview(project),
  className: project.featured ? featuredClassMap[project.visual] ?? "lg:col-span-6" : undefined,
}));

const Projects = () => (
  <section id="projects" aria-labelledby="projects-heading" className="studio-section scroll-mt-6 border-b-2 border-border">
    <header data-reveal="up" className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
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
