"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface DitherChartPoint {
  /** Name of the position on the x axis. Unique within the chart. */
  label: string;
  /** Zero or more. Negative values are drawn as zero. */
  value: number;
}

export interface DitherChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** The values, in order. */
  data: DitherChartPoint[];
  /** Columns, a filled area, or the line alone. */
  variant?: "bar" | "area" | "line";
  /** Name of the chart for assistive tech, and caption of the hidden table. */
  label: string;
  /** Height of the plot in pixels, without the labels below it. */
  height?: number;
  /** CSS color of the dots. */
  color?: string;
  /** Size of one dot and its gap, in pixels. */
  cell?: number;
  /** About how many steps the value axis has. Zero hides the axis. */
  ticks?: number;
  /** Draw the highest value solid. */
  highlightPeak?: boolean;
  /** Writes the values in the axis, the tooltip and the table. */
  formatValue?: (value: number) => string;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** A round step that splits `max` into about `count` parts. */
function niceStep(max: number, count: number) {
  const rough = max / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(rough));
  const unit = rough / power;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * power;
}

/**
 * A chart made of dots that thin out toward the baseline.
 *
 * Move over it, or focus it and use the arrow keys, to read one value at a
 * time. The values are also there as a table for screen readers. The columns
 * rise once when the chart comes into view, and are simply there under reduced
 * motion.
 */
const DitherChart = React.forwardRef<HTMLDivElement, DitherChartProps>(
  (
    {
      className,
      style,
      data,
      variant = "bar",
      label,
      height = 220,
      color = "var(--chart-1)",
      cell = 4,
      ticks = 4,
      highlightPeak = true,
      formatValue = compact.format,
      ...props
    },
    ref
  ) => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const progress = React.useRef(0);
    const [width, setWidth] = React.useState(0);
    const [active, setActive] = React.useState<number | null>(null);

    const largest = Math.max(0, ...data.map((point) => point.value));
    const step = largest > 0 ? niceStep(largest, ticks || 4) : 1;
    const top = largest > 0 ? Math.ceil(largest / step - 1e-9) * step : 1;
    const peak = highlightPeak ? data.findIndex((point) => point.value === largest) : -1;
    const steps =
      ticks > 0 ? Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) : [];

    const draw = React.useCallback(() => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context || width === 0 || data.length === 0) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = getComputedStyle(canvas).color;

      const columns = Math.floor(width / cell);
      const rows = Math.floor(height / cell);
      const slot = columns / data.length;
      const value = (index: number) => Math.max(0, data[index]?.value ?? 0);
      let previous: number | null = null;

      for (let column = 0; column < columns; column++) {
        let index: number;
        let amount: number;
        if (variant === "bar") {
          index = Math.min(data.length - 1, Math.floor(column / slot));
          const gap = slot >= 3 ? Math.max(1, Math.round(slot * 0.16)) : 0;
          if (column - Math.floor(index * slot) >= Math.floor(slot) - gap && gap > 0) continue;
          amount = value(index);
        } else {
          const at = data.length > 1 ? (column / Math.max(1, columns - 1)) * (data.length - 1) : 0;
          const before = Math.floor(at);
          index = Math.round(at);
          amount =
            value(before) +
            (value(Math.min(before + 1, data.length - 1)) - value(before)) * (at - before);
        }
        // Columns on the left start first.
        const local = Math.min(1, Math.max(0, progress.current * 1.6 - (column / columns) * 0.6));
        const filled = (amount / top) * rows * (1 - (1 - local) ** 3);
        const tall = amount > 0 ? Math.max(1, Math.round(filled)) : 0;
        const solid = index === active || (variant === "bar" && active === null && index === peak);

        for (let row = 0; row < tall; row++) {
          const depth = (tall - 1 - row) / Math.max(1, rows);
          const crest = row === tall - 1;
          let lit: boolean;
          if (variant === "line") {
            // Reach down to the previous column, so steep parts stay connected.
            const reach = previous === null ? 1 : Math.max(1, Math.abs(tall - previous));
            lit = (previous === null || tall >= previous) && row >= tall - reach;
          } else {
            const threshold = BAYER[(row % 4) * 4 + (column % 4)] ?? 0.5;
            lit = crest || solid || threshold < 0.62 - depth * 0.55;
          }
          if (!lit) continue;
          context.globalAlpha = crest || solid || variant === "line" ? 1 : 0.8;
          context.fillRect(column * cell, height - (row + 1) * cell, cell - 1, cell - 1);
        }
        if (variant === "line" && previous !== null && tall < previous) {
          for (let row = Math.max(0, tall - 1); row < previous; row++) {
            context.fillRect(column * cell, height - (row + 1) * cell, cell - 1, cell - 1);
          }
        }
        previous = tall;
      }
      context.globalAlpha = 1;
    }, [active, cell, data, height, peak, top, variant, width]);

    const drawRef = React.useRef(draw);
    React.useEffect(() => {
      drawRef.current = draw;
      draw();
    }, [draw]);

    React.useEffect(() => {
      const canvas = canvasRef.current;
      const plot = canvas?.parentElement;
      if (!canvas || !plot) return;
      const resize = new ResizeObserver(() => setWidth(plot.clientWidth));
      resize.observe(plot);
      const theme = new MutationObserver(() => drawRef.current());
      theme.observe(document.documentElement, { attributes: true });

      let frame = 0;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            progress.current = 1;
            drawRef.current();
            return;
          }
          let start = 0;
          const grow = (time: number) => {
            start ||= time;
            progress.current = Math.min(1, (time - start) / 900);
            drawRef.current();
            if (progress.current < 1) frame = requestAnimationFrame(grow);
          };
          frame = requestAnimationFrame(grow);
        },
        { threshold: 0.25 }
      );
      observer.observe(plot);
      return () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        theme.disconnect();
        observer.disconnect();
      };
    }, []);

    const last = data.length - 1;
    const position = (index: number) =>
      variant === "bar"
        ? ((index + 0.5) / data.length) * 100
        : last > 0
          ? (index / last) * 100
          : 50;
    const every = Math.max(
      1,
      Math.ceil(data.length / Math.max(2, Math.floor((width || 480) / 72)))
    );
    const current = active === null ? undefined : data[active];

    const onKeyDown = (event: React.KeyboardEvent) => {
      const from = active ?? (event.key === "ArrowLeft" ? data.length : -1);
      const next = {
        ArrowRight: Math.min(last, from + 1),
        ArrowLeft: Math.max(0, from - 1),
        Home: 0,
        End: last,
      }[event.key];
      if (event.key === "Escape") setActive(null);
      if (next === undefined || last < 0) return;
      event.preventDefault();
      setActive(next);
    };

    return (
      <div
        ref={ref}
        data-slot="dither-chart"
        className={cn("w-full text-muted-foreground text-xs", className)}
        style={style}
        {...props}
      >
        <div className="flex">
          {steps.length > 0 ? (
            <div
              aria-hidden="true"
              className="relative me-2 shrink-0 tabular-nums"
              style={{ height }}
            >
              {/* Holds the width of the longest label. */}
              <span className="invisible">
                {steps.map(formatValue).reduce((a, b) => (b.length > a.length ? b : a), "")}
              </span>
              {steps.map((tick) => (
                <span
                  key={tick}
                  className="absolute end-0 translate-y-1/2 leading-none"
                  style={{ bottom: `${(tick / top) * 100}%` }}
                >
                  {formatValue(tick)}
                </span>
              ))}
            </div>
          ) : null}

          <div
            role="slider"
            tabIndex={data.length > 0 ? 0 : -1}
            aria-label={`${label}, read values`}
            aria-valuemin={0}
            aria-valuemax={Math.max(0, last)}
            aria-valuenow={active ?? 0}
            aria-valuetext={
              current ? `${current.label}: ${formatValue(current.value)}` : "Use the arrow keys"
            }
            className="relative min-w-0 flex-1 touch-pan-y rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            style={{ height }}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            onPointerLeave={() => setActive(null)}
            onPointerMove={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              const share = Math.min(0.9999, Math.max(0, (event.clientX - box.left) / box.width));
              if (last < 0) return;
              setActive(
                variant === "bar" ? Math.floor(share * data.length) : Math.round(share * last)
              );
            }}
          >
            {steps.map((tick) => (
              <span
                key={tick}
                aria-hidden="true"
                className="absolute inset-x-0 border-border border-t border-dashed"
                style={{ bottom: `${(tick / top) * 100}%` }}
              />
            ))}
            {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex cannot take focus */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 size-full"
              style={{ color }}
            />
            {data.length === 0 ? (
              <span className="absolute inset-0 grid place-items-center text-sm">
                No data to show yet
              </span>
            ) : null}
            {current && active !== null ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-md border bg-popover px-2.5 py-1.5 text-popover-foreground shadow-md"
                style={{
                  left: `${position(active)}%`,
                  transform: `translate(-${position(active)}%, -50%)`,
                }}
              >
                <span className="text-muted-foreground">{current.label}</span>{" "}
                <span className="font-medium tabular-nums">{formatValue(current.value)}</span>
              </span>
            ) : null}
          </div>
        </div>

        <div aria-hidden="true" className="flex">
          {steps.length > 0 ? (
            <span className="invisible me-2 h-0 shrink-0 tabular-nums">
              {steps.map(formatValue).reduce((a, b) => (b.length > a.length ? b : a), "")}
            </span>
          ) : null}
          <div className="relative mt-2 h-4 min-w-0 flex-1">
            {data.map((point, index) =>
              index % every === 0 ? (
                <span
                  key={point.label}
                  className="absolute whitespace-nowrap leading-4"
                  style={{
                    left: `${position(index)}%`,
                    transform: `translateX(-${variant === "bar" ? 50 : position(index)}%)`,
                  }}
                >
                  {point.label}
                </span>
              ) : null
            )}
          </div>
        </div>

        <table className="sr-only">
          <caption>{label}</caption>
          <tbody>
            {data.map((point) => (
              <tr key={point.label}>
                <th scope="row">{point.label}</th>
                <td>{formatValue(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
);
DitherChart.displayName = "DitherChart";

export { DitherChart };
