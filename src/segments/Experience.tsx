import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight, BriefcaseIcon, ShieldCheckIcon, UsersIcon, ZapIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageCarousel } from "@/components/ui/image-carousel";
import { Modal } from "@/components/ui/modal";
import { AmbientLight, usePointerLight } from "@/components/magicui/ambient-light";
import { portfolioKnowledge } from "@/data/profile";
import { cn } from "@/lib/utils";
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

interface CaseStudyCardProps {
  project: ExperienceProject;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  reducedMotion: boolean;
  cardRef: (el: HTMLElement | null) => void;
}

const CaseStudyCard = ({ project, index, total, scrollYProgress, reducedMotion, cardRef }: CaseStudyCardProps) => {
  const ProjectIcon = projectIcons[project.icon];
  const [overview, ...highlights] = project.description;

  // Map global deck scroll progress so earlier cards tuck smoothly beneath incoming cards.
  const stepSpan = total > 1 ? 1 / (total - 1) : 1;
  const startCover = index * stepSpan;
  const endCover = Math.min(1, (index + 1) * stepSpan);
  const targetScale = total > 1 && index < total - 1 ? 1 - (total - 1 - index) * 0.035 : 1;

  const scale = useTransform(
    scrollYProgress,
    [0, startCover, endCover, 1],
    [1, 1, targetScale, targetScale]
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, startCover, endCover, 1],
    [1, 1, index < total - 1 ? 0.82 : 1, index < total - 1 ? 0.72 : 1]
  );

  return (
    <motion.article
      ref={cardRef}
      style={{
        top: `${index * 14}px`,
        zIndex: index + 1,
        scale: reducedMotion || total <= 1 ? 1 : scale,
        opacity: reducedMotion || total <= 1 ? 1 : opacity,
      }}
      className="sticky origin-top rounded-xl border border-border bg-card p-5 shadow-[0_-8px_30px_rgba(0,0,0,0.14)] dark:shadow-[0_-10px_34px_rgba(0,0,0,0.45)] sm:p-7"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-background">
            <ProjectIcon className="size-5 text-foreground/80" aria-hidden="true" />
          </span>
          <div>
            <p className="mb-1 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">0{index + 1} / {project.tag}</p>
            <h3 className="text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl">{project.title}</h3>
          </div>
        </div>
        <span className="hidden rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-muted-foreground sm:inline-flex">
          0{index + 1} / 0{total}
        </span>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-8">
        <ImageCarousel images={project.images ?? projectImages[project.title]} alt={project.title} />
        <div className="min-w-0">
          {overview && <p className="text-sm leading-6 text-foreground/90">{overview}</p>}
          {highlights.length > 0 && (
            <div className="mt-3.5">
              <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">Engineering highlights</h4>
              <ul className="list-disc space-y-2 pl-4 marker:text-muted-foreground">
                {highlights.map((highlight) => (
                  <li key={highlight} className="text-[13px] leading-5 text-muted-foreground">{highlight}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">Technologies and practices</h4>
        <SkillList skills={project.tech} />
      </div>
    </motion.article>
  );
};

interface CaseStudyDeckProps {
  experience: ExperienceEntry;
}

const CaseStudyDeck = ({ experience }: CaseStudyDeckProps) => {
  const projects = experience.projects ?? [];
  const deckScrollRef = useRef<HTMLDivElement>(null);
  const deckListRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotion() === true;

  const { scrollYProgress } = useScroll({ container: deckScrollRef });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (projects.length <= 1) return;
    const nextIndex = Math.min(
      projects.length - 1,
      Math.max(0, Math.round(latest * (projects.length - 1)))
    );
    setActiveIndex(nextIndex);
  });

  const jumpToCard = (index: number) => {
    const container = deckScrollRef.current;
    const list = deckListRef.current;
    if (!container || !list) return;
    const paddingTop = Number.parseFloat(getComputedStyle(container).paddingTop) || 0;
    const gap = Number.parseFloat(getComputedStyle(list).rowGap) || 32;
    let offset = index === 0 ? 0 : paddingTop;
    for (let i = 0; i < index; i += 1) {
      offset += (cardRefs.current[i]?.offsetHeight ?? 0) + gap;
    }
    const targetTop = Math.max(0, offset - index * 14);
    container.scrollTo({
      top: targetTop,
      behavior: reducedMotion ? "auto" : "smooth",
    });
    setActiveIndex(index);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-background">
      <header className="shrink-0 border-b border-border px-5 py-5 pr-16 sm:px-8 sm:py-6 sm:pr-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Engineering case studies</p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{experience.company}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{experience.role} · {experience.period}</p>
          </div>
          {projects.length > 1 && (
            <div role="tablist" aria-label="Case study cards" className="flex flex-wrap gap-1.5">
              {projects.map((project, index) => (
                <button
                  key={project.title}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === index}
                  onClick={() => jumpToCard(index)}
                  className={cn(
                    "min-h-8 rounded-full border px-3 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    activeIndex === index
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  0{index + 1} · {project.title.split(" - ")[0]}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <div
        ref={deckScrollRef}
        className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain bg-muted/20 px-4 py-5 sm:px-8 sm:py-6"
      >
        <div ref={deckListRef} className="flex flex-col gap-8 pb-[28vh]">
          {projects.map((project, index) => (
            <CaseStudyCard
              key={project.title}
              project={project}
              index={index}
              total={projects.length}
              scrollYProgress={scrollYProgress}
              reducedMotion={reducedMotion}
              cardRef={(el) => { cardRefs.current[index] = el; }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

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
        className="h-[min(88dvh,52rem)] max-w-5xl rounded-xl p-0"
      >
        {selectedExperience && <CaseStudyDeck experience={selectedExperience} />}
      </Modal>
    </section>
  );
};

export default Experience;
