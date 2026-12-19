import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const HISTORY = 36;
const CANVAS = { width: 520, height: 316 };
const ACCENT = "#5cc8f5";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const seed = (base: number, spread: number, length = HISTORY) =>
  Array.from({ length }, (_, index) => clamp(base + Math.sin(index * 0.9) * spread + Math.cos(index * 2.1) * spread * 0.5, 0, 100));

const sparkline = (values: number[], width: number, height: number) => {
  const step = width / (values.length - 1);
  const points = values.map((value, index) => [index * step, height - (clamp(value, 0, 100) / 100) * (height - 2) - 1] as const);
  const line = points.map(([x, y], index) => (index ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1)).join(" ");
  return { line, area: line + " L" + width + " " + height + " L0 " + height + " Z" };
};

const Spark = ({ values, id }: { values: number[]; id: string }) => {
  const { line, area } = sparkline(values, 120, 34);
  return (
    <svg viewBox="0 0 120 34" preserveAspectRatio="none" className="h-8 w-full" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={ACCENT} stopOpacity="0.38" />
          <stop offset="1" stopColor={ACCENT} stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <path d={area} fill={"url(#" + id + ")"} />
      <path d={line} fill="none" stroke={ACCENT} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
};

interface MeterProps {
  label: string;
  value: number;
  detail: string;
  history: number[];
  id: string;
}

const Meter = ({ label, value, detail, history, id }: MeterProps) => (
  <div className="grid flex-1 grid-cols-[84px_minmax(0,1fr)] items-center gap-3 border-t border-white/[0.07] first:border-t-0">
    <div className="min-w-0">
      <p className="text-[10px] font-medium uppercase leading-3 tracking-wider text-white/55">{label}</p>
      <p className="text-[23px] font-bold leading-[1.1] tracking-tight text-white tabular-nums">{value}%</p>
      <p className="truncate text-[9.5px] leading-3 text-white/45">{detail}</p>
    </div>
    <Spark values={history} id={id} />
  </div>
);

const CheckRow = ({ label, checked = true }: { label: string; checked?: boolean }) => (
  <div className="flex items-center gap-1.5 text-[10px] text-white/90">
    <span
      className={
        "flex size-3 items-center justify-center rounded-[3px] border " +
        (checked ? "border-transparent bg-[#5cc8f5] text-[#0b1a24]" : "border-white/45")
      }
    >
      {checked && (
        <svg viewBox="0 0 10 10" className="size-2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 5.2 4.1 7.3 8 2.8" />
        </svg>
      )}
    </span>
    {label}
  </div>
);

const SelectRow = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="mb-0.5 text-[9.5px] text-white/60">{label}</p>
    <div className="flex h-[18px] items-center justify-between rounded-[3px] border border-white/15 bg-white/10 px-1.5 text-[10px] text-white/90">
      {value}
      <svg viewBox="0 0 10 6" className="h-1.5 w-2 text-white/60" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="m1 1 4 4 4-4" />
      </svg>
    </div>
  </div>
);

const SectionLabel = ({ children }: { children: string }) => (
  <p className="mb-1 mt-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/65 first:mt-0">{children}</p>
);

/** Decorative recreation of the MonWin overlay and settings window, with live-moving sample readings. */
export const MonWinPreview = () => {
  const reducedMotion = useReducedMotion() === true;
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);
  const [visible, setVisible] = useState(false);
  const [cpu, setCpu] = useState(() => seed(52, 12));
  const [ram, setRam] = useState(() => seed(64, 1.5));
  const [gpu, setGpu] = useState(() => seed(3, 2));
  const [disk, setDisk] = useState(() => seed(2, 2));

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof window.IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "200px 0px", threshold: 0.05 }
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!visible) return;
    const frame = frameRef.current;
    if (!frame) return;
    const fit = () => {
      const { width, height } = frame.getBoundingClientRect();
      if (width && height) setScale(Math.min(width / CANVAS.width, height / CANVAS.height, 1.3));
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (reducedMotion || !visible) return;
    const push = (values: number[], next: number) => [...values.slice(1), clamp(next, 0, 100)];
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setCpu((values) => push(values, values[values.length - 1] + (Math.random() - 0.5) * 22));
      setRam((values) => push(values, values[values.length - 1] + (Math.random() - 0.5) * 1.6));
      setGpu((values) => push(values, 1 + Math.random() * 5));
      setDisk((values) => push(values, Math.random() < 0.25 ? 4 + Math.random() * 14 : Math.random() * 3));
    }, 1100);
    return () => window.clearInterval(timer);
  }, [reducedMotion, visible]);

  const cpuNow = Math.round(cpu[cpu.length - 1]);
  const ramNow = Math.round(ram[ram.length - 1]);
  const gpuNow = Math.round(gpu[gpu.length - 1]);
  const diskNow = Math.round(disk[disk.length - 1]);

  return (
    <div
      role="img"
      aria-label="MonWin system monitor overlay with CPU, RAM, GPU and disk graphs beside its settings window"
      className="absolute inset-0 overflow-hidden bg-[#0b1226] font-sans"
      style={{
        backgroundImage:
          "radial-gradient(60% 55% at 82% 78%, rgba(236,98,156,.32), transparent 70%)," +
          "radial-gradient(55% 50% at 14% 18%, rgba(76,128,255,.38), transparent 72%)," +
          "radial-gradient(40% 35% at 60% 8%, rgba(110,200,255,.22), transparent 70%)," +
          "linear-gradient(160deg,#0a1230 0%,#16255a 46%,#2a2160 74%,#0d1330 100%)",
      }}
    >
      {/* faint stars */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 12% 22%, #fff, transparent)," +
            "radial-gradient(1px 1px at 38% 12%, #fff, transparent)," +
            "radial-gradient(1.5px 1.5px at 71% 26%, #fff, transparent)," +
            "radial-gradient(1px 1px at 90% 12%, #fff, transparent)," +
            "radial-gradient(1px 1px at 55% 44%, #fff, transparent)," +
            "radial-gradient(1px 1px at 25% 60%, #fff, transparent)",
        }}
      />
      <div ref={frameRef} className="absolute inset-x-3 bottom-10 top-3 sm:inset-x-4">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 origin-center"
          style={{
            width: CANVAS.width,
            height: CANVAS.height,
            transform: "translate(-50%, -50%) scale(" + scale + ")",
          }}
        >
          {/* System Monitor panel */}
          <div className="absolute left-0 top-0 flex h-[316px] w-[236px] flex-col rounded-[14px] border border-white/10 bg-[#1f1f23]/90 p-3.5 shadow-[0_18px_40px_rgba(0,0,0,.45)] backdrop-blur-md">
            <p className="mb-1.5 text-[13px] font-semibold text-white">System Monitor</p>
            <Meter id="mw-cpu" label="CPU" value={cpuNow} detail={(0.7 + cpuNow / 100 * 1.4).toFixed(2) + " GHz"} history={cpu} />
            <Meter id="mw-ram" label="RAM" value={ramNow} detail={((ramNow / 100) * 23.7).toFixed(1) + " / 23.7 GB"} history={ram} />
            <Meter id="mw-gpu" label="GPU" value={gpuNow} detail="Integrated graphics" history={gpu} />
            <Meter id="mw-disk" label="Disk" value={diskNow} detail={"R 0 B/s · W " + (diskNow * 38 + 120) + " KB/s"} history={disk} />
          </div>

          {/* Settings window */}
          <div className="absolute right-0 top-0 w-[262px] rounded-[12px] border border-white/10 bg-[#262628]/95 p-3 shadow-[0_22px_50px_rgba(0,0,0,.55)] backdrop-blur-md">
            <p className="mb-1.5 text-[13px] font-semibold text-white">Settings</p>
            <div className="mb-2 flex gap-3 border-b border-white/10 text-[10px] text-white/60">
              {["General", "Display", "Metrics", "Alerts"].map((tab, index) => (
                <span
                  key={tab}
                  className={"pb-1 " + (index === 0 ? "-mb-px border-b-2 border-[#5cc8f5] text-white" : "")}
                >
                  {tab}
                </span>
              ))}
            </div>
            <SectionLabel>Startup</SectionLabel>
            <div className="space-y-1">
              <CheckRow label="Start with Windows" />
              <CheckRow label="Start minimized" />
            </div>
            <SectionLabel>Monitoring</SectionLabel>
            <div className="space-y-1.5">
              <SelectRow label="Update interval (ms)" value="500" />
              <SelectRow label="History length (s)" value="60" />
            </div>
            <SectionLabel>Interaction</SectionLabel>
            <div className="space-y-1">
              <CheckRow label="Show tooltip on hover" />
              <CheckRow label="Click-through" checked={false} />
              <CheckRow label="Show live CPU % in the tray icon" />
            </div>
            <div className="mt-2.5 flex items-center justify-end gap-3">
              <span className="text-[10px] text-white/80">Cancel</span>
              <span className="rounded-[4px] bg-[#5cc8f5] px-3 py-1 text-[10px] font-semibold text-[#08202c]">Save</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
