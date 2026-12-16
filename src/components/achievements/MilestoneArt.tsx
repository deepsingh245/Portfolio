import type { Achievement } from "@/types/profile";

/**
 * Line illustrations for the milestones timeline. Neutral strokes use the foreground colour,
 * highlights use the accent. The route and wiring gently flow unless reduced motion is on.
 */
const accent = "text-blue-600 dark:text-[#8fb0d0]";
const faint = "text-foreground/30";

const Pin = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} className={accent} stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round">
    <path d="M0 0c-9-12-12-19-12-25a12 12 0 1 1 24 0c0 6-3 13-12 25Z" className="fill-background" />
    <circle cx="0" cy="-25" r="4.5" />
  </g>
);

const RouteArt = () => (
  <>
    <g className={faint} stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round">
      <path d="M10 112c40-30 70-6 110-40s60-58 100-44 70 6 130 20" />
      <path d="M40 140c30-18 60-8 96-24s62-28 104-12 60 10 112-6" />
      <path d="M130 150c10-30 34-58 40-92M228 148c6-34 22-58 36-96M300 142c0-30 10-60 22-88" />
      <path d="M210 100c20-8 44-4 66-18" strokeDasharray="4 5" />
    </g>
    <g className={accent} stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M52 122c34-26 62-14 96-24s50-2 78-8c28-6 34-30 62-36s26-8 34-12" className="milestone-flow" strokeDasharray="7 7" />
      <path d="M170 90l24-6-7 17-5-7Z" className="fill-background" />
    </g>
    <Pin x={52} y={134} />
    <Pin x={322} y={42} />
  </>
);

const BikeArt = () => {
  const spokes = Array.from({ length: 14 }, (_, i) => (i * Math.PI * 2) / 14);
  return (
    <>
      <g className={faint} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round">
        <circle cx="96" cy="86" r="54" />
        <circle cx="96" cy="86" r="48" strokeWidth="1" />
        {spokes.map((a) => (
          <line key={a} x1={96 + Math.cos(a) * 7} y1={86 + Math.sin(a) * 7} x2={96 + Math.cos(a) * 48} y2={86 + Math.sin(a) * 48} strokeWidth="0.9" />
        ))}
        <path d="M96 86 156 20M138 40l56-22 52-4M156 20l34-4" strokeWidth="2.2" />
        <path d="M168 28l-20 40" strokeWidth="5" />
      </g>
      <g className={accent} stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 62c4-14 14-26 28-34m0 0-10 1m10-1 1 10" />
        <circle cx="96" cy="86" r="6" className="fill-background" />
        <rect x="106" y="80" width="30" height="14" rx="3" className="fill-background" />
        <path d="M112 84v6m4-6v6m4-6v6m4-6v6" strokeWidth="1.4" />
        <path d="M136 87h20" className="milestone-flow" strokeDasharray="5 5" />
        <path d="M156 87h56" className="milestone-flow" strokeDasharray="5 5" />
        <rect x="212" y="70" width="42" height="34" rx="6" className="fill-background" />
        <path d="m236 76-8 14h8l-3 12 10-16h-8Z" fill="currentColor" stroke="none" />
        <path d="M254 87h26" />
        <rect x="280" y="68" width="28" height="42" rx="4" className="fill-background" />
        <path d="M288 64h12v4h-12Z" fill="currentColor" stroke="none" />
        <rect x="285" y="90" width="18" height="15" rx="1.5" fill="currentColor" stroke="none" />
      </g>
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
