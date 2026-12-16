import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Cinematic ambient lighting for a dark card: a static blue-gray glow washing down from above, plus a larger
 * pointer-driven light made of stacked soft radial gradients. There are no visible shapes or hard edges.
 * The parent needs `relative overflow-hidden` and a radius; its content should sit above with `relative z-10`.
 * Drive the pointer layer with {@link usePointerLight}.
 */
export const AmbientLight = () => (
  <div aria-hidden="true" className="ambient-light pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]">
    <div className="ambient-light-base" />
    <div className="ambient-light-pointer" />
  </div>
);

/** Where the light first appears from, before the pointer has ever entered: centred, just above the card (the ambient glow's source). */
const restPosition = (element: HTMLElement) => ({ x: element.clientWidth / 2, y: -element.clientHeight * 0.12 });

/**
 * While the pointer is over `ref`, eases the light toward the cursor and fades it in. When the pointer leaves, the
 * light stays exactly where it last was (it does not reset). Writes CSS variables straight
 * to the element (no React re-renders). Touch devices and reduced-motion users keep only the static glow.
 */
export const usePointerLight = (ref: RefObject<HTMLElement | null>) => {
  const reducedMotion = useReducedMotion() === true;

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion || !window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches) return;

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let on = 0;
    let targetOn = 0;
    let seeded = false;
    let frame = 0;

    // Time-based easing (exponential smoothing), so the follow speed is the same at 60Hz and 144Hz.
    // A larger time constant means the light trails further behind a fast cursor.
    const FOLLOW_SECONDS = 0.55;
    const FADE_IN_SECONDS = 0.28;
    let last = 0;

    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      const follow = 1 - Math.exp(-dt / FOLLOW_SECONDS);
      x += (targetX - x) * follow;
      y += (targetY - y) * follow;
      on += (targetOn - on) * (1 - Math.exp(-dt / FADE_IN_SECONDS));
      element.style.setProperty("--light-x", `${x.toFixed(1)}px`);
      element.style.setProperty("--light-y", `${y.toFixed(1)}px`);
      element.style.setProperty("--light-on", on.toFixed(3));
      if (Math.abs(targetX - x) > 0.3 || Math.abs(targetY - y) > 0.3 || Math.abs(targetOn - on) > 0.003) {
        frame = requestAnimationFrame(tick);
      }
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
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!seeded) {
        // First entry: start from the resting position so the light glides in from the ambient source.
        ({ x, y } = restPosition(element));
        seeded = true;
      }
      targetOn = 1;
      kick();
    };
    element.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", onMove);
    };
  }, [ref, reducedMotion]);
};
