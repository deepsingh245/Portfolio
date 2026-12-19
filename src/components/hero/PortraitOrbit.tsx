import { useRef } from "react";
import { usePointerParallax } from "@/hooks/usePointerParallax";
import { cn } from "@/lib/utils";

interface PortraitOrbitProps {
  src: string;
  alt: string;
}

/**
 * Every chip answers the pointer in its own way, so the group reads as loose and abstract rather than a rigid
 * parallax. `x` and `y` are how many px the chip moves per unit of pointer offset, split into a horizontal part
 * (`px`) and a vertical part (`py`); negative numbers move against the pointer and the cross terms (`x.py`,
 * `y.px`) make a chip swing sideways when the pointer moves up and down.
 */
type Chip = {
  label: string;
  position: string;
  x: { px: number; py: number };
  y: { px: number; py: number };
  /** Degrees of rotation per unit of pointer offset. */
  rotate: { px: number; py: number };
  /** How long the chip takes to catch up with the pointer. */
  catchUp: string;
  easing: string;
  /** Idle float period and phase, so chips never bob in unison. */
  float: { duration: string; delay: string };
};

const chips: Chip[] = [
  {
    label: "Designer",
    position: "left-0 top-[8%] sm:-left-6",
    x: { px: 26, py: 6 }, y: { px: -10, py: 22 }, rotate: { px: 5, py: -2 },
    catchUp: "620ms", easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    float: { duration: "6.4s", delay: "0s" },
  },
  {
    label: "Developer",
    position: "right-0 top-[2%] sm:-right-4",
    x: { px: -18, py: 10 }, y: { px: 14, py: -24 }, rotate: { px: -7, py: 3 },
    catchUp: "260ms", easing: "cubic-bezier(0.3, 0.7, 0.4, 1)",
    float: { duration: "5.2s", delay: "-1.6s" },
  },
  {
    label: "AI user",
    position: "left-0 top-[52%] sm:-left-10",
    x: { px: 8, py: 30 }, y: { px: -28, py: 6 }, rotate: { px: 2, py: 9 },
    catchUp: "900ms", easing: "cubic-bezier(0.16, 1, 0.3, 1)",
    float: { duration: "7.4s", delay: "-3.1s" },
  },
  {
    label: "Problem solver",
    position: "bottom-[4%] left-[6%] sm:-left-2",
    x: { px: -30, py: -8 }, y: { px: 6, py: 18 }, rotate: { px: -4, py: -5 },
    catchUp: "480ms", easing: "cubic-bezier(0.4, 0, 0.2, 1)",
    float: { duration: "5.8s", delay: "-4.4s" },
  },
  {
    label: "Design × Engineering",
    position: "-bottom-3 right-0",
    x: { px: 14, py: -20 }, y: { px: 22, py: 10 }, rotate: { px: 3, py: -3 },
    catchUp: "760ms", easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    float: { duration: "6.9s", delay: "-2.2s" },
  },
];

const move = (axis: { px: number; py: number }) => `calc((var(--px) * ${axis.px} + var(--py) * ${axis.py}) * 1px)`;

/** Round portrait with keyword chips around it. The photo tilts toward the cursor; the chips each drift their own way. */
export const PortraitOrbit = ({ src, alt }: PortraitOrbitProps) => {
  const ref = useRef<HTMLDivElement>(null);
  usePointerParallax(ref);

  return (
    <div
      ref={ref}
      style={{ "--px": 0, "--py": 0 } as React.CSSProperties}
      className="studio-portrait hero-portrait-enter relative mx-auto w-full max-w-[310px] lg:mr-0"
    >
      <div className="[perspective:900px]">
        <div className="aspect-square overflow-hidden rounded-full border border-border bg-card p-1.5 [transform:rotateY(calc(var(--px)*8deg))_rotateX(calc(var(--py)*-8deg))] [will-change:transform] motion-reduce:transform-none">
          <img
            src={src}
            width={300}
            height={300}
            loading="eager"
            decoding="async"
            {...({ fetchpriority: "high" } as Record<string, string>)}
            alt={alt}
            className="h-full w-full rounded-full object-cover"
          />
        </div>
      </div>

      {chips.map((chip) => (
        <span
          key={chip.label}
          style={{
            transform: `translate(${move(chip.x)}, ${move(chip.y)}) rotate(calc((var(--px) * ${chip.rotate.px} + var(--py) * ${chip.rotate.py}) * 1deg))`,
            transition: `transform ${chip.catchUp} ${chip.easing}`,
          }}
          className={cn("pointer-events-none absolute z-10 will-change-transform motion-reduce:!transform-none", chip.position)}
        >
          <span
            style={{ animationDuration: chip.float.duration, animationDelay: chip.float.delay }}
            className="inline-flex items-center rounded-md border border-border bg-background px-2.5 py-1.5 text-[11px] text-muted-foreground shadow-sm motion-safe:animate-[portrait-chip-float_6s_ease-in-out_infinite]"
          >
            {chip.label}
          </span>
        </span>
      ))}
    </div>
  );
};
