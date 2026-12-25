import * as React from "react";

import { cn } from "@/lib/utils";

export interface HeatMeterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  value: number;
  min?: number;
  max?: number;
  /** Accessible name: what is being measured. */
  label: string;
  /** Names of the stages from low to high, spread evenly below the track. */
  stages?: string[];
  /** CSS colors from low to high. */
  colors?: string[];
}

/**
 * A gauge whose color runs from cool to hot. The gradient belongs to the whole
 * track, so a low value only ever shows the cool end.
 */
const HeatMeter = React.forwardRef<HTMLDivElement, HeatMeterProps>(
  (
    {
      className,
      value,
      min = 0,
      max = 100,
      label,
      stages = [],
      colors = [
        "oklch(0.86 0.17 125)",
        "oklch(0.85 0.16 90)",
        "oklch(0.74 0.18 50)",
        "oklch(0.62 0.23 25)",
      ],
      ...props
    },
    ref
  ) => {
    const share = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
    const index = Math.min(stages.length - 1, Math.floor(share * stages.length));
    const stage = stages[index];
    return (
      <div ref={ref} data-slot="heat-meter" className={cn("w-full", className)} {...props}>
        <div
          role="meter"
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={Math.min(max, Math.max(min, value))}
          aria-valuetext={stage ? `${value}, ${stage}` : undefined}
          className="relative h-3 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="absolute inset-0 rounded-full transition-[clip-path] duration-700 ease-out motion-reduce:transition-none"
            style={{
              background: `linear-gradient(to right, ${colors.join(", ")})`,
              clipPath: `inset(0 ${(1 - share) * 100}% 0 0 round 999px)`,
            }}
          />
        </div>
        {stages.length > 0 ? (
          <div
            aria-hidden="true"
            className="mt-2 flex justify-between gap-3 text-muted-foreground text-xs"
          >
            {stages.map((name, i) => (
              <span key={name} className={cn(i === index && "font-medium text-foreground")}>
                {name}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    );
  }
);
HeatMeter.displayName = "HeatMeter";

export { HeatMeter };
