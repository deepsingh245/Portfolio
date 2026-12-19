import { useRef, useState } from "react";
import { ArrowUpRight, BriefcaseIcon, ShieldCheckIcon, UsersIcon, ZapIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { AmbientLight, usePointerLight } from "@/components/magicui/ambient-light";
import { portfolioKnowledge } from "@/data/profile";
import { CaseStudyShowcase } from "@/components/experience/CaseStudyShowcase";
import type { ExperienceEntry, ExperienceProject } from "@/types/profile";
import coreHrmsDashboard from "@/assets/images/core-hrms-dashboard.webp";
import coreHrmsCandidateLifecycle from "@/assets/images/core-hrms-candidate-lifecycle.webp";
import coreHrmsAiEvaluation from "@/assets/images/core-hrms-ai-evaluation.webp";
import ldgersLanding from "@/assets/images/ldgers-landing-optimized.webp";
import onTheSpotHero from "@/assets/images/onthespot-hero-optimized.webp";
import onTheSpotStackPlan from "@/assets/images/onthespot-stack-plan-optimized.webp";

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
  const currentRoleRef = useRef<HTMLElement>(null);
  usePointerLight(currentRoleRef);

  return (
    <section id="experience" aria-labelledby="experience-heading" className="studio-section scroll-mt-6 border-b-2 border-border">
      <header data-reveal="up" className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            01 / Professional experience
          </p>
          <h2 id="experience-heading" className="studio-section-title">Engineering in practice.</h2>
        </div>
        <BriefcaseIcon className="hidden size-5 text-muted-foreground sm:block" aria-hidden="true" />
      </header>

      {currentRole && (
        <article ref={currentRoleRef} data-reveal="up" data-reveal-order="1" className="relative grid gap-7 overflow-hidden rounded-xl border border-border bg-card/70 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)] lg:gap-10">
          <AmbientLight />
          <div className="relative z-10 flex min-w-0 flex-col items-start">
            <div className="mb-6 flex w-full flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Current role</span>
              <span className="rounded-full border border-border px-3 py-1 text-xs text-foreground/80">{currentRole.period}</span>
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
            <div className="relative z-10 flex min-w-0 flex-col border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Selected professional work</p>
              <ul className="flex flex-1 flex-col divide-y divide-border">
                {currentRole.projects.map((project, index) => {
                  const ProjectIcon = projectIcons[project.icon];
                  return (
                    <li key={project.title} data-reveal="up" data-reveal-order={index % 4} className="flex min-w-0 flex-1 items-center gap-3 py-4">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                        <ProjectIcon className="size-4 text-foreground/70" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="mb-1 text-[10px] text-muted-foreground">0{index + 1} / {project.tag}</p>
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
          <h3 data-reveal="up" className="mb-3 text-base font-semibold text-foreground">Previous experience</h3>
          <ol className="divide-y divide-border border-t border-border">
            {previousRoles.map((role, index) => (
              <li key={role.company + "-" + role.role} data-reveal="up" data-reveal-order={index % 4} className="grid gap-3 py-5 last:pb-0 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] md:gap-8">
                <div className="flex flex-wrap items-start justify-between gap-2 md:block">
                  <div>
                    <h4 className="text-base font-semibold text-foreground">{role.company}</h4>
                    <p className="text-sm text-foreground/80">{role.role}</p>
                  </div>
                  <p className="text-xs text-muted-foreground md:mt-2">{role.period}</p>
                </div>
                <div>
                  <p className="mb-3 max-w-[70ch] text-sm leading-6 text-muted-foreground">{role.description}</p>
                  <SkillList skills={role.skills} />
                  {role.projects && role.projects.length > 0 && (
                    <Button type="button" variant="link" className="mt-3 h-auto p-0 text-sm no-underline hover:no-underline" onClick={() => setSelectedExperience(role)}>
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
        scrollable={false}
        fullscreen
      >
        {selectedExperience && <CaseStudyShowcase experience={selectedExperience} images={projectImages} />}
      </Modal>
    </section>
  );
};

export default Experience;
