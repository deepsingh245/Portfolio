import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Writes the pointer's position over `ref` as `--px` / `--py` (both -1 to 1, 0 at the centre) on the element,
 * eased over time, and eases back to 0 when the pointer leaves. Children read the variables in CSS `calc()`,
 * so there are no React re-renders. Touch devices and reduced-motion users keep the resting layout.
 */
export const usePointerParallax = (ref: RefObject<HTMLElement | null>) => {
  const reducedMotion = useReducedMotion() === true;

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion || !window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches) return;

    const SECONDS = 0.22;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      const k = 1 - Math.exp(-dt / SECONDS);
      x += (targetX - x) * k;
      y += (targetY - y) * k;
      element.style.setProperty("--px", x.toFixed(3));
      element.style.setProperty("--py", y.toFixed(3));
      if (Math.abs(targetX - x) > 0.002 || Math.abs(targetY - y) > 0.002) frame = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const rect = element.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      kick();
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };

    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
    };
  }, [ref, reducedMotion]);
};
