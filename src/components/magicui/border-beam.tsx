import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface BorderBeamProps {
  /** Length of the travelling highlight, in px. */
  size?: number;
  /** Seconds per lap. Give siblings the same duration and delay to keep them in sync. */
  duration?: number;
  delay?: number;
  borderWidth?: number;
  className?: string;
}

/**
 * A soft highlight that travels around its parent's border. The parent needs `relative` and a border radius;
 * the beam inherits both. The colour derives from the foreground token so it stays quiet in either theme.
 */
export const BorderBeam = ({ size = 140, duration = 10, delay = 0, borderWidth = 1, className }: BorderBeamProps) => (
  <div
    aria-hidden="true"
    className={cn("border-beam", className)}
    style={
      {
        "--beam-size": `${size}px`,
        "--beam-duration": `${duration}s`,
        "--beam-delay": `${-delay}s`,
        "--beam-border": `${borderWidth}px`,
      } as CSSProperties
    }
  />
);
