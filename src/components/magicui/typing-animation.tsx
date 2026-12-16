import { useEffect, useMemo, useRef, useState, type ComponentType, type RefAttributes } from "react";
import { motion, useInView, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";

type TypingElement = "span" | "p" | "h1" | "h2" | "h3" | "div";
type TypingMotionComponent = ComponentType<Omit<HTMLMotionProps<"span">, "ref"> & RefAttributes<HTMLElement>>;

export interface TypingAnimationProps extends Omit<HTMLMotionProps<"span">, "children"> {
  children: string;
  className?: string;
  duration?: number;
  delay?: number;
  as?: TypingElement;
  startOnView?: boolean;
  showCursor?: boolean;
  cursorClassName?: string;
}

/** Magic UI-style character typing animation with accessible full-text fallback and reduced-motion support. */
export function TypingAnimation({
  children,
  className,
  duration = 45,
  delay = 0,
  as = "span",
  startOnView = false,
  showCursor = true,
  cursorClassName,
  ...props
}: TypingAnimationProps) {
  const reducedMotion = useReducedMotion() === true;
  const elementRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(elementRef as React.RefObject<Element>, {
    amount: 0.3,
    once: true,
  });

  const [displayedCount, setDisplayedCount] = useState<number>(() =>
    reducedMotion ? children.length : 0
  );
  const [started, setStarted] = useState<boolean>(reducedMotion);

  const shouldStart = !startOnView || isInView;

  useEffect(() => {
    if (reducedMotion) {
      setStarted(true);
      setDisplayedCount(children.length);
      return;
    }
    if (!shouldStart) return;

    const startTimeout = window.setTimeout(() => {
      setStarted(true);
    }, delay);

    return () => window.clearTimeout(startTimeout);
  }, [children.length, delay, reducedMotion, shouldStart]);

  useEffect(() => {
    if (reducedMotion || !started) return;

    let count = 0;
    const intervalId = window.setInterval(() => {
      count += 1;
      if (count >= children.length) {
        setDisplayedCount(children.length);
        window.clearInterval(intervalId);
      } else {
        setDisplayedCount(count);
      }
    }, duration);

    return () => window.clearInterval(intervalId);
  }, [children, duration, reducedMotion, started]);

  const isComplete = displayedCount >= children.length;
  const MotionComponent = useMemo(
    () => motion.create(as) as TypingMotionComponent,
    [as]
  );

  return (
    <MotionComponent
      ref={elementRef}
      className={cn("inline-block", className)}
      {...props}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.slice(0, displayedCount)}
        {showCursor && !reducedMotion && (
          <span
            className={cn(
              "ml-0.5 inline-block h-[0.88em] w-[0.08em] translate-y-[0.06em] rounded-full bg-current align-baseline",
              isComplete ? "animate-[pulse_1.1s_ease-in-out_infinite] opacity-70" : "opacity-100",
              cursorClassName
            )}
          />
        )}
      </span>
    </MotionComponent>
  );
}
