import { forwardRef, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { AnimatedBeam } from "@/components/magicui/animated-beam";
import { ClipboardList, Code, PenTool, Rocket, Search, ShieldCheck, type LucideIcon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import Skills from "./Skills";

type Step = {
  key: string;
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Position in the 3-column desktop grid. The second row runs right to left, like the flow itself. */
  place: string;
};

const steps: Step[] = [
  { key: "rd", number: "01", title: "R&D", description: "Explore needs and options", icon: Search, place: "md:col-start-1 md:row-start-1" },
  { key: "plan", number: "02", title: "Plan", description: "Define scope and architecture", icon: ClipboardList, place: "md:col-start-2 md:row-start-1" },
  { key: "design", number: "03", title: "Design", description: "Map flows and interfaces", icon: PenTool, place: "md:col-start-3 md:row-start-1" },
  { key: "code", number: "04", title: "Code", description: "Build UI and APIs", icon: Code, place: "md:col-start-3 md:row-start-2" },
  { key: "test", number: "05", title: "Test", description: "Check quality and accessibility", icon: ShieldCheck, place: "md:col-start-2 md:row-start-2" },
  { key: "deploy", number: "06", title: "Deploy", description: "Release and monitor", icon: Rocket, place: "md:col-start-1 md:row-start-2" },
];

// Icon box is 56px, the beams start/stop just outside it.
const ICON_EDGE = 38;

const accentText = "text-blue-600 dark:text-[#8fb0d0]";

const StepIcon = forwardRef<HTMLDivElement, { icon: LucideIcon }>(({ icon: Icon }, ref) => (
  <div
    ref={ref}
    className="relative z-10 flex size-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-background"
  >
    <Icon className={cn("size-6", accentText)} strokeWidth={1.75} aria-hidden="true" />
  </div>
));
StepIcon.displayName = "StepIcon";

const ProcessFlow = () => {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [showBeams, setShowBeams] = useState(false);
  const [beamsVisible, setBeamsVisible] = useState(false);
  const iconRefs = {
    rd: useRef<HTMLDivElement>(null),
    plan: useRef<HTMLDivElement>(null),
    design: useRef<HTMLDivElement>(null),
    code: useRef<HTMLDivElement>(null),
    test: useRef<HTMLDivElement>(null),
    deploy: useRef<HTMLDivElement>(null),
  };

  // Mount the 6 AnimatedBeam SVGs only on md+ viewports so mobile pays zero reflow or SVG gradient cost.
  useEffect(() => {
    const mq = window.matchMedia?.("(min-width: 768px)");
    if (!mq) return;
    const sync = () => setShowBeams(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!showBeams || !containerRef.current || typeof window.IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(
      ([entry]) => setBeamsVisible(entry.isIntersecting),
      { rootMargin: "120px 0px" }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [showBeams]);

  const dark = theme === "dark";
  const accent = dark ? "#8fb0d0" : "#2563eb";
  const neutral = dark ? "#9aa4b2" : "#64748b";
  const shared = {
    containerRef,
    pathWidth: 1.6,
    duration: 3.4,
    repeat: reduceMotion ? 0 : Infinity,
    repeatDelay: 1.2,
    gradientStartColor: dark ? "#6f93b8" : "#3b82f6",
    gradientStopColor: dark ? "#e6f0fa" : "#1d4ed8",
  };
  const forward = { ...shared, pathColor: accent, pathOpacity: 0.55 };
  const back = { ...shared, pathColor: neutral, pathOpacity: 0.4 };

  return (
    <div ref={containerRef} className="relative">
      <ol className="grid gap-y-9 md:grid-cols-3 md:gap-x-4 md:gap-y-14">
      {steps.map((step, index) => (
        <li
          key={step.key}
          data-reveal="up"
          data-reveal-order={index % 4}
          className={cn("flex items-start gap-4 md:flex-col md:gap-4", step.place)}
        >
          <StepIcon ref={iconRefs[step.key as keyof typeof iconRefs]} icon={step.icon} />
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold leading-tight tracking-tight text-foreground sm:text-xl">
              <span className="mr-2 font-semibold tabular-nums">{step.number}</span>
              <span className={accentText}>{step.title}</span>
            </h3>
            <p className="mt-1.5 max-w-[18ch] text-sm leading-6 text-muted-foreground">
              {step.description}
            </p>
          </div>
        </li>
      ))}
      </ol>

      {showBeams && beamsVisible && (
        <div aria-hidden="true" className="pointer-events-none hidden md:block">
          <AnimatedBeam {...forward} repeat={reduceMotion ? 0 : Infinity} fromRef={iconRefs.rd} toRef={iconRefs.plan} startXOffset={ICON_EDGE} endXOffset={-ICON_EDGE} arrow delay={0} />
          <AnimatedBeam {...forward} repeat={reduceMotion ? 0 : Infinity} fromRef={iconRefs.plan} toRef={iconRefs.design} startXOffset={ICON_EDGE} endXOffset={-ICON_EDGE} arrow delay={0.6} />
          <AnimatedBeam {...forward} repeat={reduceMotion ? 0 : Infinity} fromRef={iconRefs.design} toRef={iconRefs.code} startXOffset={ICON_EDGE} endXOffset={ICON_EDGE} semicircle delay={1.2} />
          {/* Code and Test feed each other: one curve bows down (code, then test) and one bows up (fix, then test again). */}
          <AnimatedBeam {...back} repeat={reduceMotion ? 0 : Infinity} fromRef={iconRefs.code} toRef={iconRefs.test} startXOffset={-ICON_EDGE} endXOffset={ICON_EDGE} startYOffset={6} endYOffset={6} curvature={-36} reverse arrow delay={1.8} />
          <AnimatedBeam {...forward} repeat={reduceMotion ? 0 : Infinity} fromRef={iconRefs.test} toRef={iconRefs.code} startXOffset={ICON_EDGE} endXOffset={-ICON_EDGE} startYOffset={-6} endYOffset={-6} curvature={36} arrow label="fix" delay={3} />
          <AnimatedBeam {...back} repeat={reduceMotion ? 0 : Infinity} fromRef={iconRefs.test} toRef={iconRefs.deploy} startXOffset={-ICON_EDGE} endXOffset={ICON_EDGE} reverse arrow delay={2.4} />
        </div>
      )}
    </div>
  );
};

const About = () => (
  <section id="about" className="studio-section scroll-mt-6 border-b-2 border-border" aria-labelledby="overview-heading">
    <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-14">
      <div data-reveal="up">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">About</p>
        <h2 id="overview-heading" className="studio-section-title">
          How I work<span className={accentText}>.</span>
        </h2>
        <div className="mt-5 space-y-4 text-[15px] leading-7">
          <p className="max-w-[56ch] text-foreground/90">
            I&apos;m a frontend engineer who takes ideas from research to production: accessible interfaces in React,
            Angular and Next.js, backed by Node.js services and typed end to end with TypeScript.
          </p>
          <p className="max-w-[56ch] text-muted-foreground">
            I like the seams, where a design becomes a component, where a component meets an API, and where an API
            meets data. Most of my work sits there: exploring the problem, shipping it in the browser, and keeping it
            fast, reliable and easy to change.
          </p>
          <p className="max-w-[56ch] text-sm leading-6 text-muted-foreground">
            Based in India and open to roles where creativity meets engineering.
          </p>
        </div>
      </div>

      {/* Nudged down so the first row of icons lines up with the "How I work." heading, not the eyebrow above it. */}
      <div className="lg:pt-3">
        <ProcessFlow />
      </div>
    </div>

    <Skills />
  </section>
);

export default About;
