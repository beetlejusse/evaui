"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface LeaderboardEntry {
  /** Stable id: rows glide to their new place when the order changes. */
  id: string;
  name: string;
  score: number;
  /** A picture or initials. It is cropped to a circle. */
  avatar?: React.ReactNode;
  /** A line below the name. */
  detail?: React.ReactNode;
  /** Badges right after the name. */
  badges?: React.ReactNode;
  /** Extra figures before the score. Hidden on narrow containers. */
  meta?: React.ReactNode;
  /** Places won (positive) or lost (negative) since last time. */
  change?: number;
  /** Turns the name into a link. */
  href?: string;
}

export interface LeaderboardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {
  /** The rows, in any order. They are ranked by score, highest first. */
  entries: LeaderboardEntry[];
  /** Name of the list for assistive tech. */
  label: string;
  formatScore?: (score: number) => string;
  /** Rank of the first row, for later pages. */
  startRank?: number;
  /** Marks one row as the viewer's own. */
  highlightId?: string;
  /** Show checkboxes and allow this many rows to be picked, for a comparison. */
  selectable?: number;
  /** Ids of the picked rows, when you control them. */
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const useBrowserLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/**
 * A ranked list that keeps itself in order. When scores change, rows glide to
 * their new place; under reduced motion they are simply there. Equal scores
 * share a rank.
 */
const Leaderboard = React.forwardRef<HTMLDivElement, LeaderboardProps>(
  (
    {
      className,
      entries,
      label,
      formatScore = compact.format,
      startRank = 1,
      highlightId,
      selectable = 0,
      selected,
      onSelectedChange,
      ...props
    },
    ref
  ) => {
    const listRef = React.useRef<HTMLOListElement>(null);
    const tops = React.useRef(new Map<string, number>());
    const [inner, setInner] = React.useState<string[]>([]);
    const picked = selected ?? inner;
    const ranked = [...entries].sort((a, b) => b.score - a.score);

    useBrowserLayoutEffect(() => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const next = new Map<string, number>();
      for (const row of listRef.current?.children ?? []) {
        if (!(row instanceof HTMLElement)) continue;
        const id = row.dataset.id ?? "";
        next.set(id, row.offsetTop);
        const before = tops.current.get(id);
        if (still || before === undefined || before === row.offsetTop) continue;
        row.animate(
          [{ transform: `translateY(${before - row.offsetTop}px)` }, { transform: "none" }],
          { duration: 450, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      }
      tops.current = next;
    });

    const toggle = (id: string) => {
      const next = picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id];
      setInner(next);
      onSelectedChange?.(next);
    };

    return (
      <div
        ref={ref}
        data-slot="leaderboard"
        className={cn(
          "@container w-full overflow-hidden rounded-xl border bg-card text-card-foreground",
          className
        )}
        {...props}
      >
        <ol ref={listRef} aria-label={label} className="relative">
          {ranked.map((entry) => {
            const rank = startRank + ranked.findIndex((other) => other.score === entry.score);
            const checked = picked.includes(entry.id);
            const change = entry.change ?? 0;
            return (
              <li
                key={entry.id}
                data-id={entry.id}
                aria-current={entry.id === highlightId ? "true" : undefined}
                className="flex items-center gap-3 bg-card px-4 py-3 transition-colors hover:bg-accent aria-[current]:bg-accent"
              >
                <span className="flex w-10 shrink-0 items-center gap-1 text-lg text-muted-foreground tabular-nums">
                  <span className="sr-only">Rank </span>
                  {rank}
                  {change !== 0 ? (
                    <span
                      className={cn(
                        "font-medium text-xs",
                        change > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"
                      )}
                    >
                      <span aria-hidden="true">
                        {change > 0 ? "↑" : "↓"}
                        {Math.abs(change)}
                      </span>
                      <span className="sr-only">
                        , {change > 0 ? "up" : "down"} {Math.abs(change)}
                      </span>
                    </span>
                  ) : null}
                </span>
                {entry.avatar ? (
                  <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-muted [&>*]:size-full [&>*]:rounded-none [&>img]:object-cover">
                    {entry.avatar}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="flex min-w-0 items-center gap-1.5">
                    {entry.href ? (
                      <a
                        href={entry.href}
                        className="truncate rounded-sm font-medium text-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        {entry.name}
                      </a>
                    ) : (
                      <span className="truncate font-medium text-sm">{entry.name}</span>
                    )}
                    {entry.badges}
                  </span>
                  {entry.detail ? (
                    <span className="block truncate text-muted-foreground text-xs">
                      {entry.detail}
                    </span>
                  ) : null}
                </span>
                {entry.meta ? (
                  <span className="@lg:flex hidden shrink-0 items-center gap-4 text-muted-foreground text-sm">
                    {entry.meta}
                  </span>
                ) : null}
                <span className="min-w-16 shrink-0 text-end font-medium text-lg tabular-nums">
                  {formatScore(entry.score)}
                </span>
                {selectable > 0 ? (
                  <input
                    type="checkbox"
                    aria-label={`Select ${entry.name}`}
                    checked={checked}
                    disabled={!checked && picked.length >= selectable}
                    onChange={() => toggle(entry.id)}
                    className="size-4 shrink-0 cursor-pointer rounded accent-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40"
                  />
                ) : null}
              </li>
            );
          })}
        </ol>
        {entries.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground text-sm">Nobody is ranked yet</p>
        ) : null}
      </div>
    );
  }
);
Leaderboard.displayName = "Leaderboard";

export { Leaderboard };
