import MilestoneArt from "@/components/achievements/MilestoneArt";
import { portfolioKnowledge } from "@/data/profile";

const accentText = "text-blue-600 dark:text-[#8fb0d0]";

const Achievements = () => (
  <section id="achievements" aria-labelledby="achievements-heading" className="studio-section scroll-mt-6 border-b-2 border-border">
    <header data-reveal="up" className="mb-8">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        03 / Milestones
      </p>
      <h2 id="achievements-heading" className="studio-section-title">
        A few milestones<span className={accentText}>.</span>
      </h2>
    </header>

    <ol className="relative before:absolute before:left-[6px] before:top-8 before:bottom-8 before:w-px before:bg-foreground/25">
      {portfolioKnowledge.achievements.map((achievement, index) => (
        <li
          key={achievement.title}
          data-reveal="up"
          data-reveal-order={index % 4}
          className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-4 border-b border-border py-6 last:border-b-0 sm:grid-cols-[5.5rem_minmax(0,1fr)] md:grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,21rem)] md:gap-x-8 md:py-7"
        >
          <div className="flex items-center gap-4 sm:gap-5">
            <span className={"relative z-10 size-3.5 shrink-0 rounded-full border-2 bg-background " + "border-blue-600 dark:border-[#8fb0d0]"} aria-hidden="true" />
            <span className="text-sm font-medium tabular-nums tracking-wide text-muted-foreground">
              0{index + 1}
            </span>
          </div>

          <div className="min-w-0">
            <h3 className="text-2xl font-extrabold leading-tight tracking-[-0.03em] text-foreground sm:text-3xl">
              {achievement.headline.lead} <span className={accentText}>{achievement.headline.accent}</span>
            </h3>
            <p className="mt-2 text-sm font-bold text-foreground sm:text-base">{achievement.event}</p>
            {achievement.detail && (
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{achievement.detail}</p>
            )}
          </div>

          <div className="col-start-2 md:col-start-auto flex justify-start md:justify-end">
            <div className="w-full max-w-[17rem] md:max-w-none">
              <MilestoneArt art={achievement.art} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default Achievements;
