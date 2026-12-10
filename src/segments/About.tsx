import { ArrowUpRight } from "lucide-react";
import { portfolioKnowledge } from "@/data/profile";
import Skills from "./Skills";

const About = () => {
  const { identity } = portfolioKnowledge;
  const currentRole = portfolioKnowledge.experience[0];

  return (
    <section id="about" className="studio-section scroll-mt-6 border-b-2 border-border" aria-labelledby="overview-heading">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Engineering overview
          </p>
          <h2 id="overview-heading" className="studio-section-title">
            How I work.
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">01 / PROFILE</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(255px,0.75fr)] lg:gap-8">
        <div className="flex flex-col justify-between gap-5 border-l-2 border-foreground/20 pl-5 sm:pl-6">
          <div>
            <h3 className="mb-3 text-lg font-bold tracking-tight text-foreground">About me</h3>
            <p className="max-w-[62ch] text-[15px] leading-7 text-foreground/90">
              {identity.aboutBullets[1]}
            </p>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-7 text-muted-foreground">
              {identity.aboutBullets[2]}
            </p>
          </div>
          <p className="max-w-[62ch] text-sm leading-6 text-muted-foreground">
            {identity.aboutBullets[3]}
          </p>
        </div>

        {currentRole && (
          <aside className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-card/70 p-5">
            <div>
              <p className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Currently working
              </p>
              <h3 className="text-xl font-bold leading-tight tracking-tight text-foreground">
                {currentRole.company}
              </h3>
              <p className="mt-2 text-sm font-medium text-foreground">{currentRole.role}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{currentRole.period}</p>
            </div>
            <a
              href="#experience"
              className="inline-flex min-h-9 w-fit items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              View experience
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </aside>
        )}
      </div>

      <Skills />
    </section>
  );
};

export default About;
