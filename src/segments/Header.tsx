import { ArrowDownRight, ArrowUpRight, FileDown, Mail } from "lucide-react";
import { AnimatedThemeToggler } from "@/components/magicui/animated-theme-toggler";
import { portfolioKnowledge } from "@/data/profile";
import { useTheme } from "@/hooks/useTheme";

const deepWhite = new URL("../assets/images/deep-white.png", import.meta.url).href;
const deep = new URL("../assets/images/deep.png", import.meta.url).href;

const Header = () => {
  const { theme } = useTheme();
  const { identity } = portfolioKnowledge;
  const resume = identity.links.find((link) => link.kind === "resume");
  const email = identity.links.find((link) => link.kind === "email");
  const professionalLinks = identity.links.filter(
    (link) => link.kind === "github" || link.kind === "linkedin"
  );

  return (
    <header id="top" className="border-x-0 border-y-2 border-border">
      <div className="flex min-h-14 items-center justify-between gap-4 border-b border-border px-4 sm:px-6 lg:px-8">
        <span className="text-sm font-semibold tracking-tight text-foreground">
          {identity.name}
        </span>
        <div className="flex items-center gap-2">
          <AnimatedThemeToggler className="!size-11 !rounded-md !p-1.5 !shadow-none hover:!shadow-none [&_svg]:!size-4" />
          {resume && (
            <a
              href={resume.url}
              download={resume.download ? "Simrandeep_Singh_Resume.pdf" : undefined}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-xs font-semibold text-foreground transition-colors duration-200 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <FileDown className="size-3.5" aria-hidden="true" />
              Résumé
            </a>
          )}
        </div>
      </div>

      <div className="studio-hero-enter studio-section grid items-center gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(260px,0.55fr)] lg:gap-12">
        <div className="max-w-[720px]">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Open to opportunities
            </span>
            <span className="font-mono uppercase tracking-[0.16em]">
              {identity.title} · {identity.location}
            </span>
          </div>

          <p className="mb-2 text-sm font-semibold text-muted-foreground">
            I'm {identity.name}.
          </p>
          <h1 className="max-w-[15ch] text-balance text-[clamp(2.5rem,5vw,3.5rem)] font-black leading-[1.06] tracking-[-0.055em] text-foreground">
            Building software with purpose.
          </h1>
          <p className="mt-5 max-w-[59ch] text-[clamp(0.95rem,1.2vw,1.05rem)] leading-relaxed text-muted-foreground">
            {identity.intro}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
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

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs font-medium text-muted-foreground">
            {professionalLinks.map((link) => (
              <a
                key={link.kind}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {link.label}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ))}
            {email && <span className="text-muted-foreground/70">{email.url.replace("mailto:", "")}</span>}
          </div>
        </div>

        <div className="studio-portrait relative mx-auto w-full max-w-[310px] lg:mr-0">
          <div className="aspect-square overflow-hidden rounded-full border border-border bg-card p-1.5">
            <img
              src={theme === "dark" ? deep : deepWhite}
              width={300}
              height={300}
              fetchPriority="high"
              decoding="async"
              alt="Simrandeep Singh"
              className="h-full w-full rounded-full object-cover"
            />
          </div>
          <span className="pointer-events-none absolute -bottom-3 right-0 rounded-md border border-border bg-background px-3 py-1.5 font-mono text-[11px] text-muted-foreground">
            Design × Engineering
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
