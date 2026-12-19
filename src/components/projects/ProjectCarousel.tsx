import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useReducedMotion } from "motion/react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type { ProjectImage } from "@/types/project";

/**
 * Screenshot carousel state, shared between the slides (inside the device frame) and the controls
 * (under it). Slides advance on their own until the visitor hovers, focuses or steps manually;
 * reduced-motion users never get autoplay.
 */
export const useProjectCarousel = (count: number, autoplayMs: number) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: count > 1, duration: 26 });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [inView, setInView] = useState(false);
  const containerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion() === true;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window.IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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
    if (!emblaApi || count < 2 || reducedMotion || paused || interacted || !inView) return;
    const timer = window.setInterval(() => emblaApi.scrollNext(), autoplayMs);
    return () => window.clearInterval(timer);
  }, [emblaApi, count, reducedMotion, paused, interacted, inView, autoplayMs]);

  const step = (direction: "prev" | "next") => {
    setInteracted(true);
    if (direction === "prev") emblaApi?.scrollPrev();
    else emblaApi?.scrollNext();
  };

  const pauseProps = {
    ref: containerRef,
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };

  return { emblaRef, selected, step, pauseProps };
};

interface SlidesProps {
  emblaRef: ReturnType<typeof useProjectCarousel>["emblaRef"];
  images: ProjectImage[];
  alt: string;
}

/** Fills its parent (the device screen). Images prefer their `fit` version, cut to the screen's shape. */
export const CarouselSlides = ({ emblaRef, images, alt }: SlidesProps) => (
  <div ref={emblaRef} className="size-full overflow-hidden">
    <div className="flex size-full">
      {images.map((image) => (
        <div key={image.src} className="relative size-full min-w-0 flex-[0_0_100%]">
          <img
            loading="lazy"
            decoding="async"
            width={image.width ?? (image.variant === "phone" ? 390 : 1200)}
            height={image.height ?? (image.variant === "phone" ? 844 : 700)}
            src={image.fit ?? image.src}
            alt={`${alt} ${image.label} screenshot`}
            className="size-full object-cover object-top"
          />
        </div>
      ))}
    </div>
  </div>
);

const arrowClass =
  "flex size-8 items-center justify-center rounded-full border border-border text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

interface ControlsProps {
  alt: string;
  selected: number;
  images: ProjectImage[];
  step: (direction: "prev" | "next") => void;
}

/** Arrows with a plain "2 / 4 · Calendar" caption, shown under the device at its left edge. */
export const CarouselControls = ({ alt, selected, images, step }: ControlsProps) => (
  <div role="group" aria-label={`${alt} screenshots`} className="flex items-center gap-2">
    <button type="button" aria-label={`Previous ${alt} screenshot`} className={arrowClass} onClick={() => step("prev")}>
      <ChevronLeftIcon className="size-4" aria-hidden="true" />
    </button>
    <button type="button" aria-label={`Next ${alt} screenshot`} className={arrowClass} onClick={() => step("next")}>
      <ChevronRightIcon className="size-4" aria-hidden="true" />
    </button>
    <span aria-live="off" className="ml-1 text-xs text-muted-foreground">
      <span className="tabular-nums">{selected + 1} / {images.length}</span>
      <span aria-hidden="true"> · </span>
      {images[selected]?.label}
    </span>
  </div>
);
