import { CodeIcon, StarIcon, TrophyIcon } from "lucide-react";
import { portfolioKnowledge } from "@/data/profile";
import type { Achievement } from "@/types/profile";

const iconMap: Record<Achievement["icon"], typeof TrophyIcon> = {
  trophy: TrophyIcon,
  star: StarIcon,
  code: CodeIcon,
};

const Achievements = () => (
  <section id="achievements" aria-labelledby="achievements-heading" className="studio-section scroll-mt-6 border-b-2 border-border">
    <header className="mb-7">
      <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        03 / Milestones
      </p>
      <h2 id="achievements-heading" className="studio-section-title">A few milestones.</h2>
    </header>

    <ol className="grid gap-3 lg:grid-cols-3">
      {portfolioKnowledge.achievements.map((achievement, index) => {
        const Icon = iconMap[achievement.icon];

        return (
          <li key={achievement.title} className="flex min-w-0 flex-col rounded-lg border border-border bg-card/60 p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
                Milestone 0{index + 1}
              </span>
              <Icon className={"size-5 " + achievement.color} aria-hidden="true" />
            </div>
            <h3 className="max-w-[28ch] text-lg font-bold leading-snug tracking-tight text-foreground">
              {achievement.title}
            </h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {achievement.description}
            </p>
          </li>
        );
      })}
    </ol>
  </section>
);

export default Achievements;
