import { ArrowUpRight } from "lucide-react";
import { portfolioKnowledge } from "@/data/profile";
import Skills from "./Skills";

const About = () => {
  const { identity } = portfolioKnowledge;

  return (
    <section id="about" className="studio-section scroll-mt-6 border-b-2 border-border" aria-labelledby="overview-heading">
      <div data-reveal="up" className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Engineering overview
          </p>
          <h2 id="overview-heading" className="studio-section-title">
            How I work.
          </h2>
        </div>
        <span className="text-xs text-muted-foreground">01 / PROFILE</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(255px,0.75fr)] lg:gap-8">
        <div data-reveal="up" data-reveal-order="1" className="flex flex-col justify-between gap-5 border-l-2 border-foreground/20 pl-5 sm:pl-6">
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

        {identity.focusAreas.length > 0 && (
          <aside data-reveal="up" data-reveal-order="2" className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-card/70 p-5">
            <div>
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Core focus
              </p>
              <ul className="space-y-2.5 text-sm font-medium text-foreground/90">
                {identity.focusAreas.map((area) => (
                  <li key={area} className="flex items-center gap-2.5">
                    <span className="size-1.5 shrink-0 rounded-full bg-foreground/50" aria-hidden="true" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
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
