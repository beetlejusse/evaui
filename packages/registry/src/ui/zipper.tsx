"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ZipperProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "color"> {
  /** Painted on the closed fabric, such as a title. It is cut away as the zipper opens. */
  cover?: React.ReactNode;
  /** How far the zipper is open, from 0 to 100. Pair it with `onValueChange`. */
  value?: number;
  /** How far it is open at first, when uncontrolled. */
  defaultValue?: number;
  /** Called with the new position while the pull moves. */
  onValueChange?: (value: number) => void;
  /** Called with true when the zipper reaches fully open, and false when it reaches fully closed. */
  onOpenChange?: (open: boolean) => void;
  /** Direction the seam runs in. */
  orientation?: "horizontal" | "vertical";
  /** CSS color of the fabric. */
  color?: string;
  /** CSS color of the teeth and the slider. */
  teeth?: string;
  /** Lock the pull where it is. */
  disabled?: boolean;
  /** Accessible name of the slider. */
  "aria-label"?: string;
}

/** Space between an end of the seam and the middle of the slider, in pixels. */
const MARGIN = 24;
/** How far the fabric parts at the open end, as a share of the size across the seam. */
const SPREAD = 125;
/** Points along each edge of the opening. */
const SAMPLES = 40;
/** Distance from one tooth to the next, in pixels. */
const PITCH = 5;

const clamp = (value: number) => (Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0);

const stateOf = (value: number) => (value <= 0 ? "closed" : value >= 100 ? "open" : "partial");

const valueText = (value: number) =>
  value <= 0 ? "Closed" : value >= 100 ? "Open" : `${Math.round(value)}% open`;

/**
 * Half the width of the opening at `x` (0 to 1 along the seam), as a share of
 * `SPREAD`. A parabola that is widest at the start of the seam and closes at
 * the slider, written so that CSS can evaluate it from `--zip` alone.
 */
const gapAt = (x: number) => `max(0, var(--zip) - ${(x * x).toFixed(5)} / max(var(--zip), 0.0001))`;

/** The fabric: the whole box, less the opening behind the slider. */
function fabricShape(vertical: boolean) {
  const point = (along: string, across: string) =>
    vertical ? `${across} ${along}` : `${along} ${across}`;
  const along = (x: number) => `calc(${MARGIN}px + ${x.toFixed(4)} * (100% - ${MARGIN * 2}px))`;
  const across = (x: number, sign: "+" | "-") => `calc(50% ${sign} ${gapAt(x)} * ${SPREAD}%)`;
  const xs = Array.from({ length: SAMPLES + 1 }, (_, index) => index / SAMPLES);
  return `polygon(${[
    point("0%", "0%"),
    point("100%", "0%"),
    point("100%", "100%"),
    point("0%", "100%"),
    point("0%", across(0, "+")),
    ...xs.map((x) => point(along(x), across(x, "+"))),
    ...[...xs].reverse().map((x) => point(along(x), across(x, "-"))),
    point("0%", across(0, "-")),
  ].join(", ")})`;
}

const metal =
  "linear-gradient(color-mix(in oklab, var(--zipper-metal), white 55%), var(--zipper-metal) 45%, color-mix(in oklab, var(--zipper-metal), black 35%))";

/**
 * A cover that unzips to show what is underneath.
 *
 * A zipper runs through the middle of the component. Dragging the pull parts
 * the fabric behind it in a tapered opening, and the pull stays where it is
 * let go. The `children` are underneath; `cover` is painted on the fabric.
 *
 * The pull is a real range input, so it works with touch and screen readers
 * and moves with the arrow keys (2%), Shift or Page Up and Down (10%), Home,
 * and End. Keys glide; a drag follows the hand. Only the pull takes the
 * pointer: the fabric blocks whatever it still covers, and links and buttons
 * in the part that shows can be used at any position. The children are always
 * readable by assistive technology, so do not hide anything secret under it.
 *
 * The opening is drawn from one CSS variable, `--zip`, which is written to
 * the element directly, so moving the pull never re-renders. Mirrored in
 * right-to-left layouts. Under reduced motion the keys jump without a glide.
 */
const Zipper = React.forwardRef<HTMLDivElement, ZipperProps>(
  (
    {
      className,
      style,
      children,
      cover,
      value: valueProp,
      defaultValue = 0,
      onValueChange,
      onOpenChange,
      orientation = "horizontal",
      color = "var(--primary)",
      teeth = "oklch(0.8 0.01 250)",
      disabled = false,
      "aria-label": ariaLabel = "Unzip",
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const seamRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    const vertical = orientation === "vertical";
    const controlled = valueProp !== undefined;
    // What React renders, once. After that the element is written to directly.
    const [initial] = React.useState(() => clamp(valueProp ?? defaultValue));

    const target = React.useRef(initial);
    const shown = React.useRef(initial);
    const frame = React.useRef(0);
    const dragging = React.useRef(false);
    const callbacks = React.useRef({ onValueChange, onOpenChange });
    callbacks.current = { onValueChange, onOpenChange };

    const [count, setCount] = React.useState(48);
    React.useEffect(() => {
      const seam = seamRef.current;
      if (!seam) return;
      const measure = () => {
        const length = (vertical ? seam.offsetHeight : seam.offsetWidth) - MARGIN * 2;
        setCount(Math.min(200, Math.max(8, Math.round(length / PITCH))));
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(seam);
      return () => observer.disconnect();
    }, [vertical]);

    const paint = React.useCallback((value: number) => {
      rootRef.current?.style.setProperty("--zip", (value / 100).toFixed(4));
    }, []);

    /** Move the zipper to `next`: at once while a hand drags it, on a short glide otherwise. */
    const moveTo = React.useCallback(
      (next: number, immediate: boolean) => {
        const root = rootRef.current;
        const input = inputRef.current;
        const before = stateOf(target.current);
        target.current = next;
        if (input) {
          input.value = String(next);
          input.setAttribute("aria-valuetext", valueText(next));
        }
        if (root) root.dataset.state = stateOf(next);
        const after = stateOf(next);
        if (after !== before && after !== "partial")
          callbacks.current.onOpenChange?.(after === "open");

        cancelAnimationFrame(frame.current);
        if (immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          shown.current = next;
          paint(next);
          return;
        }
        let last = performance.now();
        const step = (now: number) => {
          const elapsed = Math.min(now - last, 64);
          last = now;
          const distance = target.current - shown.current;
          if (Math.abs(distance) < 0.05) {
            shown.current = target.current;
            paint(shown.current);
            return;
          }
          shown.current += distance * (1 - Math.exp(-elapsed / 70));
          paint(shown.current);
          frame.current = requestAnimationFrame(step);
        };
        frame.current = requestAnimationFrame(step);
      },
      [paint]
    );

    React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

    // A new `value` from the parent.
    React.useEffect(() => {
      if (valueProp === undefined) return;
      const next = clamp(valueProp);
      if (next !== target.current) moveTo(next, dragging.current);
    }, [valueProp, moveTo]);

    /** A change made by the person using it. */
    const commit = (next: number, immediate: boolean) => {
      const input = inputRef.current;
      if (disabled || next === target.current) {
        if (input) input.value = String(target.current);
        return;
      }
      callbacks.current.onValueChange?.(next);
      // Controlled: hold the old position until the parent answers.
      if (controlled) {
        if (input) input.value = String(target.current);
      } else moveTo(next, immediate);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      // Browsers disagree on vertical and right-to-left ranges, so every key
      // is handled here. The pull goes the way the arrow points.
      const more = vertical
        ? ["ArrowDown", "ArrowRight", "PageDown"]
        : [rtl ? "ArrowLeft" : "ArrowRight", "ArrowUp", "PageUp"];
      const less = vertical
        ? ["ArrowUp", "ArrowLeft", "PageUp"]
        : [rtl ? "ArrowRight" : "ArrowLeft", "ArrowDown", "PageDown"];
      const step = event.key.startsWith("Page") || event.shiftKey ? 10 : 2;
      let next: number;
      if (more.includes(event.key)) next = target.current + step;
      else if (less.includes(event.key)) next = target.current - step;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = 100;
      else return;
      event.preventDefault();
      dragging.current = false;
      commit(clamp(next), false);
    };

    const fabric = React.useMemo(() => fabricShape(vertical), [vertical]);
    const cq = vertical ? "cqw" : "cqh";
    const release = () => {
      dragging.current = false;
    };

    return (
      <div
        ref={rootRef}
        data-slot="zipper"
        data-orientation={orientation}
        data-state={stateOf(initial)}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "group/zipper relative isolate grid overflow-hidden rounded-xl border bg-card text-card-foreground",
          className
        )}
        style={
          {
            "--zip": (initial / 100).toFixed(4),
            "--zipper-fabric": color,
            "--zipper-metal": teeth,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        <div data-slot="zipper-content" className="min-w-0 [grid-area:1/1]">
          {children}
        </div>

        {/* Everything drawn: fabric, teeth, and slider. It casts one shadow on the content. */}
        <div
          ref={seamRef}
          className={cn(
            "pointer-events-none absolute inset-0 z-10 drop-shadow-[0_2px_5px_rgb(0_0_0/0.35)] [container-type:size]",
            !vertical && "rtl:-scale-x-100"
          )}
        >
          <div
            data-slot="zipper-cover"
            className="pointer-events-auto absolute inset-0 bg-(--zipper-fabric) text-primary-foreground"
            style={{ clipPath: fabric }}
          >
            {/* The weave, and a shade where the fabric folds toward the seam. */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundImage: `repeating-linear-gradient(45deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(-45deg, rgb(0 0 0 / 0.06) 0 1px, transparent 1px 3px), linear-gradient(${
                  vertical ? "90deg" : "180deg"
                }, transparent calc(50% - 22px), rgb(0 0 0 / 0.22) calc(50% - 4px), rgb(0 0 0 / 0.22) calc(50% + 4px), transparent calc(50% + 22px))`,
              }}
            />
            {/* Two rows of stitches that hold the teeth to the fabric. */}
            {[-13, 12].map((offset) => (
              <div
                key={offset}
                aria-hidden="true"
                className={cn(
                  "absolute opacity-45",
                  vertical ? "inset-y-0 w-px" : "inset-x-0 h-px"
                )}
                style={{
                  [vertical ? "left" : "top"]: `calc(50% + ${offset}px)`,
                  backgroundImage: `repeating-linear-gradient(${
                    vertical ? "180deg" : "90deg"
                  }, color-mix(in oklab, var(--zipper-fabric), white 60%) 0 5px, transparent 5px 9px)`,
                }}
              />
            ))}
            <div
              className={cn("relative size-full", !vertical && "rtl:-scale-x-100")}
              data-slot="zipper-cover-content"
            >
              {cover}
            </div>
          </div>

          <div aria-hidden="true" data-slot="zipper-teeth" className="absolute inset-0">
            {Array.from({ length: count }, (_, index) => {
              const x = (index + 0.5) / count;
              const first = index % 2 === 0;
              return (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: teeth are identical and never reorder
                  key={index}
                  className={cn(
                    "absolute rounded-[1.5px] bg-(--zipper-metal) shadow-[inset_0_1px_0_rgb(255_255_255/0.65),0_0_0_0.5px_rgb(0_0_0/0.4)]",
                    vertical
                      ? "top-[calc(24px_+_var(--zipper-x)_*_(100%_-_48px))] left-1/2 h-[4px] w-[9px]"
                      : "top-1/2 left-[calc(24px_+_var(--zipper-x)_*_(100%_-_48px))] h-[9px] w-[4px]",
                    vertical
                      ? first
                        ? "[translate:calc(-7px_-_var(--zipper-gap))_-50%]"
                        : "[translate:calc(-2px_+_var(--zipper-gap))_-50%]"
                      : first
                        ? "[translate:-50%_calc(-7px_-_var(--zipper-gap))]"
                        : "[translate:-50%_calc(-2px_+_var(--zipper-gap))]"
                  )}
                  style={
                    {
                      "--zipper-x": x.toFixed(4),
                      "--zipper-gap": `calc(${gapAt(x)} * ${SPREAD}${cq})`,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </div>

          <div
            aria-hidden="true"
            data-slot="zipper-slider"
            className={cn(
              "absolute size-0",
              vertical
                ? "top-6 left-1/2 rotate-90 [translate:0_calc(var(--zip)_*_(100cqh_-_48px))]"
                : "top-1/2 left-6 [translate:calc(var(--zip)_*_(100cqw_-_48px))_0]"
            )}
          >
            <span
              className={cn(
                "-translate-x-1/2 -translate-y-1/2 absolute top-0 left-0 block h-[26px] w-[20px] rounded-[6px_8px_8px_6px] shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_0_0_0.5px_rgb(0_0_0/0.45)] transition-shadow duration-150",
                "group-has-focus-visible/zipper:ring-2 group-has-focus-visible/zipper:ring-ring group-has-focus-visible/zipper:ring-offset-2 group-has-focus-visible/zipper:ring-offset-background"
              )}
              style={{ backgroundImage: metal }}
            />
            {/* The bridge the pull tab hangs from. */}
            <span className="-translate-x-1/2 -translate-y-1/2 absolute top-0 left-0 block h-[12px] w-[9px] rounded-[2.5px] bg-black/25 shadow-[inset_0_-1px_0_rgb(255_255_255/0.4)]" />
            <span
              className="-translate-x-1/2 absolute top-[-3px] left-0 block h-[40px] w-[13px] rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_0_0_0.5px_rgb(0_0_0/0.45),0_1px_2px_rgb(0_0_0/0.3)] group-data-[disabled]/zipper:opacity-70"
              style={{ backgroundImage: metal }}
            >
              <span className="-translate-x-1/2 absolute bottom-[5px] left-1/2 block h-[9px] w-[5px] rounded-full bg-black/45 shadow-[inset_0_1px_1px_rgb(0_0_0/0.5)]" />
            </span>
          </div>
        </div>

        <input
          ref={inputRef}
          type="range"
          min={0}
          max={100}
          step="any"
          defaultValue={initial}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-valuetext={valueText(initial)}
          aria-orientation={orientation}
          data-slot="zipper-input"
          className={cn(
            // The track lets the pointer through; only the thumb, which sits
            // over the slider and its pull tab, can be grabbed.
            "pointer-events-none absolute z-20 m-0 appearance-none bg-transparent opacity-0",
            "[&::-webkit-slider-runnable-track]:size-full [&::-webkit-slider-thumb]:size-full [&::-webkit-slider-thumb]:appearance-none",
            "[&::-moz-range-thumb]:size-full [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0",
            !disabled &&
              "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:cursor-grab [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:cursor-grab",
            vertical
              ? "inset-y-0 left-[calc(50%-44px)] h-full w-16 touch-pan-x [direction:ltr] [writing-mode:vertical-lr] [&::-moz-range-thumb]:h-12 [&::-webkit-slider-thumb]:h-12"
              : "inset-x-0 top-[calc(50%-20px)] h-16 w-full touch-pan-y [&::-moz-range-thumb]:w-12 [&::-webkit-slider-thumb]:w-12"
          )}
          onChange={(event) => commit(clamp(Number(event.target.value)), dragging.current)}
          onKeyDown={handleKeyDown}
          onPointerDown={() => {
            dragging.current = true;
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onBlur={release}
        />
      </div>
    );
  }
);
Zipper.displayName = "Zipper";

export { Zipper };
