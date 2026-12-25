import * as React from "react";

import { cn } from "@/lib/utils";

export interface PodiumEntry {
  id: string;
  name: string;
  /** The score, already formatted. */
  value: React.ReactNode;
  /** A picture or initials. It is cropped to a circle. */
  avatar?: React.ReactNode;
  /** A line below the name, such as a title. */
  detail?: React.ReactNode;
}

export interface PodiumProps extends Omit<React.ComponentPropsWithoutRef<"ol">, "children"> {
  /** The best three, first place first. Fewer are fine. */
  entries: PodiumEntry[];
}

const places = [
  { order: "order-2", step: "h-28", delay: "[animation-delay:240ms]" },
  { order: "order-1", step: "h-20", delay: "[animation-delay:120ms]" },
  { order: "order-3", step: "h-14", delay: "" },
] as const;

/**
 * The top three on their steps, first place in the middle. The list itself is
 * in order of rank, so it reads first, second, third.
 */
const Podium = React.forwardRef<HTMLOListElement, PodiumProps>(
  ({ className, entries, ...props }, ref) => (
    <ol
      ref={ref}
      data-slot="podium"
      className={cn("flex w-full max-w-lg items-end justify-center gap-3 sm:gap-6", className)}
      {...props}
    >
      {entries.slice(0, 3).map((entry, index) => {
        const place = places[index] ?? places[2];
        const first = index === 0;
        return (
          <li
            key={entry.id}
            className={cn("flex min-w-0 flex-1 flex-col items-center text-center", place.order)}
          >
            {first ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 20"
                fill="currentColor"
                className="mb-2 w-6 text-amber-500"
              >
                <path d="M2 4.5 7 9l5-8 5 8 5-4.5L20 16H4zM4 17.5h16V20H4z" />
              </svg>
            ) : null}
            {entry.avatar ? (
              <span
                className={cn(
                  "grid shrink-0 place-items-center overflow-hidden rounded-full bg-muted ring-2 ring-border [&>*]:size-full [&>*]:rounded-none [&>img]:object-cover",
                  first ? "size-18 ring-amber-500" : "size-14"
                )}
              >
                {entry.avatar}
              </span>
            ) : null}
            <span className="mt-2 w-full truncate font-medium text-sm">{entry.name}</span>
            {entry.detail ? (
              <span className="mt-0.5 w-full truncate text-muted-foreground text-xs">
                {entry.detail}
              </span>
            ) : null}
            <span className="mt-1 text-lg tabular-nums">{entry.value}</span>
            <span
              className={cn(
                "mt-3 w-full origin-bottom animate-[podium-rise_600ms_cubic-bezier(0.22,1,0.36,1)_both] rounded-t-xl bg-gradient-to-b from-primary/30 to-primary/5 pt-2 font-medium text-2xl text-foreground motion-reduce:animate-none",
                place.step,
                place.delay
              )}
            >
              <span className="sr-only">Place </span>
              {index + 1}
            </span>
          </li>
        );
      })}
    </ol>
  )
);
Podium.displayName = "Podium";

export { Podium };
