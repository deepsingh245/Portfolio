
import { ReactNode } from "react";

export interface ProjectImage {
  src: string;
  /** Short label shown on the card carousel, e.g. "Vault". */
  label: string;
  /** "phone" frames a portrait mobile screenshot instead of cropping it. */
  variant?: "screen" | "phone";
}

export interface Project {
  name: string;
  category: string;
  featured: boolean;
  description: string;
  longDescription?: string;
  timeline?: string;
  techStack: string[];
  liveHref?: string;
  sourceHref?: string;
  downloads?: {
    android?: string;
    ios?: string;
    windows?: string;
    mac?: string;
    linux?: string;
  };
  storeLinks?: {
    playStore?: string;
    appStore?: string;
  };
  /** Custom preview that replaces the image carousel on the card. */
  background?: ReactNode;
  Icon: React.ElementType;
  className?: string;
  images?: ProjectImage[];
  featuredFor: string[];
}
