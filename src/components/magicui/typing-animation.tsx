import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TypingElement = "span" | "p" | "h1" | "h2" | "h3" | "div";

export interface TypingAnimationProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  children: string;
  className?: string;
  duration?: number;
  delay?: number;
  as?: TypingElement;
  startOnView?: boolean;
  showCursor?: boolean;
  cursorClassName?: string;
  /** With two or more words it loops: hold first word on paint, erase, then type the next one. */
  words?: string[];
  /** How long a finished word stays on screen, in ms. */
  pauseDelay?: number;
  /** Time per erased character, in ms. */
  deleteSpeed?: number;
}

type Phase = "typing" | "holding" | "erasing" | "gap";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;

/** Character typing animation with immediate first-word paint, visibility pausing, and reduced-motion support. */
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
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const elementRef = useRef<HTMLElement | null>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [hasBeenInView, setHasBeenInView] = useState(!startOnView);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = elementRef.current;
    if (!el || typeof window.IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting);
        if (entry.isIntersecting) setHasBeenInView(true);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const rotating = !reducedMotion && !!words && words.length > 1;
  // Start with the first headline already visible so LCP text paints on frame 1 with zero initial timers.
  const [phase, setPhase] = useState<Phase>("holding");
  const [wordIndex, setWordIndex] = useState(0);
  const [count, setCount] = useState(() => (words?.[0]?.length ?? children.length));

  const [displayedCount, setDisplayedCount] = useState<number>(() =>
    reducedMotion || rotating ? children.length : 0
  );
  const [started, setStarted] = useState<boolean>(reducedMotion);

  useEffect(() => {
    if (!rotating || !words || !onScreen) return;
    const word = words[wordIndex];
    let wait = duration;
    let next: () => void;
    if (phase === "typing") {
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
  }, [rotating, words, onScreen, phase, wordIndex, count, duration, pauseDelay, deleteSpeed]);

  useEffect(() => {
    if (rotating) return;
    if (reducedMotion) {
      setStarted(true);
      setDisplayedCount(children.length);
      return;
    }
    if (!hasBeenInView) return;

    const startTimeout = window.setTimeout(() => setStarted(true), delay);
    return () => window.clearTimeout(startTimeout);
  }, [children.length, delay, reducedMotion, rotating, hasBeenInView]);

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
  const Tag = as;

  return (
    <Tag
      ref={elementRef as never}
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
    </Tag>
  );
}
