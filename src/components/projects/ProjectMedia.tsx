import { cn } from "@/lib/utils";

/** Fade masks that dissolve a screenshot's bottom edge into the card surface so the copy stays readable. */
export const mediaFade = "[mask-image:linear-gradient(to_bottom,#000_46%,transparent_90%)]";
/** Short compact cards need to be fully clear of the screenshot by the time the text starts. */
export const compactFade = "[mask-image:linear-gradient(to_bottom,#000_30%,transparent_78%)]";

/** Single-screenshot cover used by the compact archive cards. */
export const ProjectCover = ({ src, alt, fade = mediaFade }: { src: string; alt: string; fade?: string }) => (
  <div className={cn("absolute inset-0", fade)}>
    <img
      loading="lazy"
      decoding="async"
      width={640}
      height={360}
      src={src}
      alt={`${alt} interface preview`}
      className="h-full w-full object-cover object-top"
    />
  </div>
);
