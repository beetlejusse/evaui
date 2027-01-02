"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type BalanceScaleSide = {
  /** Name of what is being weighed. */
  label: string;
  /** Its weight. Negative numbers count as zero. */
  value: number;
  /** Set on the pan, such as a few `BalanceWeight`s or icons. Decoration: it is not read aloud. */
  items?: React.ReactNode;
  /** Enamels the pan in this CSS color and puts a dot of it in the legend. Bare metal without one. */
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
  /** CSS color of the metal. Every highlight and shadow on it is derived from this. */
  metal?: string;
  /** Show both labels and values under the scale. */
  legend?: boolean;
  /** Replaces the generated description of the picture. */
  "aria-label"?: string;
}

export interface BalanceWeightProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  /** Its mass. One that is eight times as heavy is twice as wide, as in life. */
  value?: number;
  /** A weight with a knob to lift it by, or a flat disc that stacks. */
  shape?: "weight" | "disc";
  /** CSS color of the metal. Taken from the scale unless given. */
  metal?: string;
  /** Stamped into the front of a weight, such as its value. */
  children?: string | number;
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

/** A heavy beam on a sharp edge: slow to turn, and slow to stop. */
const STIFFNESS = 24;
const DAMPING = 1.9;
/** While a hand holds a pan the beam goes where the hand does. */
const HELD_STIFFNESS = 260;
const HELD_DAMPING = 26;
/** The pans hang free, so each swings on its own chains. */
const SWAY_STIFFNESS = 46;
const SWAY_DAMPING = 1.7;
/** Seconds a new weight falls before the beam feels it. */
const FALL = 0.24;
/** How hard it lands, in degrees a second. */
const THUD = 16;

const sizeClasses = {
  sm: "max-w-64",
  default: "max-w-88",
  lg: "max-w-120",
} as const;

/** The drawing is 300 units wide, so a unit is a third of a cqw. */
const WIDTH = 300;
const HEIGHT = 214;
const PIVOT = 44;
/** From the pivot to the hook at either end of the beam. */
const ARM = 99;

const BRASS = "oklch(0.79 0.125 82)";

function weight(value: number) {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/** Below 0 toward shadow, above 0 toward light, in percent. */
type Shade = readonly [offset: number, value: number];

const shaded = (value: number, name: string) =>
  value === 0
    ? `var(${name})`
    : `color-mix(in oklab, var(${name}), ${value > 0 ? "oklch(1 0.012 95)" : "oklch(0.13 0.025 45)"} ${Math.abs(value)}%)`;

function Stops({ shades, of = "--balance-metal" }: { shades: readonly Shade[]; of?: string }) {
  return shades.map(([offset, value]) => (
    <stop key={offset} offset={offset} style={{ stopColor: shaded(value, of) }} />
  ));
}

/** Polished and round, lit from the left: a hot line, a dark turn, light off the room behind. */
const turned: readonly Shade[] = [
  [0, -62],
  [0.08, -34],
  [0.2, 22],
  [0.29, 88],
  [0.35, 62],
  [0.46, 4],
  [0.6, -26],
  [0.74, -68],
  [0.86, -44],
  [0.95, 14],
  [1, -48],
];

/** The same metal seen edge on and lit from above. */
const flat: readonly Shade[] = [
  [0, 86],
  [0.16, 46],
  [0.36, 8],
  [0.48, -30],
  [0.54, -52],
  [0.62, -18],
  [0.78, 24],
  [0.9, -20],
  [1, -58],
];

/** Shade at the top and bottom of anything that bulges. */
function Bulge({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="white" stopOpacity="0.3" />
      <stop offset="0.3" stopColor="white" stopOpacity="0" />
      <stop offset="0.6" stopColor="black" stopOpacity="0" />
      <stop offset="1" stopColor="black" stopOpacity="0.5" />
    </linearGradient>
  );
}

/** A turned shape: half its outline as [y, radius], mirrored around the column. */
function lathe(profile: readonly (readonly [y: number, radius: number])[]) {
  const middle = WIDTH / 2;
  const side = (sign: 1 | -1, points: typeof profile) =>
    points
      .map(([y, radius], index) => {
        const x = middle + sign * radius;
        const previous = points[index - 1];
        if (!previous) return `${x} ${y}`;
        const half = (previous[0] + y) / 2;
        return `C${middle + sign * previous[1]} ${half} ${x} ${half} ${x} ${y}`;
      })
      .join("");
  return `M${side(-1, profile)}L${side(1, [...profile].reverse())}Z`;
}

const column = [
  // Finial, neck, collar, shaft, knop, vase, and foot, from the top down.
  lathe([
    [14, 0.4],
    [16.5, 2.6],
    [20, 3.4],
    [23.5, 1.5],
    [26, 1.7],
    [30, 5],
    [33, 4.4],
    [36, 3.4],
  ]),
  lathe([
    [48, 3.5],
    [90, 3.7],
    [126, 4.5],
  ]),
  lathe([
    [52, 4],
    [53.6, 6],
    [55.6, 6],
    [57, 3.8],
  ]),
  lathe([
    [124, 4.6],
    [126.4, 7.2],
    [129.4, 7.2],
    [132, 4.4],
  ]),
  lathe([
    [131, 4.2],
    [143, 7.4],
    [153, 8.4],
    [165, 3.6],
  ]),
  lathe([
    [163, 3.8],
    [165, 7],
    [168, 7],
    [170, 4.4],
  ]),
  lathe([
    [169, 4.4],
    [177, 6],
    [184, 12],
    [189, 19],
    [191, 19],
  ]),
];

/** The side of a round slab seen from a little above. */
const slab = (y: number, radius: number, height: number, depth = radius * 0.17) =>
  `M${150 - radius} ${y}A${radius} ${depth} 0 0 0 ${150 + radius} ${y}v${height}A${radius} ${depth} 0 0 1 ${150 - radius} ${y + height}Z`;

const BEAM =
  "M-101-1.8C-72-2.6-54-5.4-31-6.8C-19-7.6-13-11-0-11C13-11 19-7.6 31-6.8C54-5.4 72-2.6 101-1.8L101 1.8C74 2.2 55 4.4 33 5.6C21 6.2 13 9 0 9C-13 9-21 6.2-33 5.6C-55 4.4-74 2.2-101 1.8Z";
const WINDOWS =
  "M-70-.5C-57-2.9-43-3.9-22-4.4C-17.5-2-17.5 1.6-22 3.4C-43 2.9-57 1.9-70 .5ZM70-.5C57-2.9 43-3.9 22-4.4C17.5-2 17.5 1.6 22 3.4C43 2.9 57 1.9 70 .5Z";

/** Everything that stands still. */
function Stand({ id, max }: { id: string; max: number }) {
  // The index plate behind the tip of the needle, as wide as the beam can swing.
  const reach = Math.min(26, Math.max(9, max + 4));
  const at = (degrees: number, radius: number) => {
    const angle = (degrees * Math.PI) / 180;
    return `${(150 + Math.sin(angle) * radius).toFixed(2)} ${(PIVOT + Math.cos(angle) * radius).toFixed(2)}`;
  };
  const ticks: number[] = [];
  for (let tick = -Math.floor((reach - 2) / 2) * 2; tick <= reach - 2; tick += 2) ticks.push(tick);
  const plate = `M${at(-reach, 72)}A72 72 0 0 0 ${at(reach, 72)}L${at(reach, 56)}A56 56 0 0 1 ${at(-reach, 56)}Z`;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="absolute inset-0 size-full overflow-visible"
    >
      <defs>
        <linearGradient id={`${id}-turned`}>
          <Stops shades={turned} />
        </linearGradient>
        <Bulge id={`${id}-bulge`} />
        <linearGradient id={`${id}-wood`}>
          <Stops
            of="--balance-wood"
            shades={[
              [0, -70],
              [0.12, -30],
              [0.28, 26],
              [0.36, 12],
              [0.6, -22],
              [0.85, -66],
              [1, -46],
            ]}
          />
        </linearGradient>
        <radialGradient id={`${id}-top`} cx="0.34" cy="0.3" r="0.8">
          <Stops
            of="--balance-wood"
            shades={[
              [0, 34],
              [0.4, 6],
              [1, -44],
            ]}
          />
        </radialGradient>
        <radialGradient id={`${id}-ground`}>
          <stop offset="0" stopColor="black" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="black" stopOpacity="0.28" />
          <stop offset="1" stopColor="black" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-ivory`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.97 0.02 90)" />
          <stop offset="0.6" stopColor="oklch(0.91 0.035 88)" />
          <stop offset="1" stopColor="oklch(0.8 0.05 82)" />
        </linearGradient>
      </defs>

      <ellipse cx="156" cy="207" rx="86" ry="8.5" fill={`url(#${id}-ground)`} />

      {/* The base: two steps of polished wood. */}
      <path d={slab(200, 56, 4.4)} fill={`url(#${id}-wood)`} />
      <ellipse cx="150" cy="200" rx="56" ry="9.5" fill={`url(#${id}-top)`} />
      <path
        d="M94 200A56 9.5 0 0 0 206 200"
        fill="none"
        stroke="white"
        strokeOpacity="0.28"
        strokeWidth="0.6"
      />
      <ellipse cx="152" cy="200.5" rx="49" ry="8" fill="black" fillOpacity="0.34" />
      <path d={slab(192.5, 46, 6.4)} fill={`url(#${id}-wood)`} />
      <ellipse cx="150" cy="192.5" rx="46" ry="7.8" fill={`url(#${id}-top)`} />
      <path
        d="M104 192.5A46 7.8 0 0 0 196 192.5"
        fill="none"
        stroke="white"
        strokeOpacity="0.4"
        strokeWidth="0.7"
      />
      {/* Lacquer picks up the column standing on it. */}
      <ellipse cx="152" cy="193.6" rx="25" ry="4.4" fill="black" fillOpacity="0.4" />
      <path
        d="M116 190.5C124 187.6 134 186.6 143 186.4"
        fill="none"
        stroke="white"
        strokeOpacity="0.35"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path d={slab(190.6, 19, 1.6, 3)} fill={`url(#${id}-turned)`} />

      {column.map((d) => (
        <React.Fragment key={d}>
          <path d={d} fill={`url(#${id}-turned)`} />
          <path d={d} fill={`url(#${id}-bulge)`} />
        </React.Fragment>
      ))}

      {/* The index plate. */}
      <path d={plate} transform="translate(1 1.6)" fill="black" fillOpacity="0.3" />
      <path
        d={plate}
        fill={`url(#${id}-ivory)`}
        stroke={`url(#${id}-turned)`}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {ticks.map((tick) => (
        <path
          key={tick}
          d={`M${at(tick, 70)}L${at(tick, tick === 0 ? 61 : tick % 4 === 0 ? 65 : 67.4)}`}
          stroke="oklch(0.28 0.03 50)"
          strokeWidth={tick === 0 ? 0.9 : 0.5}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/** The beam and its needle, drawn around the pivot. */
function Beam({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`-150 -${PIVOT} ${WIDTH} ${HEIGHT}`}
      className="absolute inset-0 size-full overflow-visible"
    >
      <defs>
        <linearGradient
          id={`${id}-flat`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-11"
          x2="0"
          y2="9"
        >
          <Stops shades={flat} />
        </linearGradient>
        <radialGradient id={`${id}-ball`} cx="0.36" cy="0.28" r="0.8">
          <Stops
            shades={[
              [0, 94],
              [0.2, 58],
              [0.5, -4],
              [0.8, -56],
              [0.94, -30],
              [1, -50],
            ]}
          />
        </radialGradient>
        <linearGradient id={`${id}-steel`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="oklch(0.62 0.01 250)" />
          <stop offset="0.4" stopColor="oklch(0.9 0.006 250)" />
          <stop offset="0.52" stopColor="oklch(0.36 0.014 255)" />
          <stop offset="1" stopColor="oklch(0.24 0.014 255)" />
        </linearGradient>
      </defs>

      {/* The needle, hanging down in front of the plate, and its shadow. */}
      <path
        d="M-1.7 6L1.7 6L.4 66L-.4 66Z"
        transform="translate(1.6 1.4)"
        fill="black"
        fillOpacity="0.28"
      />
      <path
        d="M-1.9 6L1.9 6L.45 60L1.7 60.4L0 67.5L-1.7 60.4L-.45 60Z"
        fill={`url(#${id}-steel)`}
      />

      {/* Its thickness, below, then its face. */}
      <path
        d={`${BEAM}${WINDOWS}`}
        fillRule="evenodd"
        transform="translate(0.5 1.5)"
        style={{ fill: shaded(-78, "--balance-metal") }}
      />
      <path d={`${BEAM}${WINDOWS}`} fillRule="evenodd" fill={`url(#${id}-flat)`} />
      <path
        d="M-100-1.8C-72-2.6-54-5.4-31-6.8C-19-7.6-13-11 0-11C13-11 19-7.6 31-6.8C54-5.4 72-2.6 100-1.8"
        fill="none"
        stroke="white"
        strokeOpacity="0.75"
        strokeWidth="0.5"
      />
      <path
        d={WINDOWS}
        fill="none"
        strokeWidth="0.45"
        style={{ stroke: shaded(-66, "--balance-metal") }}
      />

      {/* The boss over the knife edge. */}
      <circle cx="0.7" cy="1.1" r="8.6" fill="black" fillOpacity="0.4" />
      <circle r="8.2" fill={`url(#${id}-ball)`} />
      <circle
        r="6"
        fill="none"
        strokeWidth="0.6"
        style={{ stroke: shaded(-62, "--balance-metal") }}
      />
      <circle r="5.4" fill="none" stroke="white" strokeOpacity="0.4" strokeWidth="0.4" />
      <circle r="3.1" fill={`url(#${id}-steel)`} />
      <path d="M-2.2-.7L2.2 .7" stroke="black" strokeOpacity="0.75" strokeWidth="0.8" />

      {[-1, 1].map((side) => (
        <circle key={side} cx={side * (ARM + 2)} r="3.5" fill={`url(#${id}-ball)`} />
      ))}
    </svg>
  );
}

/** Links by turns face on and edge on. */
function Chain({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} strokeWidth="0.9" style={{ stroke: shaded(-60, "--balance-metal") }} />
      <path
        d={d}
        strokeWidth="2.1"
        strokeDasharray="1.7 2.5"
        style={{ stroke: shaded(-46, "--balance-metal") }}
      />
      <path
        d={d}
        strokeWidth="1.1"
        strokeDasharray="1.5 2.7"
        style={{ stroke: shaded(44, "--balance-metal") }}
      />
    </g>
  );
}

function Pan({
  id,
  side,
  at,
  onPointerDown,
}: {
  id: string;
  side: BalanceScaleSide;
  at: "left" | "right";
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
}) {
  const own = `${id}-${at}`;
  const surface = side.color ? "--balance-pan" : "--balance-metal";
  const box = { viewBox: "-42 0 84 106", className: "absolute inset-0 size-full overflow-visible" };
  return (
    // Hung from the end of the beam and turned back by the beam's angle, so it stays level.
    <div
      data-slot="balance-scale-pan"
      data-side={at}
      onPointerDown={onPointerDown}
      className={cn(
        "-translate-x-1/2 absolute top-[calc(44cqw/3)] h-[calc(106cqw/3)] w-[28cqw] origin-top cursor-grab",
        "motion-reduce:cursor-auto motion-reduce:transition-[rotate] motion-reduce:duration-200 motion-reduce:ease-out",
        at === "left"
          ? "left-[17cqw] rotate-[calc(var(--balance-sway-left,0deg)_-_var(--balance-angle))]"
          : "left-[83cqw] rotate-[calc(var(--balance-sway-right,0deg)_-_var(--balance-angle))]"
      )}
      style={{ "--balance-pan": side.color } as React.CSSProperties}
    >
      {/* Behind what is on the pan: the far chain and the inside of the dish. */}
      <svg aria-hidden="true" {...box}>
        <defs>
          <linearGradient id={`${own}-inside`} x1="0" y1="0" x2="1" y2="0.25">
            <Stops
              of={surface}
              shades={[
                [0, -58],
                [0.3, -30],
                [0.62, 6],
                [0.84, 44],
                [1, 10],
              ]}
            />
          </linearGradient>
          <radialGradient id={`${own}-well`} cx="0.5" cy="0.62" r="0.62">
            <stop offset="0" stopColor="black" stopOpacity="0.34" />
            <stop offset="1" stopColor="black" stopOpacity="0" />
          </radialGradient>
        </defs>
        <Chain d="M0 9L0 77" />
        <ellipse cy="85" rx="40" ry="8.6" fill={`url(#${own}-inside)`} />
        <ellipse cy="85" rx="40" ry="8.6" fill={`url(#${own}-well)`} />
        <path
          d="M-40 85A40 8.6 0 0 1 40 85"
          fill="none"
          strokeWidth="1.5"
          style={{ stroke: shaded(-34, "--balance-metal") }}
        />
      </svg>

      {side.items ? (
        <div className="absolute inset-x-[2cqw] bottom-[4.9cqw] flex flex-wrap-reverse items-end justify-center gap-x-[0.2cqw]">
          {side.items}
        </div>
      ) : null}

      {/* In front of it: the bowl, its rim, the near chains, and the hook. */}
      <svg aria-hidden="true" {...box}>
        <defs>
          <linearGradient id={`${own}-bowl`}>
            <Stops shades={turned} of={surface} />
          </linearGradient>
          <linearGradient id={`${own}-under`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.1" stopColor="black" stopOpacity="0" />
            <stop offset="0.62" stopColor="black" stopOpacity="0.28" />
            <stop offset="1" stopColor="black" stopOpacity="0.68" />
          </linearGradient>
          <linearGradient id={`${own}-rim`}>
            <Stops shades={turned} />
          </linearGradient>
        </defs>
        <path
          d="M-40 85A40 8.6 0 0 0 40 85C38.5 95 23 103 0 103C-23 103-38.5 95-40 85Z"
          fill={`url(#${own}-bowl)`}
        />
        <path
          d="M-40 85A40 8.6 0 0 0 40 85C38.5 95 23 103 0 103C-23 103-38.5 95-40 85Z"
          fill={`url(#${own}-under)`}
        />
        <path
          d="M-40 85A40 8.6 0 0 0 40 85"
          fill="none"
          strokeWidth="2.2"
          stroke={`url(#${own}-rim)`}
        />
        <path
          d="M-39 86.1A40 8.6 0 0 0 39 86.1"
          fill="none"
          strokeWidth="0.5"
          stroke="black"
          strokeOpacity="0.5"
        />
        <Chain d="M0 9L-34.6 89" />
        <Chain d="M0 9L34.6 89" />
        {[-34.6, 34.6].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="89.4"
            r="1.7"
            strokeWidth="0.5"
            style={{
              fill: shaded(52, "--balance-metal"),
              stroke: shaded(-60, "--balance-metal"),
            }}
          />
        ))}
        {/* The hook over the end of the beam, and the ring that gathers the chains. */}
        <path
          d="M-2.4-1.5C-2.4-4.6 2.4-4.6 2.4-1.5C2.4 2 0 2 0 6"
          fill="none"
          strokeWidth="1.7"
          strokeLinecap="round"
          style={{ stroke: shaded(-50, "--balance-metal") }}
        />
        <path
          d="M-2.4-1.5C-2.4-4.6 2.4-4.6 2.4-1.5C2.4 2 0 2 0 6"
          fill="none"
          strokeWidth="0.7"
          strokeLinecap="round"
          style={{ stroke: shaded(60, "--balance-metal") }}
        />
        <circle
          cy="8.2"
          r="2.4"
          fill="none"
          strokeWidth="1.5"
          style={{ stroke: shaded(-40, "--balance-metal") }}
        />
        <circle
          cy="8"
          r="2.4"
          fill="none"
          strokeWidth="0.6"
          style={{ stroke: shaded(58, "--balance-metal") }}
        />
      </svg>
    </div>
  );
}

/**
 * A brass weight for a pan. It is sized in cqw, so it grows with the scale,
 * and one added to a scale that is already on screen drops onto the pan.
 */
function BalanceWeight({
  value = 1,
  shape = "weight",
  metal,
  className,
  style,
  children,
  ...props
}: BalanceWeightProps) {
  const id = React.useId();
  const across = Math.cbrt(Math.max(0.1, weight(value)));
  const disc = shape === "disc";
  return (
    <svg
      aria-hidden="true"
      data-slot="balance-weight"
      viewBox={disc ? "0 0 20 8" : "0 0 20 26"}
      className={cn(
        "shrink-0 overflow-visible transition-[translate,opacity] duration-240 ease-[cubic-bezier(0.5,0,0.9,0.5)] motion-reduce:transition-none",
        // It falls. On a page that is only loading it is already there.
        "group-data-live/balance:starting:-translate-y-[13cqw] group-data-live/balance:starting:opacity-0",
        // A row of discs sits down onto the one below it.
        disc && "-mb-[0.75cqw]",
        className
      )}
      style={
        {
          width: `${((disc ? 6.6 : 5.5) * across).toFixed(2)}cqw`,
          ...(metal ? { "--balance-metal": metal } : null),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-side`}>
          <Stops shades={turned} />
        </linearGradient>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="0.6">
          <Stops
            shades={[
              [0, 74],
              [0.45, 30],
              [0.75, -14],
              [1, 20],
            ]}
          />
        </linearGradient>
        <radialGradient id={`${id}-knob`} cx="0.34" cy="0.26" r="0.85">
          <Stops
            shades={[
              [0, 96],
              [0.18, 64],
              [0.5, -6],
              [0.82, -62],
              [1, -36],
            ]}
          />
        </radialGradient>
      </defs>
      {disc ? (
        <>
          <ellipse cx="10.6" cy="6" rx="9.8" ry="2.1" fill="black" fillOpacity="0.32" />
          <path
            d="M.5 2.3A9.5 2.1 0 0 0 19.5 2.3V5.4A9.5 2.1 0 0 1 .5 5.4Z"
            fill={`url(#${id}-side)`}
          />
          <ellipse cx="10" cy="2.3" rx="9.5" ry="2.1" fill={`url(#${id}-top)`} />
          <ellipse
            cx="10"
            cy="2.3"
            rx="6.4"
            ry="1.3"
            fill="none"
            stroke="black"
            strokeOpacity="0.28"
            strokeWidth="0.35"
          />
        </>
      ) : (
        <>
          <ellipse cx="10.9" cy="23.6" rx="10" ry="2.2" fill="black" fillOpacity="0.36" />
          <path d="M1 10.4A9 2 0 0 0 19 10.4V23A9 2.1 0 0 1 1 23Z" fill={`url(#${id}-side)`} />
          <path
            d="M1 21.4A9 2.1 0 0 0 19 21.4"
            fill="none"
            stroke="black"
            strokeOpacity="0.35"
            strokeWidth="0.4"
          />
          <ellipse cx="10" cy="10.4" rx="9" ry="2" fill={`url(#${id}-top)`} />
          <path
            d="M1 10.4A9 2 0 0 0 19 10.4"
            fill="none"
            stroke="white"
            strokeOpacity="0.55"
            strokeWidth="0.4"
          />
          <ellipse cx="10.4" cy="10.5" rx="4.2" ry="1" fill="black" fillOpacity="0.42" />
          <path
            d="M8.3 6C8.5 8 7.6 9 6.8 10.3A3.2 .8 0 0 0 13.2 10.3C12.4 9 11.5 8 11.7 6Z"
            fill={`url(#${id}-side)`}
          />
          <ellipse cx="10" cy="4" rx="4.3" ry="3.4" fill={`url(#${id}-knob)`} />
          {children !== undefined ? (
            <g fontSize="6.6" fontWeight="700" textAnchor="middle" fontFamily="inherit">
              {/* Struck into the metal: the lower lip of each stroke catches the light. */}
              <text x="10.25" y="19.7" fill="white" fillOpacity="0.6">
                {children}
              </text>
              <text x="10" y="19.35" style={{ fill: shaded(-82, "--balance-metal") }}>
                {children}
              </text>
            </g>
          ) : null}
        </>
      )}
    </svg>
  );
}

/**
 * A brass beam balance that tips toward the heavier side, for weighing one
 * option against another.
 *
 * The angle follows the share of the difference in the total, so 2 against 1
 * leans as far as 200 against 100. When a value changes the beam swings to
 * its new angle and rocks before it rests, the pans swaying on their chains;
 * a change that arrives mid-swing carries on from where the beam is. A pan
 * can be pressed down with the mouse and let go. Under reduced motion the
 * beam eases straight to its angle.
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
      style,
      left,
      right,
      max = 14,
      sensitivity = 2,
      formatValue = String,
      size = "default",
      metal = BRASS,
      legend = true,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const id = React.useId();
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
    const engine = React.useRef({
      frame: 0,
      target,
      limit,
      weights: [leftWeight, rightWeight] as readonly [number, number],
      /** What the landing will add to the beam's speed. */
      thud: 0,
      /** Seconds before the beam feels the latest change. */
      wait: 0,
      angle: target,
      speed: 0,
      sway: [0, 0] as [number, number],
      swaySpeed: [0, 0] as [number, number],
      /** The angle a hand is holding the beam at. */
      held: null as number | null,
    });

    const run = React.useCallback(() => {
      const state = engine.current;
      if (state.frame) return;
      let last = 0;
      const write = () => {
        const stage = stageRef.current;
        if (!stage) return;
        stage.style.setProperty("--balance-angle", `${state.angle.toFixed(3)}deg`);
        stage.style.setProperty("--balance-sway-left", `${state.sway[0].toFixed(3)}deg`);
        stage.style.setProperty("--balance-sway-right", `${state.sway[1].toFixed(3)}deg`);
      };
      const tick = (now: number) => {
        state.frame = 0;
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
        last = now;
        // Short fixed steps: stable, and the same swing at 60 and 144 Hz.
        for (let rest = dt; rest > 0; rest -= 0.004) {
          const slice = Math.min(rest, 0.004);
          if (state.wait > 0) {
            state.wait -= slice;
            if (state.wait <= 0) {
              state.speed += state.thud;
              state.thud = 0;
            }
          }
          const held = state.held !== null;
          const goal = state.held ?? (state.wait > 0 ? state.angle : state.target);
          const pull =
            (goal - state.angle) * (held ? HELD_STIFFNESS : STIFFNESS) -
            state.speed * (held ? HELD_DAMPING : DAMPING);
          state.speed += pull * slice;
          state.angle += state.speed * slice;
          for (const pan of [0, 1] as const) {
            // The end of the beam moves off and the pan is left behind.
            const drag = (pan ? 1 : -1) * Math.max(-420, Math.min(420, pull)) * 0.34;
            state.swaySpeed[pan] +=
              (-state.sway[pan] * SWAY_STIFFNESS - state.swaySpeed[pan] * SWAY_DAMPING + drag) *
              slice;
            state.sway[pan] += state.swaySpeed[pan] * slice;
          }
        }
        const goal = state.held ?? state.target;
        const resting =
          state.wait <= 0 &&
          Math.abs(goal - state.angle) < 0.02 &&
          Math.abs(state.speed) < 0.08 &&
          state.sway.every((angle) => Math.abs(angle) < 0.03) &&
          state.swaySpeed.every((speed) => Math.abs(speed) < 0.15);
        if (resting) {
          state.angle = goal;
          state.speed = 0;
          state.sway = [0, 0];
          state.swaySpeed = [0, 0];
        } else state.frame = requestAnimationFrame(tick);
        write();
      };
      state.frame = requestAnimationFrame(tick);
    }, []);

    React.useEffect(() => {
      const state = engine.current;
      const [wasLeft, wasRight] = state.weights;
      const added = [leftWeight > wasLeft, rightWeight > wasRight] as const;
      const changed = target !== state.target || added[0] || added[1];
      Object.assign(state, { target, limit, weights: [leftWeight, rightWeight] });
      if (reduced) {
        cancelAnimationFrame(state.frame);
        Object.assign(state, { frame: 0, angle: target, speed: 0, wait: 0, thud: 0, held: null });
        Object.assign(state, { sway: [0, 0], swaySpeed: [0, 0] });
        const stage = stageRef.current;
        stage?.style.setProperty("--balance-angle", `${target.toFixed(3)}deg`);
        stage?.style.removeProperty("--balance-sway-left");
        stage?.style.removeProperty("--balance-sway-right");
        return;
      }
      if (!changed) return;
      // Something was put on: let it land first.
      if (added[0] || added[1]) {
        state.wait = FALL;
        state.thud = THUD * (Number(added[1]) - Number(added[0]));
      }
      run();
    }, [target, limit, leftWeight, rightWeight, reduced, run]);

    React.useEffect(() => {
      const state = engine.current;
      // From here on a new weight falls into its pan.
      const frame = requestAnimationFrame(() => {
        if (stageRef.current) stageRef.current.dataset.live = "";
      });
      return () => {
        cancelAnimationFrame(frame);
        cancelAnimationFrame(state.frame);
        state.frame = 0;
      };
    }, []);

    /** Press a pan down, or lift it, and let go. Only for show: nothing is changed. */
    const press = (event: React.PointerEvent<HTMLDivElement>) => {
      const stage = stageRef.current;
      // A finger on the picture scrolls the page.
      if (!stage || reduced || event.pointerType === "touch" || event.button !== 0) return;
      const pan = event.currentTarget;
      const sign = pan.dataset.side === "left" ? -1 : 1;
      const state = engine.current;
      const arm = (stage.clientWidth * ARM) / WIDTH;
      const from = event.clientY;
      const start = Math.sin((state.angle * Math.PI) / 180) * sign;
      event.preventDefault();
      pan.setPointerCapture(event.pointerId);
      stage.dataset.held = "";
      const move = (next: PointerEvent) => {
        const reach = Math.max(-1, Math.min(1, start + (next.clientY - from) / arm));
        const angle = (Math.asin(reach) * 180 * sign) / Math.PI;
        const widest = Math.max(state.limit, 4);
        state.held = Math.max(-widest, Math.min(widest, angle));
        run();
      };
      const release = () => {
        pan.removeEventListener("pointermove", move);
        pan.removeEventListener("lostpointercapture", release);
        delete stage.dataset.held;
        state.held = null;
        run();
      };
      pan.addEventListener("pointermove", move);
      pan.addEventListener("lostpointercapture", release);
    };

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
        className={cn(
          "@container w-full [--balance-wood:oklch(0.36_0.075_42)]",
          sizeClasses[size],
          className
        )}
        style={{ "--balance-metal": metal, ...style } as React.CSSProperties}
        {...props}
      >
        <div
          ref={stageRef}
          role="img"
          aria-label={ariaLabel ?? description}
          data-slot="balance-scale-stage"
          className="group/balance relative aspect-[300/214] w-full select-none data-held:[&_*]:cursor-grabbing"
          style={{ "--balance-angle": `${first.current.toFixed(3)}deg` } as React.CSSProperties}
        >
          <Stand id={id} max={limit} />
          <div
            data-slot="balance-scale-beam"
            className="pointer-events-none absolute inset-0 origin-[50%_calc(44cqw/3)] rotate-(--balance-angle) motion-reduce:transition-[rotate] motion-reduce:duration-200 motion-reduce:ease-out [&>div]:pointer-events-auto"
          >
            <Beam id={id} />
            <Pan id={id} side={left} at="left" onPointerDown={press} />
            <Pan id={id} side={right} at="right" onPointerDown={press} />
          </div>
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
                    {side.color ? (
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full"
                        style={{ background: side.color }}
                      />
                    ) : null}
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

export { BalanceScale, BalanceWeight };
