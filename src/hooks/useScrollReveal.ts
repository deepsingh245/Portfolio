import { useLayoutEffect } from "react";

/** Content stays visible until this effect deliberately prepares an offscreen reveal. */
export const useScrollReveal = () => {
  useLayoutEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

    const pending = new Set(
      [...document.querySelectorAll<HTMLElement>("[data-reveal]")]
        .filter((element) => element.getBoundingClientRect().top > window.innerHeight * 0.88)
    );
    if (!pending.size) return;

    for (const element of pending) element.classList.add("motion-pending");

    let frame = 0;
    let observer: IntersectionObserver | undefined;
    const reveal = (element: HTMLElement) => {
      if (!pending.delete(element)) return;
      element.classList.remove("motion-pending");
      element.classList.add("motion-visible");
      observer?.unobserve(element);
    };
    const check = () => {
      frame = 0;
      for (const element of pending) {
        if (element.getBoundingClientRect().top <= window.innerHeight * 0.92) reveal(element);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      let element: HTMLElement | null = event.target.closest("[data-reveal]");
      while (element) {
        reveal(element);
        element = element.parentElement?.closest("[data-reveal]") ?? null;
      }
    };

    if (typeof window.IntersectionObserver === "function") {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) reveal(entry.target as HTMLElement);
        }
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
      for (const element of pending) observer.observe(element);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("focusin", onFocus);
    const fallback = window.setInterval(check, 700);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(fallback);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("focusin", onFocus);
      for (const element of pending) element.classList.remove("motion-pending");
    };
  }, []);
};
