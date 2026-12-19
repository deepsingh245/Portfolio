import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const HOT = "#f0828a";
const COOL = "#5cc8f5";

const Metric = ({ label, value, color, path, className }: { label: string; value: string; color: string; path: string; className?: string }) => (
  <span className={cn("flex shrink-0 items-center gap-1", className)}>
    <span className="font-semibold text-white/90">{label}</span>
    <span className="font-bold" style={{ color }}>{value}</span>
    <svg viewBox="0 0 30 12" className="h-3 w-7" fill="none" aria-hidden="true">
      <path d={path} stroke={color} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  </span>
);

/** MonWin's live bar as it sits in the taskbar: CPU, RAM, GPU and disk with a tiny history line each. */
const TaskbarBar = () => (
  <span className="ml-auto flex min-w-0 items-center gap-3 overflow-hidden rounded-md border border-white/10 bg-black/40 px-2.5 py-[3px] text-[9px] leading-none">
    <Metric label="CPU" value="96%" color={HOT} path="M0 8 2 6 4 9 6 3 8 8 10 4 12 9 14 2 16 7 18 3 20 8 22 5 24 9 26 3 28 6 30 4" />
    <Metric label="RAM" value="61%" color={COOL} path="M0 6H30" />
    <Metric label="GPU" value="5%" color={COOL} path="M0 10H8L9 8 11 10H18L19 7 21 10H30" />
    <Metric label="DISK" value="1%" color={COOL} path="M0 10H30" className="hidden sm:flex" />
  </span>
);

/** A monitor showing a Windows desktop: thin bezel, taskbar along the bottom, small stand. */
export const DesktopMockup = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("w-full", className)}>
    <div className="rounded-[14px] border border-foreground/15 bg-[#0c0c0f] p-[5px] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] dark:border-white/10">
      <div className="relative aspect-[1.69] overflow-hidden rounded-[9px] bg-[#0b1226]">
        <div className="absolute inset-0 bottom-7">{children}</div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 flex h-7 items-center gap-2 border-t border-white/10 bg-[#101216]/90 px-2.5 text-[10px] text-white/70 backdrop-blur-md"
        >
          <span className="size-3.5 shrink-0 rounded-[3px] bg-[radial-gradient(circle_at_30%_30%,#5cc8f5,#2b6cb0)] opacity-90" />
          <span className="hidden items-center gap-1.5 sm:flex">
            <span className="size-3.5 rounded-[3px] bg-white/15" />
            <span className="size-3.5 rounded-[3px] bg-white/15" />
            <span className="size-3.5 rounded-[3px] bg-white/30" />
          </span>
          <TaskbarBar />
          <span className="shrink-0 tabular-nums">9:41</span>
        </div>
      </div>
    </div>
    <div aria-hidden="true" className="mx-auto h-3 w-[22%] bg-gradient-to-b from-foreground/20 to-foreground/5 [clip-path:polygon(8%_0,92%_0,100%_100%,0_100%)]" />
    <div aria-hidden="true" className="mx-auto h-[3px] w-[34%] rounded-full bg-foreground/15" />
  </div>
);
