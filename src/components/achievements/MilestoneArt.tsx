import type { ReactNode } from "react";
import type { Achievement } from "@/types/profile";

/**
 * Line illustrations for the milestones timeline. Neutral strokes use the foreground colour,
 * highlights use the accent. The route and wiring gently flow unless reduced motion is on.
 */
const accent = "text-blue-600 dark:text-[#8fb0d0]";
const faint = "text-foreground/30";
const strong = "text-foreground/70";

const Neutral = ({ children, tone = strong }: { children: ReactNode; tone?: string }) => (
  <g className={tone} stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </g>
);
const Accent = ({ children }: { children: ReactNode }) => (
  <g className={accent} stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </g>
);

const Pin = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} className={accent} stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round">
    <path d="M0 0c-9-12-12-19-12-25a12 12 0 1 1 24 0c0 6-3 13-12 25Z" className="fill-background" />
    <circle cx="0" cy="-25" r="4.5" />
  </g>
);

const RouteArt = () => (
  <>
    {/* Street grid with a few blocks and a park, so the route reads as a real map. */}
    <g className={faint} stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round">
      <path d="M8 56H332M8 88H332M8 120H332" />
      <path d="M60 14V146M112 14V146M176 14V146M232 14V146M286 14V146" />
      <rect x="78" y="96" width="26" height="16" rx="3" />
      <rect x="184" y="64" width="40" height="16" rx="3" />
      <rect x="184" y="96" width="40" height="16" rx="3" />
      <rect x="240" y="64" width="38" height="16" rx="3" />
      <rect x="240" y="96" width="38" height="16" rx="3" />
      <rect x="294" y="64" width="32" height="48" rx="3" />
      <rect x="120" y="62" width="48" height="18" rx="3" strokeDasharray="3 4" />
      <rect x="68" y="24" width="36" height="24" rx="3" />
      <rect x="240" y="24" width="26" height="24" rx="3" />
    </g>
    {/* The route follows the streets, turning at the corners. */}
    <g className={accent} stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M60 120H104Q112 120 112 112V96Q112 88 120 88H168Q176 88 176 80V64Q176 56 184 56H286"
        className="milestone-flow"
        strokeDasharray="7 7"
      />
      <path d="M140 82l7 6-7 6" strokeWidth="2" />
    </g>
    <Pin x={60} y={122} />
    <Pin x={286} y={58} />
  </>
);

const BikeArt = () => {
  const spokes = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);
  const Wheel = ({ cx, cy }: { cx: number; cy: number }) => (
    <g>
      <circle cx={cx} cy={cy} r="34" />
      <circle cx={cx} cy={cy} r="30" strokeWidth="1" />
      {spokes.map((a) => (
        <line key={a} x1={cx + Math.cos(a) * 4} y1={cy + Math.sin(a) * 4} x2={cx + Math.cos(a) * 30} y2={cy + Math.sin(a) * 30} strokeWidth="0.8" />
      ))}
    </g>
  );
  return (
    <>
      {/* Wheels, then the frame, saddle and handlebar. */}
      <Neutral tone={faint}>
        <Wheel cx={58} cy={98} />
        <Wheel cx={158} cy={98} />
      </Neutral>
      <Neutral>
        <path d="M58 98 104 98 92 62 146 64 104 98M92 62 58 98M146 64 158 98M146 64 150 52M144 52h14" strokeWidth="2.2" />
        <path d="M82 58h22" strokeWidth="3" />
        <circle cx="104" cy="98" r="4" className="fill-background" />
        <path d="M98 106h12" strokeWidth="2.4" />
      </Neutral>
      {/* Hub dynamo, wired to the charger and battery. */}
      <Accent>
        <path d="M22 62c3-14 13-26 28-32m0 0-10 0m10 0 1 10" />
        <rect x="150" y="92" width="16" height="12" rx="2.5" className="fill-background" />
        <path d="M154 96v4m4-4v4m4-4v4" strokeWidth="1.3" />
        <path d="M166 98H214" className="milestone-flow" strokeDasharray="5 5" />
        <rect x="214" y="80" width="42" height="36" rx="6" className="fill-background" />
        <path d="m238 86-8 14h8l-3 12 10-16h-8Z" fill="currentColor" stroke="none" />
        <path d="M256 98H280" className="milestone-flow" strokeDasharray="5 5" />
        <rect x="280" y="76" width="28" height="44" rx="4" className="fill-background" />
        <path d="M288 72h12v4h-12Z" fill="currentColor" stroke="none" />
        <rect x="285" y="98" width="18" height="16" rx="1.5" fill="currentColor" stroke="none" />
      </Accent>
    </>
  );
};

const DsaArt = () => {
  const values = [3, 1, 4, 1, 5];
  return (
    <>
      <g className={faint} stroke="currentColor" strokeWidth="1.8" fill="none">
        <rect x="8" y="64" width="128" height="26" />
        {[1, 2, 3, 4].map((i) => (
          <line key={i} x1={8 + i * 25.6} y1="64" x2={8 + i * 25.6} y2="90" strokeWidth="1.2" />
        ))}
        <path d="M262 34 232 68M262 34l30 34M232 68l-18 34M232 68l18 34M292 68l-18 34M292 68l18 34" strokeWidth="1.6" />
      </g>
      <g className="fill-foreground/70" fontSize="13" textAnchor="middle" fontFamily="inherit">
        {values.map((v, i) => (
          <text key={i} x={8 + 12.8 + i * 25.6} y="82">{v}</text>
        ))}
      </g>
      <g className={accent} stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M150 77h26m0 0-6-5m6 5-6 5" strokeWidth="1.8" />
        {[
          [262, 34],
          [232, 68],
          [292, 68],
          [214, 102],
          [250, 102],
          [274, 102],
          [310, 102],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="9" className="fill-background" />
        ))}
      </g>
    </>
  );
};

const arts: Record<Achievement["art"], () => React.JSX.Element> = {
  route: RouteArt,
  bike: BikeArt,
  dsa: DsaArt,
};

const MilestoneArt = ({ art }: { art: Achievement["art"] }) => {
  const Art = arts[art];
  return (
    <svg viewBox="0 0 340 150" className="h-auto w-full max-w-[340px]" fill="none" aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
};

export default MilestoneArt;
