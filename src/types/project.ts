
import { ReactNode } from "react";

export interface ProjectImage {
  src: string;
  /** Same screenshot cut to the proportions of a browser screen, used inside the device frames. */
  fit?: string;
  /** Short label shown on the card carousel, e.g. "Vault". */
  label: string;
  /** "phone" frames a portrait mobile screenshot instead of cropping it. */
  variant?: "screen" | "phone";
  width?: number;
  height?: number;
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
  /** Device frame the featured showcase puts the screenshots in. */
  device?: "browser" | "phone" | "desktop";
  featuredFor: string[];
}
