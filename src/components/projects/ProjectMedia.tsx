import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useReducedMotion } from "motion/react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectImage } from "@/types/project";

interface ProjectMediaProps {
  images: ProjectImage[];
  alt: string;
  /** Delay between automatic slide changes. Staggered per card so a grid never flips in unison. */
  autoplayMs?: number;
}

/** Screenshots dissolve into the card surface so the copy underneath stays readable. */
export const mediaFade = "[mask-image:linear-gradient(to_bottom,#000_46%,transparent_90%)]";
/** Live previews carry their own bottom padding, so they fade later. */
/** Short compact cards need to be fully clear of the screenshot by the time the text starts. */
export const compactFade = "[mask-image:linear-gradient(to_bottom,#000_30%,transparent_78%)]";
export const previewFade = "[mask-image:linear-gradient(to_bottom,#000_80%,transparent_100%)]";

const controlClass =
  "flex size-9 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * Screenshot carousel that fills a project card. Slides advance on their own until the
 * visitor hovers, focuses or steps through them manually; reduced-motion users never get autoplay.
 */
export const ProjectMedia = ({ images, alt, autoplayMs = 5200 }: ProjectMediaProps) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: images.length > 1, duration: 26 });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const reducedMotion = useReducedMotion() === true;
  const count = images.length;

  const onSelect = useCallback(() => {
    if (emblaApi) setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi || count < 2 || reducedMotion || paused || interacted) return;
    const timer = window.setInterval(() => emblaApi.scrollNext(), autoplayMs);
    return () => window.clearInterval(timer);
  }, [emblaApi, count, reducedMotion, paused, interacted, autoplayMs]);

  const step = (direction: "prev" | "next") => {
    setInteracted(true);
    if (direction === "prev") emblaApi?.scrollPrev();
    else emblaApi?.scrollNext();
  };

  return (
    <div
      className="group/media absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={emblaRef}
        className={cn("h-full overflow-hidden", mediaFade)}
      >
        <div className="flex h-full">
          {images.map((image) => (
            <div key={image.src} className="relative h-full min-w-0 flex-[0_0_100%]">
              {image.variant === "phone" ? (
                <div className="flex h-full justify-center bg-gradient-to-b from-muted/50 to-muted/10 pt-7">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={image.src}
                    alt={`${alt} ${image.label} screenshot`}
                    className="h-full w-[11.5rem] rounded-t-[1.5rem] border border-b-0 border-foreground/15 object-cover object-top shadow-xl"
                  />
                </div>
              ) : (
                <img
                  loading="lazy"
                  decoding="async"
                  src={image.src}
                  alt={`${alt} ${image.label} screenshot`}
                  className="h-full w-full object-cover object-top"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 rounded-full border border-border bg-background/80 px-2.5 py-1 text-[11px] text-foreground/80 backdrop-blur-sm"
          >
            {images[selected]?.label}
          </span>
          <div
            role="group"
            aria-label={`${alt} screenshots`}
            className="absolute right-3 top-3 flex items-center gap-0.5 rounded-full border border-border bg-background/80 p-0.5 backdrop-blur-sm"
          >
            <button type="button" aria-label={`Previous ${alt} screenshot`} className={controlClass} onClick={() => step("prev")}>
              <ChevronLeftIcon className="size-4" aria-hidden="true" />
            </button>
            <span aria-live="off" className="min-w-9 text-center text-[11px] tabular-nums text-muted-foreground">
              {selected + 1}/{count}
            </span>
            <button type="button" aria-label={`Next ${alt} screenshot`} className={controlClass} onClick={() => step("next")}>
              <ChevronRightIcon className="size-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

/** Single-screenshot variant: same crop and fade as the carousel, without controls. */
export const ProjectCover = ({ src, alt, fade = mediaFade }: { src: string; alt: string; fade?: string }) => (
  <div className={cn("absolute inset-0", fade)}>
    <img
      loading="lazy"
      decoding="async"
      src={src}
      alt={`${alt} interface preview`}
      className="h-full w-full object-cover object-top"
    />
  </div>
);
