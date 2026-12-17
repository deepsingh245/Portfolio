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
  /** With two or more words it loops: type, hold, erase, then type the next one. `children` should be the first word. */
  words?: string[];
  /** How long a finished word stays on screen, in ms. */
  pauseDelay?: number;
  /** Time per erased character, in ms. */
  deleteSpeed?: number;
}

type Phase = "start" | "typing" | "holding" | "erasing" | "gap";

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
  words,
  pauseDelay = 3200,
  deleteSpeed = 22,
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

  // Rotating mode: a small state machine driven by one timeout per step. It pauses while off screen.
  const rotating = !reducedMotion && !!words && words.length > 1;
  const onScreen = useInView(elementRef as React.RefObject<Element>, { amount: 0.1 });
  const [phase, setPhase] = useState<Phase>("start");
  const [wordIndex, setWordIndex] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!rotating || !words || !onScreen) return;
    const word = words[wordIndex];
    let wait = duration;
    let next: () => void;
    if (phase === "start") {
      wait = delay;
      next = () => setPhase("typing");
    } else if (phase === "typing") {
      next = count < word.length ? () => setCount(count + 1) : () => setPhase("holding");
      if (count >= word.length) wait = 0;
    } else if (phase === "holding") {
      wait = pauseDelay;
      next = () => setPhase("erasing");
    } else if (phase === "erasing") {
      wait = deleteSpeed;
      next = count > 0 ? () => setCount(count - 1) : () => setPhase("gap");
      if (count === 0) wait = 0;
    } else {
      wait = 380;
      next = () => {
        setWordIndex((wordIndex + 1) % words.length);
        setPhase("typing");
      };
    }
    const timer = window.setTimeout(next, wait);
    return () => window.clearTimeout(timer);
  }, [rotating, words, onScreen, phase, wordIndex, count, duration, delay, pauseDelay, deleteSpeed]);

  useEffect(() => {
    if (rotating) return;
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
  }, [children.length, delay, reducedMotion, rotating, shouldStart]);

  useEffect(() => {
    if (rotating || reducedMotion || !started) return;

    let typedChars = 0;
    const intervalId = window.setInterval(() => {
      typedChars += 1;
      if (typedChars >= children.length) {
        setDisplayedCount(children.length);
        window.clearInterval(intervalId);
      } else {
        setDisplayedCount(typedChars);
      }
    }, duration);

    return () => window.clearInterval(intervalId);
  }, [children, duration, reducedMotion, rotating, started]);

  const visibleText = rotating && words ? words[wordIndex].slice(0, count) : children.slice(0, displayedCount);
  const isComplete = rotating ? phase === "holding" : displayedCount >= children.length;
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
        {visibleText}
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
