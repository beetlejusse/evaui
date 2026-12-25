"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ActivityFeedItem {
  /** Stable id. An item with a new id slides in. */
  id: string;
  /** What happened. Wrap the parts that matter in `strong`. */
  content: React.ReactNode;
  /** When, as people say it: "2 min ago". */
  time: string;
  /** The exact moment, for machines: an ISO date. */
  dateTime?: string;
  /** A picture or initials. It is cropped to a circle. */
  avatar?: React.ReactNode;
  /** An icon or badge at the end of the row. */
  icon?: React.ReactNode;
}

export interface ActivityFeedProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The events, newest first. */
  items: ActivityFeedItem[];
  /** Name of the feed for assistive tech. */
  label: string;
  /** Read new events aloud. Leave off for busy feeds. */
  announce?: boolean;
  /** Shown when there are no events. */
  empty?: React.ReactNode;
}

/**
 * Who did what, newest first. Events that arrive later open their own space at
 * the top; the ones that were there from the start do not animate.
 */
const ActivityFeed = React.forwardRef<HTMLDivElement, ActivityFeedProps>(
  (
    { className, items, label, announce = false, empty = "Nothing has happened yet", ...props },
    ref
  ) => {
    const [initial] = React.useState(() => new Set(items.map((item) => item.id)));
    return (
      <div ref={ref} data-slot="activity-feed" className={cn("w-full", className)} {...props}>
        <ol
          aria-label={label}
          aria-live={announce ? "polite" : undefined}
          aria-relevant={announce ? "additions" : undefined}
        >
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                "grid grid-rows-[1fr]",
                !initial.has(item.id) &&
                  "animate-[activity-feed-open_450ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none"
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="flex items-start gap-3 py-2.5">
                  {item.avatar ? (
                    <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-muted [&>*]:size-full [&>*]:rounded-none [&>img]:object-cover">
                      {item.avatar}
                    </span>
                  ) : null}
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="text-pretty text-muted-foreground [&_a]:font-medium [&_a]:text-foreground [&_strong]:font-medium [&_strong]:text-foreground">
                      {item.content}
                    </p>
                    <time dateTime={item.dateTime} className="text-muted-foreground text-xs">
                      {item.time}
                    </time>
                  </div>
                  {item.icon ? (
                    <span aria-hidden="true" className="shrink-0 pt-0.5 [&_svg]:size-5">
                      {item.icon}
                    </span>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ol>
        {items.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground text-sm">{empty}</p>
        ) : null}
      </div>
    );
  }
);
ActivityFeed.displayName = "ActivityFeed";

export { ActivityFeed };
