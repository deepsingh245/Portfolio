import { ArrowDownRight, FileDown, Mail } from "lucide-react";
// import { AnimatedThemeToggler } from "@/components/magicui/animated-theme-toggler"; // theme toggle paused for now
import { PortraitOrbit } from "@/components/hero/PortraitOrbit";
import { TypingAnimation } from "@/components/magicui/typing-animation";
import { portfolioKnowledge } from "@/data/profile";
import { useTheme } from "@/hooks/useTheme";

const deepWhite = new URL("../assets/images/deep-white.png", import.meta.url).href;
const deep = new URL("../assets/images/deep.png", import.meta.url).href;

const Header = () => {
  const { theme } = useTheme();
  const { identity } = portfolioKnowledge;
  const resume = identity.links.find((link) => link.kind === "resume");

  return (
    <header id="top" className="border-x-0 border-y-2 border-border">
      <div className="flex min-h-14 items-center justify-between gap-4 border-b border-border px-4 sm:px-6 lg:px-8">
        <span className="text-sm font-semibold tracking-tight text-foreground">
          {identity.name}
        </span>
        <div className="flex items-center gap-2">
          {/* Theme toggle paused for now:
          <AnimatedThemeToggler className="!size-11 !rounded-md !p-1.5 !shadow-none hover:!shadow-none [&_svg]:!size-4" />
          */}
          {resume && (
            <a
              href={resume.url}
              download={resume.download ? "Simrandeep_Singh_Resume.pdf" : undefined}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-xs font-semibold text-foreground transition-colors duration-200 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <FileDown className="size-3.5" aria-hidden="true" />
              Resume
            </a>
          )}
        </div>
      </div>

      <div className="studio-hero-enter studio-section grid items-center gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(260px,0.55fr)] lg:gap-12">
        <div className="max-w-[720px]">
          <p className="hero-support-enter mb-5 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground" style={{ animationDelay: "80ms" }}>
            {identity.title} · {identity.location}
          </p>

          <h1 className="relative max-w-[15ch] text-balance text-[clamp(2.5rem,5vw,3.5rem)] font-black leading-[1.06] tracking-[-0.055em] text-foreground">
            {/* Every quote is laid out invisibly in one cell, so the headline never changes height as they rotate. */}
            <span aria-hidden="true" className="invisible grid select-none">
              {identity.headlineQuotes.map((quote) => (
                <span key={quote} className="col-start-1 row-start-1">{quote}</span>
              ))}
            </span>
            <TypingAnimation
              as="span"
              duration={42}
              delay={180}
              words={identity.headlineQuotes}
              pauseDelay={3200}
              className="absolute inset-0 block text-balance"
            >
              {identity.headlineQuotes[0]}
            </TypingAnimation>
          </h1>
          <p className="hero-support-enter mt-5 max-w-[59ch] text-[clamp(0.95rem,1.2vw,1.05rem)] leading-relaxed text-muted-foreground" style={{ animationDelay: "560ms" }}>
            {identity.intro}
          </p>

          <div className="hero-support-enter mt-7 flex flex-wrap items-center gap-3" style={{ animationDelay: "650ms" }}>
            <a
              href="#projects"
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-foreground px-5 text-sm font-semibold text-background transition-transform duration-200 ease-[var(--studio-ease)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transform-none"
            >
              Explore my work
              <ArrowDownRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-5 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Contact me
              <Mail className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <PortraitOrbit src={theme === "dark" ? deep : deepWhite} alt={identity.name} />
      </div>
    </header>
  );
};

export default Header;
