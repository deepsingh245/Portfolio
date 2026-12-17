export interface SocialLink {
  label: string;
  url: string;
  kind: "github" | "linkedin" | "x" | "email" | "resume";
  download?: boolean;
}

export interface ProfileIdentity {
  name: string;
  title: string;
  location: string;
  taglineWords: string[];
  /** Hero headline quotes, typed one after another. The first is the default. */
  headlineQuotes: string[];
  intro: string;
  summary: string;
  aboutBullets: string[];
  focusAreas: string[];
  recruiterPitch: string;
  links: SocialLink[];
}

export interface ExperienceProject {
  title: string;
  tag: string;
  icon: "shield" | "users" | "zap";
  description: string[];
  tech: string[];
  images?: string[];
}

export interface ExperienceEntry {
  role: string;
  company: string;
  period: string;
  description: string;
  skills: string[];
  projects?: ExperienceProject[];
}

export interface ProfileProject {
  name: string;
  category: string;
  featured: boolean;
  description: string;
  longDescription: string;
  timeline: string | null;
  techStack: string[];
  liveHref?: string | null;
  sourceHref?: string | null;
  downloads?: {
    android?: string;
    ios?: string;
    windows?: string;
    mac?: string;
    linux?: string;
  };
  visual:
    | "billety"
    | "client-trace"
    | "css-grid-playground"
    | "linkedloom"
    | "attendify"
    | "monwin"
    | "hukumnama"
    | "kryvex";
  icon:
    | "file-text"
    | "npm"
    | "globe"
    | "scan-face"
    | "monitor"
    | "book-open"
    | "shield-check";
  featuredFor: string[];
}

export interface SkillItem {
  name: string;
  rating: number;
  icon: string;
}

export interface SkillCategory {
  title: string;
  skills: SkillItem[];
}

export interface Achievement {
  title: string;
  description: string;
  /** Short display form used by the milestones timeline. `accent` is the highlighted tail of the headline. */
  headline: { lead: string; accent: string };
  event: string;
  detail?: string;
  art: "route" | "bike" | "dsa";
}

export interface ResumeFact {
  label: string;
  value: string;
}

export interface ChatbotKnowledge {
  identity: ProfileIdentity;
  experience: ExperienceEntry[];
  projects: ProfileProject[];
  skillCategories: SkillCategory[];
  achievements: Achievement[];
  resumeFacts: ResumeFact[];
  faqSeeds: string[];
}
