"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** The part of the day a time falls in. Follows `sunrise` and `sunset`. */
export type DayArcPhase = "night" | "dawn" | "morning" | "midday" | "afternoon" | "golden" | "dusk";

export interface DayArcProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "children"> {
  /** The time, in minutes since midnight (0 to 1439). Pair it with `onValueChange`. */
  value?: number;
  /** The time at first, when uncontrolled. */
  defaultValue?: number;
  /** Called with the new time whenever it changes, on every step of a drag. */
  onValueChange?: (value: number) => void;
  /** Called once when a drag ends or a key is pressed. */
  onValueCommit?: (value: number) => void;
  /** Minutes between the times that can be picked. */
  step?: number;
  /** Earliest time that can be picked, in minutes since midnight. */
  min?: number;
  /** Latest time that can be picked, in minutes since midnight. */
  max?: number;
  /** When the sun crosses the left horizon, in minutes since midnight. */
  sunrise?: number;
  /** When the sun crosses the right horizon, in minutes since midnight. */
  sunset?: number;
  /** Clock of the built-in readout. */
  hourCycle?: 12 | 24;
  /** Replaces the built-in time format in the readout, the horizon labels and the slider's value text. */
  formatValue?: (value: number) => string;
  /** Names of the parts of the day, for translation. */
  phaseLabels?: Partial<Record<DayArcPhase, string>>;
  /** Prevent interaction and exclude the value from form submission. */
  disabled?: boolean;
  /** Field name. Renders a hidden input that submits the time as `HH:MM`. */
  name?: string;
}

const DAY = 1440;

/** The scene is drawn on a 200 by 120 grid; the arcs are two half ellipses. */
const VIEW_W = 200;
const VIEW_H = 120;
const CENTER_X = 100;
const HORIZON_Y = 84;
const RADIUS_X = 76;
const RADIUS_DAY = 68;
const RADIUS_NIGHT = 24;

type Lch = readonly [lightness: number, chroma: number, hue: number];

/**
 * The sky at points of the cycle. The position runs from 0 at sunrise, through
 * 1 at sunset, to 2 at the next sunrise, so the colors follow the horizon
 * crossings and not the clock.
 */
const SKY: readonly (readonly [at: number, top: Lch, bottom: Lch])[] = [
  [0, [0.55, 0.11, 275], [0.82, 0.12, 55]],
  [0.12, [0.7, 0.11, 245], [0.9, 0.06, 215]],
  [0.5, [0.72, 0.13, 245], [0.92, 0.05, 220]],
  [0.85, [0.68, 0.1, 255], [0.88, 0.11, 75]],
  [1, [0.45, 0.13, 290], [0.72, 0.17, 45]],
  [1.12, [0.3, 0.09, 280], [0.45, 0.12, 320]],
  [1.3, [0.17, 0.04, 270], [0.27, 0.07, 275]],
  [1.5, [0.14, 0.035, 270], [0.23, 0.06, 275]],
  [1.85, [0.17, 0.04, 270], [0.27, 0.07, 275]],
  [1.94, [0.3, 0.08, 275], [0.5, 0.12, 330]],
  [2, [0.55, 0.11, 275], [0.82, 0.12, 55]],
];

/** Where the stars sit, in percent of the sky above the horizon. */
const STARS: readonly (readonly [x: number, y: number, size: number])[] = [
  [7, 22, 2],
  [15, 58, 1],
  [22, 12, 1],
  [31, 38, 2],
  [39, 9, 1],
  [47, 27, 1],
  [56, 13, 2],
  [63, 44, 1],
  [70, 20, 1],
  [78, 8, 2],
  [84, 49, 1],
  [91, 26, 1],
  [95, 66, 2],
  [4, 74, 1],
];

const defaultPhaseLabels: Record<DayArcPhase, string> = {
  night: "night",
  dawn: "dawn",
  morning: "morning",
  midday: "midday",
  afternoon: "afternoon",
  golden: "golden hour",
  dusk: "dusk",
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function wrap(minutes: number) {
  return ((minutes % DAY) + DAY) % DAY;
}

function mix(from: Lch, to: Lch, amount: number): Lch {
  // Hues turn the short way around the wheel.
  const turn = ((to[2] - from[2] + 540) % 360) - 180;
  return [
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + turn * amount,
  ];
}

function skyAt(position: number) {
  let index = 1;
  while (index < SKY.length - 1 && (SKY[index]?.[0] ?? 2) < position) index += 1;
  const from = SKY[index - 1] ?? SKY[0];
  const to = SKY[index] ?? from;
  if (!from || !to) return { top: [0.5, 0, 0] as Lch, bottom: [0.5, 0, 0] as Lch };
  const amount = to[0] === from[0] ? 0 : clamp((position - from[0]) / (to[0] - from[0]), 0, 1);
  return { top: mix(from[1], to[1], amount), bottom: mix(from[2], to[2], amount) };
}

function oklch([lightness, chroma, hue]: Lch) {
  return `oklch(${lightness.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`;
}

function phaseAt(position: number): DayArcPhase {
  if (position < 0.07 || position >= 1.93) return "dawn";
  if (position < 0.42) return "morning";
  if (position < 0.58) return "midday";
  if (position < 0.8) return "afternoon";
  if (position < 0.95) return "golden";
  if (position < 1.1) return "dusk";
  return "night";
}

function clock(minutes: number, hourCycle: 12 | 24) {
  const hours = Math.floor(minutes / 60);
  const rest = String(Math.round(minutes % 60)).padStart(2, "0");
  if (hourCycle === 24) return { time: `${String(hours).padStart(2, "0")}:${rest}`, period: "" };
  return {
    time: `${hours % 12 === 0 ? 12 : hours % 12}:${rest}`,
    period: hours < 12 ? "AM" : "PM",
  };
}

function useControllableState<T>(
  prop: T | undefined,
  defaultProp: T,
  onChange?: (value: T) => void
) {
  const [state, setState] = React.useState(defaultProp);
  const controlled = prop !== undefined;
  const value = controlled ? prop : state;
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setState(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [value, setValue] as const;
}

const horizonLabelClasses =
  "pointer-events-none absolute top-[calc(70%+0.375rem)] font-medium text-[0.6875rem] tabular-nums leading-none opacity-75 transition-opacity duration-150 ease-out";

/**
 * A time-of-day picker drawn as the path of the sun.
 *
 * The sun rises on the left horizon at `sunrise`, climbs the arc, and sets on
 * the right at `sunset`; at night a moon travels the shallow arc below the
 * horizon, so every minute of the day has its own place and a drag never
 * jumps. The sky behind it moves through night, dawn, day, golden hour and
 * dusk, with stars after dark. The scene keeps its own colors in both themes
 * and picks a light or dark ink for the readout from the sky behind it.
 *
 * The sun is a real slider: Tab reaches it, the arrow keys move one `step`
 * (Left and Right swap in RTL), Shift with an arrow or Page Up and Down move
 * an hour, and Home and End jump to `min` and `max`. With the full day
 * available the arrows wrap past midnight. It is announced like "7:30 PM,
 * dusk"; name it with `aria-label` or `aria-labelledby`. While dragged the
 * sun stays under the pointer, then settles onto the nearest step; under
 * reduced motion it snaps there.
 */
const DayArc = React.forwardRef<HTMLDivElement, DayArcProps>(
  (
    {
      className,
      style,
      value: valueProp,
      defaultValue = 720,
      onValueChange,
      onValueCommit,
      step: stepProp = 15,
      min: minProp = 0,
      max: maxProp = DAY - 1,
      sunrise: sunriseProp = 360,
      sunset: sunsetProp = 1080,
      hourCycle = 12,
      formatValue,
      phaseLabels,
      disabled = false,
      name,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const thumbRef = React.useRef<HTMLDivElement>(null);

    const step = Number.isFinite(stepProp) && stepProp > 0 ? stepProp : 15;
    const min = clamp(Number.isFinite(minProp) ? minProp : 0, 0, DAY - 1);
    const max = clamp(Number.isFinite(maxProp) ? maxProp : DAY - 1, min, DAY - 1);
    const sunrise = clamp(Number.isFinite(sunriseProp) ? sunriseProp : 360, 0, DAY - 2);
    const sunset = clamp(Number.isFinite(sunsetProp) ? sunsetProp : 1080, sunrise + 1, DAY - 1);
    const dayLength = sunset - sunrise;
    const nightLength = DAY - dayLength;
    /** The whole day can be picked, so the keys wrap past midnight. */
    const cyclic = min <= 0 && max >= DAY - step;

    const [rawValue, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
    const value = clamp(Number.isFinite(rawValue) ? Math.round(rawValue) : 720, min, max);
    const latest = React.useRef(value);
    latest.current = value;

    /** Where the pointer holds the sun mid-drag, between steps. */
    const [held, setHeld] = React.useState<number | null>(null);
    const grip = React.useRef({ x: 0, y: 0 });
    const dragging = held !== null;
    const shown = held ?? value;
    // How far through the night the body is, or -1 by day. Just after it sets
    // and just before it rises it passes over a horizon label, which steps aside.
    const night =
      shown >= sunrise && shown <= sunset
        ? -1
        : ((shown - sunset + DAY) % DAY) / (DAY - (sunset - sunrise));

    const positionOf = (minutes: number) =>
      minutes >= sunrise && minutes <= sunset
        ? (minutes - sunrise) / dayLength
        : 1 + wrap(minutes - sunset) / nightLength;

    const position = positionOf(shown);
    const isDay = position <= 1;
    const sine = Math.sin(position * Math.PI);
    const x = CENTER_X - RADIUS_X * Math.cos(position * Math.PI);
    const y = HORIZON_Y - sine * (sine >= 0 ? RADIUS_DAY : RADIUS_NIGHT);

    const sky = skyAt(position);
    // The readout sits about halfway down the sky.
    const light = (sky.top[0] + sky.bottom[0]) / 2 >= 0.6;
    const stars = clamp((0.42 - sky.top[0]) / 0.2, 0, 1);

    const phase = phaseAt(positionOf(value));
    const phaseLabel = phaseLabels?.[phase] ?? defaultPhaseLabels[phase];
    const format = (minutes: number) => {
      if (formatValue) return formatValue(minutes);
      const { time, period } = clock(minutes, hourCycle);
      return period ? `${time} ${period}` : time;
    };
    const readout = clock(value, hourCycle);

    const commit = (next: number) => {
      if (next === latest.current) return;
      latest.current = next;
      setValue(next);
    };

    /** The time under a point of the screen, anywhere between two steps. */
    const timeAt = (clientX: number, clientY: number) => {
      const root = rootRef.current;
      if (!root) return latest.current;
      const box = root.getBoundingClientRect();
      if (!box.width || !box.height) return latest.current;
      let dx = ((clientX - box.left) / box.width) * VIEW_W - CENTER_X;
      if (getComputedStyle(root).direction === "rtl") dx = -dx;
      const dy = HORIZON_Y - ((clientY - box.top) / box.height) * VIEW_H;
      const at =
        dy >= 0
          ? Math.atan2(dy / RADIUS_DAY, -dx / RADIUS_X) / Math.PI
          : 1 + Math.atan2(-dy / RADIUS_NIGHT, dx / RADIUS_X) / Math.PI;
      const minutes = at <= 1 ? sunrise + at * dayLength : sunset + (at - 1) * nightLength;
      return clamp(wrap(minutes), min, max);
    };

    const snap = (minutes: number) => clamp(wrap(Math.round(minutes / step) * step), min, max);

    const follow = (event: React.PointerEvent<HTMLDivElement>) => {
      const minutes = timeAt(event.clientX - grip.current.x, event.clientY - grip.current.y);
      setHeld(minutes);
      commit(snap(minutes));
    };

    const release = () => {
      if (!dragging) return;
      setHeld(null);
      onValueCommit?.(latest.current);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled || event.altKey || event.ctrlKey || event.metaKey) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const stride = event.shiftKey || event.key.startsWith("Page") ? Math.max(60, step) : step;
      let next: number;
      switch (event.key) {
        case "ArrowRight":
          next = value + (rtl ? -stride : stride);
          break;
        case "ArrowLeft":
          next = value + (rtl ? stride : -stride);
          break;
        case "ArrowUp":
        case "PageUp":
          next = value + stride;
          break;
        case "ArrowDown":
        case "PageDown":
          next = value - stride;
          break;
        case "Home":
          next = min;
          break;
        case "End":
          next = Math.max(min, Math.floor(max / step) * step);
          break;
        default:
          return;
      }
      event.preventDefault();
      next = cyclic ? wrap(next) : clamp(next, min, max);
      if (next === value) return;
      commit(next);
      onValueCommit?.(next);
    };

    return (
      <div
        ref={rootRef}
        data-slot="day-arc"
        data-phase={phase}
        data-dragging={dragging ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "group/day-arc @container relative isolate aspect-[5/3] w-full max-w-sm touch-pan-y select-none overflow-hidden rounded-2xl border border-transparent outline-1 outline-black/10 -outline-offset-1 transition-[color] duration-150 dark:outline-white/10",
          disabled && "opacity-60",
          className
        )}
        style={
          {
            color: light ? "oklch(0.24 0.05 262)" : "oklch(0.98 0.01 262)",
            background: `linear-gradient(to bottom, ${oklch(sky.top)}, ${oklch(sky.bottom)} 70%)`,
            "--day-arc-x": ((x / VIEW_W) * 100).toFixed(3),
            "--day-arc-y": ((y / VIEW_H) * 100).toFixed(3),
            ...style,
          } as React.CSSProperties
        }
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (disabled || event.button !== 0 || event.defaultPrevented) return;
          const thumb = thumbRef.current;
          // Grabbed off-center, the sun keeps that offset and does not jump.
          if (thumb?.contains(event.target as Node)) {
            const box = thumb.getBoundingClientRect();
            grip.current = {
              x: event.clientX - (box.left + box.width / 2),
              y: event.clientY - (box.top + box.height / 2),
            };
          } else {
            grip.current = { x: 0, y: 0 };
          }
          event.currentTarget.setPointerCapture(event.pointerId);
          thumb?.focus({ preventScroll: true });
          // Focus is placed by hand, so the press must not move it again.
          event.preventDefault();
          follow(event);
        }}
        onMouseDown={(event) => {
          // Keep the focus that the press just gave to the sun.
          if (!disabled) event.preventDefault();
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (dragging) follow(event);
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          release();
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          release();
        }}
        onLostPointerCapture={release}
        {...props}
      >
        <div
          aria-hidden="true"
          data-slot="day-arc-stars"
          className="pointer-events-none absolute inset-x-0 top-0 h-[70%] transition-opacity duration-300"
          style={{ opacity: stars }}
        >
          {STARS.map(([left, top, size]) => (
            <span
              key={`${left}-${top}`}
              className="absolute rounded-full bg-white"
              style={{ left: `${left}%`, top: `${top}%`, width: size, height: size }}
            />
          ))}
        </div>

        {/* Below the horizon. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[70%] bottom-0 border-current/25 border-t bg-black/20"
        />

        <svg
          aria-hidden="true"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeDasharray="0.01 5"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <path
            d={`M${CENTER_X - RADIUS_X} ${HORIZON_Y}A${RADIUS_X} ${RADIUS_DAY} 0 0 1 ${CENTER_X + RADIUS_X} ${HORIZON_Y}`}
            strokeWidth="2"
            strokeOpacity="0.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`M${CENTER_X + RADIUS_X} ${HORIZON_Y}A${RADIUS_X} ${RADIUS_NIGHT} 0 0 1 ${CENTER_X - RADIUS_X} ${HORIZON_Y}`}
            strokeWidth="2"
            strokeOpacity="0.35"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <span
          aria-hidden="true"
          className={cn(horizonLabelClasses, "start-2.5", night > 0.82 && "opacity-0")}
        >
          {format(sunrise)}
        </span>
        <span
          aria-hidden="true"
          className={cn(horizonLabelClasses, "end-2.5", night >= 0 && night < 0.18 && "opacity-0")}
        >
          {format(sunset)}
        </span>

        <div
          data-slot="day-arc-readout"
          className="-translate-y-1/2 pointer-events-none absolute inset-x-0 top-[47%] flex flex-col items-center text-center"
        >
          <span className="font-semibold text-[length:12cqw] tabular-nums leading-none tracking-tight">
            {formatValue ? (
              formatValue(value)
            ) : (
              <>
                {readout.time}
                {readout.period ? (
                  <span className="ms-[1.2cqw] font-medium text-[length:4.5cqw] tracking-normal">
                    {readout.period}
                  </span>
                ) : null}
              </>
            )}
          </span>
          <span className="mt-[1.6cqw] block font-medium text-[length:max(0.75rem,3.6cqw)] leading-none opacity-80 first-letter:uppercase">
            {phaseLabel}
          </span>
        </div>

        {/* A layer the size of the scene, moved by a share of itself, carries the sun. */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 translate-x-(--day-arc-tx) translate-y-(--day-arc-ty)",
            "[--day-arc-tx:calc(var(--day-arc-x)*1%)] [--day-arc-ty:calc(var(--day-arc-y)*1%)] rtl:[--day-arc-tx:calc(100%-var(--day-arc-x)*1%)]",
            "transition-[translate] duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-data-dragging/day-arc:transition-none motion-reduce:transition-none"
          )}
        >
          <div
            ref={thumbRef}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={ariaLabel ?? (ariaLabelledby ? undefined : "Time of day")}
            aria-labelledby={ariaLabelledby}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            aria-valuetext={`${format(value)}, ${phaseLabel}`}
            aria-disabled={disabled || undefined}
            data-slot="day-arc-thumb"
            className={cn(
              "-translate-x-1/2 -translate-y-1/2 pointer-events-auto absolute top-0 left-0 grid size-11 touch-none place-items-center rounded-full outline-none [-webkit-tap-highlight-color:transparent]",
              "focus-visible:ring-2 focus-visible:ring-current",
              disabled
                ? "pointer-events-none"
                : "cursor-grab group-data-dragging/day-arc:cursor-grabbing"
            )}
            onKeyDown={handleKeyDown}
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute size-[max(1.75rem,9cqw)] rounded-full transition-opacity duration-300 motion-reduce:transition-none",
                "bg-[radial-gradient(circle_at_35%_35%,oklch(0.985_0.07_100),oklch(0.89_0.17_88)_60%,oklch(0.8_0.18_62))]",
                "shadow-[0_0_0_0.3rem_oklch(0.9_0.15_90/0.2),0_0_1.5rem_oklch(0.88_0.17_85/0.75)]",
                isDay ? "opacity-100" : "opacity-0"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute size-[max(1.75rem,9cqw)] rounded-full transition-opacity duration-300 motion-reduce:transition-none",
                "bg-[oklch(0.94_0.02_255)]",
                "shadow-[inset_-0.3rem_-0.15rem_0_0_oklch(0.78_0.035_262),0_0_1.25rem_oklch(0.9_0.04_255/0.5)]",
                isDay ? "opacity-0" : "opacity-100"
              )}
            />
          </div>
        </div>

        {name ? (
          <input type="hidden" name={name} value={clock(value, 24).time} disabled={disabled} />
        ) : null}
      </div>
    );
  }
);
DayArc.displayName = "DayArc";

export { DayArc };
