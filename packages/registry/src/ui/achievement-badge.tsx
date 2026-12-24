import * as React from "react";

import { cn } from "@/lib/utils";

/** Pixel drawings, one character per pixel: `#` is lit. */
const glyphs = {
  flame: [
    "....#....",
    "...##....",
    "...###.#.",
    ".#.####..",
    ".######..",
    "########.",
    "###..###.",
    ".##...##.",
    "..####...",
  ],
  moon: [
    "...###...",
    "..##.....",
    ".##....#.",
    ".##......",
    ".##..#...",
    ".###...#.",
    "..####.#.",
    "...####..",
    ".........",
  ],
  trophy: [
    "#########",
    "#.#####.#",
    "#.#####.#",
    ".#######.",
    "...###...",
    "....#....",
    "....#....",
    "..#####..",
    ".........",
  ],
  bolt: [
    ".....##..",
    "....##...",
    "...##....",
    "..######.",
    "....##...",
    "...##....",
    "..##.....",
    "..#......",
    ".........",
  ],
  calendar: [
    ".#.....#.",
    "#########",
    "#########",
    "#.......#",
    "#.#.#.#.#",
    "#.......#",
    "#.#.#.#.#",
    "#########",
    ".........",
  ],
  star: [
    "....#....",
    "....#....",
    "...###...",
    "#########",
    ".#######.",
    "..#####..",
    "..#####..",
    ".##...##.",
    ".#.....#.",
  ],
  rocket: [
    "....#....",
    "...###...",
    "..#####..",
    "..##.##..",
    "..#####..",
    ".#######.",
    "##.###.##",
    "#..###..#",
    "....#....",
  ],
  heart: [
    ".##...##.",
    "####.####",
    "#########",
    "#########",
    ".#######.",
    "..#####..",
    "...###...",
    "....#....",
    ".........",
  ],
} as const;

export type AchievementGlyph = keyof typeof glyphs;

export interface AchievementBadgeProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "title" | "children"> {
  title: string;
  /** What it takes to earn it. */
  description?: string;
  /** A drawing by name, or your own as rows of `#` and `.`. */
  glyph: AchievementGlyph | readonly string[];
  tier?: "bronze" | "silver" | "gold" | "accent";
  /** Not earned yet: gray, with a lock. */
  locked?: boolean;
  /** Progress toward a locked badge, from 0 to 1. */
  progress?: number;
}

const tiers = {
  bronze: "[--tier:oklch(0.62_0.12_55)] [--tier-light:oklch(0.82_0.1_65)]",
  silver: "[--tier:oklch(0.62_0.02_260)] [--tier-light:oklch(0.88_0.01_260)]",
  gold: "[--tier:oklch(0.72_0.15_85)] [--tier-light:oklch(0.9_0.13_95)]",
  accent: "[--tier:var(--primary)] [--tier-light:color-mix(in_oklab,var(--primary)_55%,white)]",
} as const;

const HEXAGON = "M50 3 91 26.5v47L50 97 9 73.5v-47z";

/** A medal in pixels, tinted by its tier. A light passes over it on hover. */
const AchievementBadge = React.forwardRef<HTMLDivElement, AchievementBadgeProps>(
  (
    { className, title, description, glyph, tier = "bronze", locked = false, progress, ...props },
    ref
  ) => {
    const id = React.useId();
    const rows: readonly string[] = typeof glyph === "string" ? glyphs[glyph] : glyph;
    const pixels = rows.flatMap((row, y) =>
      Array.from(row)
        .map((character, x) => ({ character, x, y }))
        .filter((dot) => dot.character === "#")
    );
    const columns = Math.max(1, ...rows.map((row) => row.length));
    const pixel = 44 / Math.max(columns, rows.length);
    const left = 50 - (columns * pixel) / 2;
    const top = 50 - (rows.length * pixel) / 2;
    const done = Math.min(1, Math.max(0, progress ?? 0));

    return (
      <div
        ref={ref}
        data-slot="achievement-badge"
        data-locked={locked || undefined}
        className={cn(
          "group/badge relative isolate flex flex-col items-center gap-2 overflow-hidden rounded-xl border p-4 text-center",
          locked
            ? "bg-muted/40 [--tier-light:var(--muted-foreground)] [--tier:var(--muted-foreground)]"
            : cn(
                "bg-[linear-gradient(140deg,color-mix(in_oklab,var(--tier)_28%,var(--card)),var(--card)_75%)]",
                tiers[tier]
              ),
          className
        )}
        {...props}
      >
        {locked ? null : (
          <span
            aria-hidden="true"
            className="-z-10 -skew-x-12 -translate-x-[250%] absolute inset-y-0 start-0 w-1/3 bg-gradient-to-r from-transparent via-foreground/10 to-transparent transition-transform duration-0 group-hover/badge:translate-x-[450%] group-hover/badge:duration-700 motion-reduce:hidden"
          />
        )}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className={cn("size-14", locked && "opacity-45")}
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--tier-light)" }} />
              <stop offset="1" style={{ stopColor: "var(--tier)" }} />
            </linearGradient>
          </defs>
          <path d={HEXAGON} fill={`url(#${id})`} />
          <path d={HEXAGON} fill="oklch(0.2 0.01 270)" transform="translate(10 10) scale(0.8)" />
          <g shapeRendering="crispEdges">
            {pixels.map(({ x, y }) => (
              <rect
                key={`${x}-${y}`}
                x={left + x * pixel}
                y={top + y * pixel}
                width={pixel}
                height={pixel}
                // Flat colors: a gradient would start over in every pixel.
                style={{ fill: y < rows.length / 2 ? "var(--tier-light)" : "var(--tier)" }}
              />
            ))}
          </g>
        </svg>
        <div className="min-w-0">
          <p className={cn("text-balance font-medium text-sm", locked && "text-muted-foreground")}>
            {title}
            {locked ? <span className="sr-only"> (locked)</span> : null}
          </p>
          {description ? (
            <p className="mt-0.5 text-pretty text-muted-foreground text-xs">{description}</p>
          ) : null}
        </div>
        {locked ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="absolute end-2.5 top-2.5 size-4 text-muted-foreground"
          >
            <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
          </svg>
        ) : null}
        {locked && progress !== undefined ? (
          // biome-ignore lint/a11y/useFocusableInteractive: it only reports, there is nothing to operate
          <div
            role="progressbar"
            aria-label={`Progress toward ${title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(done * 100)}
            className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${done * 100}%` }} />
          </div>
        ) : null}
      </div>
    );
  }
);
AchievementBadge.displayName = "AchievementBadge";

export { AchievementBadge };
