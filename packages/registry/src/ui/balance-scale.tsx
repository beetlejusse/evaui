"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type BalanceScaleSide = {
  /** Name of what is being weighed. */
  label: string;
  /** Its weight. Negative numbers count as zero. */
  value: number;
  /** Set on the pan, such as a few weights or icons. Decoration: it is not read aloud. */
  items?: React.ReactNode;
  /** CSS color of the pan and of the side's dot in the legend. */
  color?: string;
};

export interface BalanceScaleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The left pan. */
  left: BalanceScaleSide;
  /** The right pan. */
  right: BalanceScaleSide;
  /** Steepest angle of the beam, in degrees. */
  max?: number;
  /**
   * How readily the beam tips. At 1 it reaches `max` only when one pan is
   * empty; at 2, when one side is three times the other.
   */
  sensitivity?: number;
  /** Formats the values in the legend and in the description read by screen readers. */
  formatValue?: (value: number) => string;
  /** Widest the scale grows. It always shrinks to fit a narrower space. */
  size?: "sm" | "default" | "lg";
  /** Show both labels and values under the scale. */
  legend?: boolean;
  /** Replaces the generated description of the picture. */
  "aria-label"?: string;
}

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

/** Loose enough to swing past the new angle a few times before it rests. */
const STIFFNESS = 110;
const DAMPING = 9;

const sizeClasses = {
  sm: "max-w-64",
  default: "max-w-88",
  lg: "max-w-120",
} as const;

const defaultColors = { left: "var(--primary)", right: "var(--muted-foreground)" } as const;

function weight(value: number) {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function Pan({ side, at }: { side: BalanceScaleSide; at: "left" | "right" }) {
  return (
    // Hung from the end of the beam and turned back by the beam's angle, so it stays level.
    <div
      data-slot="balance-scale-pan"
      data-side={at}
      className={cn(
        "-translate-x-1/2 absolute top-1/2 w-[24cqw] origin-top rotate-[calc(var(--balance-angle)*-1)]",
        "motion-reduce:transition-[rotate] motion-reduce:duration-200 motion-reduce:ease-out",
        at === "left" ? "left-0" : "left-full"
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 20"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        className="block h-[20cqw] w-full text-foreground/45"
      >
        <path d="M12 0 1 20M12 0l11 20" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      {side.items ? (
        <div className="absolute inset-x-[2cqw] bottom-[3cqw] flex flex-wrap-reverse items-end justify-center gap-[0.8cqw]">
          {side.items}
        </div>
      ) : null}
      <div
        className="h-[3cqw] rounded-t-[0.5cqw] rounded-b-[3cqw] bg-(--balance-pan) shadow-[inset_0_-0.6cqw_0_0_rgb(0_0_0/0.14)]"
        style={{ "--balance-pan": side.color ?? defaultColors[at] } as React.CSSProperties}
      />
    </div>
  );
}

/**
 * Two pans on a beam that tips toward the heavier side, for weighing one
 * option against another.
 *
 * The angle follows the share of the difference in the total, so 2 against 1
 * leans as far as 200 against 100. When a value changes the beam swings to
 * its new angle and rocks a few times before it rests, the pans hanging level
 * throughout; a change that arrives mid-swing carries on from where the beam
 * is. Under reduced motion it eases straight there.
 *
 * The picture is a single image for assistive technology, described like
 * "Tabs 12, Spaces 9. Tabs outweighs Spaces by 3." (pass `aria-label` to
 * replace or translate it), and the legend under it repeats both values as
 * text. `left` and `right` are the sides as drawn, in every writing direction.
 */
const BalanceScale = React.forwardRef<HTMLDivElement, BalanceScaleProps>(
  (
    {
      className,
      left,
      right,
      max = 14,
      sensitivity = 2,
      formatValue = String,
      size = "default",
      legend = true,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const stageRef = React.useRef<HTMLDivElement>(null);
    const reduced = usePrefersReducedMotion();

    const leftWeight = weight(left.value);
    const rightWeight = weight(right.value);
    const total = leftWeight + rightWeight;
    const lean = total > 0 ? (rightWeight - leftWeight) / total : 0;
    const limit = Number.isFinite(max) ? Math.max(0, max) : 14;
    const target =
      limit * Math.min(1, Math.max(-1, lean * (Number.isFinite(sensitivity) ? sensitivity : 2)));

    // React writes the angle once, for the first paint. After that the spring
    // owns it, so a later render never yanks the beam out of a swing.
    const first = React.useRef(target);
    const spring = React.useRef({ value: target, velocity: 0 });

    React.useEffect(() => {
      const stage = stageRef.current;
      if (!stage) return;
      const state = spring.current;
      const write = () =>
        stage.style.setProperty("--balance-angle", `${state.value.toFixed(3)}deg`);

      if (reduced) {
        state.value = target;
        state.velocity = 0;
        write();
        return;
      }

      let frame = 0;
      let last = 0;
      const tick = (now: number) => {
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
        last = now;
        // Short fixed steps: stable, and the same swing at 60 and 144 Hz.
        for (let rest = dt; rest > 0; rest -= 0.004) {
          const slice = Math.min(rest, 0.004);
          state.velocity += ((target - state.value) * STIFFNESS - state.velocity * DAMPING) * slice;
          state.value += state.velocity * slice;
        }
        if (Math.abs(target - state.value) < 0.01 && Math.abs(state.velocity) < 0.05) {
          state.value = target;
          state.velocity = 0;
          write();
          return;
        }
        write();
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }, [target, reduced]);

    const difference = Math.abs(leftWeight - rightWeight);
    const heavier = leftWeight === rightWeight ? null : leftWeight > rightWeight ? "left" : "right";
    const outcome =
      heavier === null
        ? `${left.label} and ${right.label} balance.`
        : heavier === "left"
          ? `${left.label} outweighs ${right.label} by ${formatValue(difference)}.`
          : `${right.label} outweighs ${left.label} by ${formatValue(difference)}.`;
    const description = `${left.label} ${formatValue(leftWeight)}, ${right.label} ${formatValue(rightWeight)}. ${outcome}`;

    return (
      <div
        ref={ref}
        data-slot="balance-scale"
        data-heavier={heavier ?? "none"}
        className={cn("@container w-full", sizeClasses[size], className)}
        {...props}
      >
        <div
          ref={stageRef}
          role="img"
          aria-label={ariaLabel ?? description}
          data-slot="balance-scale-stage"
          className="relative aspect-[3/2] w-full"
          style={{ "--balance-angle": `${first.current.toFixed(3)}deg` } as React.CSSProperties}
        >
          {/* The mark the needle points at when the pans balance. */}
          <span className="-translate-x-1/2 absolute top-[3.2cqw] left-1/2 size-[1.4cqw] rounded-full bg-foreground/30" />
          {/* Stand. */}
          <span className="-translate-x-1/2 absolute top-[15cqw] bottom-[3.4cqw] left-1/2 w-[1.3cqw] rounded-full bg-foreground" />
          <span className="-translate-x-1/2 absolute bottom-[2.2cqw] left-1/2 h-[1.8cqw] w-[30cqw] rounded-full bg-foreground" />

          <div
            data-slot="balance-scale-beam"
            className="-translate-x-1/2 -translate-y-1/2 absolute top-[15cqw] left-1/2 h-[1.3cqw] w-[66cqw] rotate-(--balance-angle) rounded-full bg-foreground motion-reduce:transition-[rotate] motion-reduce:duration-200 motion-reduce:ease-out"
          >
            <span className="-translate-x-1/2 absolute bottom-1/2 left-1/2 h-[9cqw] w-[0.7cqw] rounded-full bg-foreground" />
            <Pan side={left} at="left" />
            <Pan side={right} at="right" />
          </div>

          {/* Pivot. */}
          <span className="-translate-x-1/2 -translate-y-1/2 absolute top-[15cqw] left-1/2 size-[4cqw] rounded-full border-[1cqw] border-foreground bg-background" />
        </div>

        {legend ? (
          <dl
            data-slot="balance-scale-legend"
            className="mt-3 flex justify-between gap-4 text-sm rtl:flex-row-reverse"
          >
            {(["left", "right"] as const).map((at) => {
              const side = at === "left" ? left : right;
              return (
                <div
                  key={at}
                  data-side={at}
                  className={cn(
                    "flex min-w-0 flex-col gap-0.5",
                    at === "right" && "items-end text-end"
                  )}
                >
                  <dt
                    className={cn(
                      "flex min-w-0 items-center gap-1.5 text-muted-foreground",
                      at === "right" && "flex-row-reverse"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full bg-(--balance-pan)"
                      style={
                        { "--balance-pan": side.color ?? defaultColors[at] } as React.CSSProperties
                      }
                    />
                    <span className="truncate">{side.label}</span>
                  </dt>
                  <dd
                    className={cn(
                      "text-base tabular-nums",
                      heavier === at ? "font-semibold text-foreground" : "text-foreground/80"
                    )}
                  >
                    {formatValue(weight(side.value))}
                  </dd>
                </div>
              );
            })}
          </dl>
        ) : null}
      </div>
    );
  }
);
BalanceScale.displayName = "BalanceScale";

export { BalanceScale };
