import { useState } from "react";
import { ArrowUpRight, BriefcaseIcon, ShieldCheckIcon, UsersIcon, ZapIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageCarousel } from "@/components/ui/image-carousel";
import { Modal } from "@/components/ui/modal";
import { portfolioKnowledge } from "@/data/profile";
import type { ExperienceEntry, ExperienceProject } from "@/types/profile";
import coreHrmsDashboard from "@/assets/images/core-hrms-dashboard.png";
import coreHrmsCandidateLifecycle from "@/assets/images/core-hrms-candidate-lifecycle.png";
import coreHrmsAiEvaluation from "@/assets/images/core-hrms-ai-evaluation.png";
import ldgersLanding from "@/assets/images/ldgers-landing-optimized.jpg";
import onTheSpotHero from "@/assets/images/onthespot-hero-optimized.jpg";
import onTheSpotStackPlan from "@/assets/images/onthespot-stack-plan-optimized.jpg";

const [currentRole, ...previousRoles] = portfolioKnowledge.experience;

const projectIcons: Record<ExperienceProject["icon"], typeof ShieldCheckIcon> = {
  shield: ShieldCheckIcon,
  users: UsersIcon,
  zap: ZapIcon,
};

// Assets stay out of profile.ts, which is also imported by the Netlify chat function.
const projectImages: Record<string, string[]> = {
  "LDGERS Platform": [ldgersLanding],
  "Core HRMS": [coreHrmsDashboard, coreHrmsCandidateLifecycle, coreHrmsAiEvaluation],
  "OnTheSpotTradeFlex - On The Spot": [onTheSpotHero, onTheSpotStackPlan],
};

const SkillList = ({ skills }: { skills: string[] }) => (
  <ul className="flex flex-wrap gap-2" aria-label="Technologies">
    {skills.map((skill) => (
      <li key={skill}>
        <Badge variant="secondary" className="rounded-md border border-border/70 bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground/80">
          {skill}
        </Badge>
      </li>
    ))}
  </ul>
);

const Experience = () => {
  const [selectedExperience, setSelectedExperience] = useState<ExperienceEntry | null>(null);

  return (
    <section id="experience" aria-labelledby="experience-heading" className="studio-section scroll-mt-6 border-b-2 border-border">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            01 / Professional experience
          </p>
          <h2 id="experience-heading" className="studio-section-title">Engineering in practice.</h2>
        </div>
        <BriefcaseIcon className="hidden size-5 text-muted-foreground sm:block" aria-hidden="true" />
      </header>

      {currentRole && (
        <article className="grid gap-7 rounded-lg border border-border bg-card/70 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)] lg:gap-10">
          <div className="flex min-w-0 flex-col items-start">
            <div className="mb-6 flex w-full flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Current role</span>
              <span className="rounded-full border border-border px-3 py-1 font-mono text-xs text-foreground/80">{currentRole.period}</span>
            </div>
            <h3 className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-[28px]">{currentRole.company}</h3>
            <p className="mt-1 text-base font-medium text-foreground/90">{currentRole.role}</p>
            <p className="mt-5 max-w-[60ch] text-[15px] leading-7 text-muted-foreground">{currentRole.description}</p>
            <div className="mt-5"><SkillList skills={currentRole.skills} /></div>
            {currentRole.projects && currentRole.projects.length > 0 && (
              <Button
                type="button"
                variant="outline"
                className="mt-7 min-h-11 gap-2 rounded-md border-foreground/25 px-4 text-sm font-semibold hover:border-foreground/60"
                onClick={() => setSelectedExperience(currentRole)}
              >
                Explore engineering work
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>

          {currentRole.projects && currentRole.projects.length > 0 && (
            <div className="min-w-0 border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Selected professional work</p>
              <ul className="divide-y divide-border border-y border-border">
                {currentRole.projects.map((project, index) => {
                  const ProjectIcon = projectIcons[project.icon];
                  return (
                    <li key={project.title} className="flex min-w-0 items-start gap-3 py-4">
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                        <ProjectIcon className="size-4 text-foreground/70" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="mb-1 font-mono text-[10px] text-muted-foreground">0{index + 1} / {project.tag}</p>
                        <h4 className="text-sm font-semibold leading-snug text-foreground">{project.title}</h4>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </article>
      )}

      {previousRoles.length > 0 && (
        <div className="mt-9">
          <h3 className="mb-3 text-base font-semibold text-foreground">Previous experience</h3>
          <ol className="divide-y divide-border border-y border-border">
            {previousRoles.map((role) => (
              <li key={role.company + "-" + role.role} className="grid gap-3 py-5 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] md:gap-8">
                <div className="flex flex-wrap items-start justify-between gap-2 md:block">
                  <div>
                    <h4 className="text-base font-semibold text-foreground">{role.company}</h4>
                    <p className="text-sm text-foreground/80">{role.role}</p>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground md:mt-2">{role.period}</p>
                </div>
                <div>
                  <p className="mb-3 max-w-[70ch] text-sm leading-6 text-muted-foreground">{role.description}</p>
                  <SkillList skills={role.skills} />
                  {role.projects && role.projects.length > 0 && (
                    <Button type="button" variant="link" className="mt-3 h-auto p-0 text-sm" onClick={() => setSelectedExperience(role)}>
                      Explore projects <ArrowUpRight className="ml-1 size-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      <Modal
        isOpen={!!selectedExperience}
        onClose={() => setSelectedExperience(null)}
        ariaLabel="Professional engineering case studies"
        className="max-w-5xl rounded-lg p-0"
      >
        {selectedExperience && (
          <div className="bg-background">
            <header className="border-b border-border px-5 py-6 pr-16 sm:px-8 sm:py-7 sm:pr-16">
              <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Engineering case studies</p>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">{selectedExperience.company}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{selectedExperience.role} · {selectedExperience.period}</p>
            </header>

            <div className="divide-y divide-border">
              {selectedExperience.projects?.map((project, index) => {
                const ProjectIcon = projectIcons[project.icon];
                const [overview, ...highlights] = project.description;
                return (
                  <article key={project.title} className="px-5 py-8 sm:px-8 sm:py-10">
                    <div className="mb-5 flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-card">
                        <ProjectIcon className="size-5 text-foreground/80" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">0{index + 1} / {project.tag}</p>
                        <h3 className="text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl">{project.title}</h3>
                      </div>
                    </div>

                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-8">
                      <ImageCarousel images={project.images ?? projectImages[project.title]} alt={project.title} />
                      <div className="min-w-0">
                        {overview && <p className="text-[15px] leading-7 text-foreground/90">{overview}</p>}
                        {highlights.length > 0 && (
                          <div className="mt-5">
                            <h4 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">Engineering highlights</h4>
                            <ul className="space-y-3 border-l border-border pl-4">
                              {highlights.map((highlight) => (
                                <li key={highlight} className="text-sm leading-6 text-muted-foreground">{highlight}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 border-t border-border pt-4">
                      <h4 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">Technologies and practices</h4>
                      <SkillList skills={project.tech} />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};

export default Experience;
