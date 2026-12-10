import { useState } from "react";
import { Minus, Plus } from "lucide-react";

type Metric = "CPU" | "RAM" | "GPU";

const sampleReadings: Record<Metric, number[]> = {
  CPU: [35, 42, 33, 57, 49, 61, 45, 54, 41, 58, 47, 52],
  RAM: [47, 49, 48, 50, 51, 51, 53, 52, 54, 54, 55, 54],
  GPU: [19, 25, 22, 34, 30, 43, 38, 36, 48, 42, 45, 40],
};

export const MonWinPreview = () => {
  const [metric, setMetric] = useState<Metric>("CPU");
  const points = sampleReadings[metric]
    .map((value, index) => [index * 30, 85 - value].join(","))
    .join(" ");

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#0d1015] p-5 text-white sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-white/70">MonWin / interface preview</span>
        <span className="font-mono text-xs text-white/70">Sample readings</span>
      </div>
      <div className="my-3">
        <div className="mb-3 flex gap-2" role="group" aria-label="Preview metric">
          {(["CPU", "RAM", "GPU"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={metric === item}
              onClick={() => setMetric(item)}
              className={"min-h-11 rounded-md border px-3 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white " +
                (metric === item ? "border-white/60 bg-white/15 text-white" : "border-white/15 text-white/55 hover:text-white")}
            >
              {item}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 330 90" role="img" aria-label={"Sample " + metric + " activity graph"} className="h-20 w-full" preserveAspectRatio="none">
          <path d="M0 68 H330" stroke="rgba(255,255,255,.16)" strokeWidth="1" />
          <path d="M0 38 H330" stroke="rgba(255,255,255,.1)" strokeWidth="1" />
          <polyline points={points} fill="none" stroke="#80d4e8" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <span className="font-mono text-xs uppercase tracking-[0.13em] text-white/70">Windows taskbar monitoring</span>
    </div>
  );
};

export const GridPlaygroundPreview = () => {
  const [columns, setColumns] = useState(3);

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#e9edf1] p-4 text-[#17202a] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.14em]">CSS Grid / interactive preview</span>
        <div className="flex items-center gap-2 rounded-md border border-[#abb6c3] bg-white/80 px-1">
          <button
            type="button"
            aria-label="Remove a column"
            disabled={columns === 2}
            onClick={() => setColumns((value) => Math.max(2, value - 1))}
            className="flex size-11 items-center justify-center disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Minus className="size-4" />
          </button>
          <span aria-live="polite" className="min-w-12 text-center font-mono text-xs">{columns} cols</span>
          <button
            type="button"
            aria-label="Add a column"
            disabled={columns === 4}
            onClick={() => setColumns((value) => Math.min(4, value + 1))}
            className="flex size-11 items-center justify-center disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
      <div className="my-1.5 grid gap-1.5" style={{ gridTemplateColumns: "repeat(" + columns + ", minmax(0, 1fr))" }}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex min-h-5 items-center justify-center rounded-sm border border-[#a5b2c0] bg-white/75 font-mono text-xs text-[#526171]">
            {index + 1}
          </div>
        ))}
      </div>
      <span className="font-mono text-xs text-[#526171]">grid-template-columns: repeat({columns}, 1fr)</span>
    </div>
  );
};
