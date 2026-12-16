import { useEffect, type CSSProperties, type RefObject } from "react";
import { useReducedMotion } from "motion/react";

// Thin rays give the cone its streaks; the cone itself carries most of the light.
const RAYS = [
  { angle: -32, width: 46, opacity: 0.5, delay: -2 },
  { angle: -19, width: 70, opacity: 0.7, delay: -5 },
  { angle: -8, width: 50, opacity: 0.8, delay: -1 },
  { angle: 3, width: 84, opacity: 0.9, delay: -7 },
  { angle: 13, width: 52, opacity: 0.75, delay: -3 },
  { angle: 24, width: 72, opacity: 0.6, delay: -6 },
  { angle: 34, width: 44, opacity: 0.45, delay: -4 },
];

/**
 * A soft cone of light that shines downward from the pointer, with a small glowing ball at its source.
 * Nothing is visible until the pointer is over the parent; the light fades in and out slowly.
 * The parent needs `relative overflow-hidden` and a radius; its content should sit above with `relative z-10`.
 * Drive it with {@link usePointerLight}.
 */
export const LightRays = () => (
  <div aria-hidden="true" className="light-rays pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]">
    <div className="light-rays-fan">
      <span className="light-rays-cone" />
      {RAYS.map((ray) => (
        <span
          key={ray.angle}
          className="light-ray"
          style={
            {
              "--ray-angle": `${ray.angle}deg`,
              "--ray-width": `${ray.width}px`,
              "--ray-opacity": ray.opacity,
              "--ray-delay": `${ray.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
    <div className="light-rays-ball" />
  </div>
);

/**
 * While the pointer is over `ref`, drifts the light source toward it slowly and fades the light in; on leave it
 * stays where it was and fades out. Writes CSS variables straight to the element, so hovering never re-renders React.
 * Touch devices and reduced-motion users get no light at all.
 */
export const usePointerLight = (ref: RefObject<HTMLElement | null>) => {
  const reducedMotion = useReducedMotion() === true;

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion || !window.matchMedia?.("(hover: hover)")?.matches) return;

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let on = 0;
    let targetOn = 0;
    let seeded = false;
    let frame = 0;

    const tick = () => {
      frame = 0;
      // Slow follow, and a slower fade-out than fade-in: the light trails the cursor and lingers when it leaves.
      x += (targetX - x) * 0.055;
      y += (targetY - y) * 0.055;
      on += (targetOn - on) * (targetOn > on ? 0.05 : 0.022);
      element.style.setProperty("--light-x", `${x.toFixed(1)}px`);
      element.style.setProperty("--light-y", `${y.toFixed(1)}px`);
      element.style.setProperty("--light-on", on.toFixed(3));
      if (Math.abs(targetX - x) > 0.3 || Math.abs(targetY - y) > 0.3 || Math.abs(targetOn - on) > 0.003) {
        frame = requestAnimationFrame(tick);
      }
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!seeded) {
        x = targetX;
        y = targetY;
        seeded = true;
      }
      targetOn = 1;
      kick();
    };
    const onLeave = () => {
      targetOn = 0;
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
