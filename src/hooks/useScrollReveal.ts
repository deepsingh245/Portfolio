import { useLayoutEffect } from "react";

/** Content stays visible until an observer or scroll fallback reveals offscreen sections without interval polling. */
export const useScrollReveal = () => {
  useLayoutEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

    const elements = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    if (!elements.length) return;

    const pending = new Set<HTMLElement>();
    const reveal = (element: HTMLElement) => {
      if (!pending.delete(element)) return;
      element.classList.remove("motion-pending");
      element.classList.add("motion-visible");
    };

    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      let element: HTMLElement | null = event.target.closest("[data-reveal]");
      while (element) {
        reveal(element);
        observer?.unobserve(element);
        element = element.parentElement?.closest("[data-reveal]") ?? null;
      }
    };

    let observer: IntersectionObserver | undefined;
    if (typeof window.IntersectionObserver === "function") {
      let initialized = false;
      observer = new IntersectionObserver(
        (entries) => {
          if (!initialized) {
            initialized = true;
            const threshold = window.innerHeight * 0.92;
            for (const entry of entries) {
              const el = entry.target as HTMLElement;
              if (!entry.isIntersecting && entry.boundingClientRect.top > threshold) {
                pending.add(el);
                el.classList.add("motion-pending");
              } else {
                observer?.unobserve(el);
              }
            }
            return;
          }
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const el = entry.target as HTMLElement;
              reveal(el);
              observer?.unobserve(el);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
      );
      for (const element of elements) observer.observe(element);
      document.addEventListener("focusin", onFocus);

      return () => {
        observer?.disconnect();
        document.removeEventListener("focusin", onFocus);
        for (const element of pending) element.classList.remove("motion-pending");
      };
    }

    // Fallback when IntersectionObserver is unavailable (e.g. legacy environments or test stubs).
    for (const element of elements) {
      if (element.getBoundingClientRect().top > window.innerHeight * 0.88) {
        pending.add(element);
        element.classList.add("motion-pending");
      }
    }
    if (!pending.size) return;

    let frame = 0;
    const check = () => {
      frame = 0;
      for (const element of pending) {
        if (element.getBoundingClientRect().top <= window.innerHeight * 0.92) reveal(element);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("focusin", onFocus);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("focusin", onFocus);
      for (const element of pending) element.classList.remove("motion-pending");
    };
  }, []);
};
