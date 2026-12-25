"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface PixelFlameProps extends React.ComponentPropsWithoutRef<"canvas"> {
  /** Pixels across. More pixels make a finer flame. */
  columns?: number;
  /** Pixels from the base to the top of the canvas. */
  rows?: number;
  /** How high the flame reaches, from 0 (embers) to 1 (a full blaze). */
  intensity?: number;
  /** CSS color of the outer flame. The heart is a lighter mix of it. */
  color?: string;
  /** CSS color of the hottest pixels. */
  coreColor?: string;
  /** Frames per second. Low numbers feel more like pixel art. */
  fps?: number;
  /** Hold the current frame. */
  paused?: boolean;
}

/** Ordered 4×4 thresholds: they decide which pixels of a shade are lit. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
/** Canvas pixels per flame pixel, one of which is the gap. */
const CELL = 8;

/**
 * A small fire simulated on a grid and drawn with ordered dithering.
 *
 * Heat starts along the base, drifts upward and cools. It stops while it is off
 * screen, and under reduced motion it shows one still flame. Decorative: hidden
 * from assistive tech. Size it with a width class.
 */
const PixelFlame = React.forwardRef<HTMLCanvasElement, PixelFlameProps>(
  (
    {
      className,
      style,
      columns = 21,
      rows = 27,
      intensity = 0.8,
      color = "var(--primary)",
      coreColor = "oklch(0.97 0.05 90)",
      fps = 14,
      paused = false,
      ...props
    },
    forwardedRef
  ) => {
    const ref = React.useRef<HTMLCanvasElement>(null);
    React.useImperativeHandle(forwardedRef, () => ref.current as HTMLCanvasElement);
    const heatRef = React.useRef<Float32Array | null>(null);

    React.useEffect(() => {
      const canvas = ref.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context) return;

      const cells = columns * rows;
      const fresh = heatRef.current?.length !== cells;
      let heat = fresh || !heatRef.current ? new Float32Array(cells) : heatRef.current;
      const strength = Math.min(1, Math.max(0, intensity));

      const step = () => {
        const next = new Float32Array(cells);
        const at = (x: number, y: number) =>
          x < 0 || x >= columns ? 0 : (heat[y * columns + x] ?? 0);
        for (let x = 0; x < columns; x++) {
          const fromCenter = Math.abs((x + 0.5) / columns - 0.5) * 2;
          const base = Math.max(0, 1 - fromCenter ** 2 * 1.15);
          next[(rows - 1) * columns + x] = base * (0.75 + Math.random() * 0.35);
        }
        const cooling = (1.5 - strength) / rows;
        for (let y = 0; y < rows - 1; y++) {
          for (let x = 0; x < columns; x++) {
            const from = x + Math.round((Math.random() - 0.5) * 1.6);
            const below = (at(from - 1, y + 1) + at(from, y + 1) * 3 + at(from + 1, y + 1)) / 5;
            next[y * columns + x] = Math.max(0, below - Math.random() * cooling * 2);
          }
        }
        heat = next;
        heatRef.current = next;
      };

      const draw = () => {
        const edge = getComputedStyle(canvas).color;
        context.clearRect(0, 0, canvas.width, canvas.height);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < columns; x++) {
            const value = heat[y * columns + x] ?? 0;
            const threshold = BAYER[(y % 4) * 4 + (x % 4)] ?? 0.5;
            if (value < 0.06 + threshold * 0.3) continue;
            const shade = value + (threshold - 0.5) * 0.3;
            context.fillStyle = edge;
            if (shade > 0.68) context.fillStyle = coreColor;
            // A browser without color-mix ignores this and keeps the edge color.
            else if (shade > 0.46) context.fillStyle = `color-mix(in oklab, ${edge} 50%, white)`;
            context.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1);
          }
        }
      };

      if (fresh) for (let i = 0; i < rows * 2; i++) step();
      draw();

      const theme = new MutationObserver(draw);
      theme.observe(document.documentElement, { attributes: true });

      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let visible = false;
      let frame = 0;
      let last = 0;
      const loop = (time: number) => {
        frame = requestAnimationFrame(loop);
        if (time - last < 1000 / fps) return;
        last = time;
        step();
        draw();
      };
      const update = () => {
        cancelAnimationFrame(frame);
        if (visible && !paused && !motion.matches) frame = requestAnimationFrame(loop);
      };
      const observer = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        update();
      });
      observer.observe(canvas);
      motion.addEventListener("change", update);
      return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        theme.disconnect();
        motion.removeEventListener("change", update);
      };
    }, [columns, rows, intensity, coreColor, fps, paused]);

    return (
      // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex cannot take focus
      <canvas
        ref={ref}
        aria-hidden="true"
        data-slot="pixel-flame"
        width={columns * CELL}
        height={rows * CELL}
        className={cn("block h-auto w-24", className)}
        style={{ color, ...style }}
        {...props}
      />
    );
  }
);
PixelFlame.displayName = "PixelFlame";

export { PixelFlame };
