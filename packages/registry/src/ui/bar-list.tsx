"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface BarListItem {
  /** Unique name of the row. */
  label: string;
  value: number;
  /** Quiet text after the value, such as a count. */
  detail?: React.ReactNode;
  /** A small icon or logo before the name. */
  icon?: React.ReactNode;
}

export interface BarListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  items: BarListItem[];
  /** A line below the name, a fill behind the row, or a line of dithered dots. */
  variant?: "line" | "fill" | "dither";
  /** What a full bar stands for: the largest value, the sum of all, or a number. */
  scale?: "largest" | "total" | number;
  /** Rows to show before the rest is folded away. */
  limit?: number;
  /** CSS color of the bars. */
  color?: string;
  /** Writes the values. By default each is shown as a share of the total. */
  formatValue?: (value: number, share: number) => string;
}

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

/** A ranking of names with bars, for shares and top lists. Rows keep the order you give them. */
const BarList = React.forwardRef<HTMLDivElement, BarListProps>(
  (
    {
      className,
      style,
      items,
      variant = "line",
      scale = "largest",
      limit,
      color = "var(--primary)",
      formatValue = (_, share) => percent.format(share),
      ...props
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const listId = React.useId();
    const total = items.reduce((sum, item) => sum + item.value, 0);
    const full =
      typeof scale === "number"
        ? scale
        : scale === "total"
          ? total
          : Math.max(0, ...items.map((item) => item.value));
    const hidden = limit === undefined ? 0 : Math.max(0, items.length - limit);
    const shown = open || hidden === 0 ? items : items.slice(0, limit);

    return (
      <div
        ref={ref}
        data-slot="bar-list"
        className={cn("w-full text-sm", className)}
        style={{ "--bar": color, ...style } as React.CSSProperties}
        {...props}
      >
        <ul id={listId} className={cn("grid", variant === "fill" ? "gap-1" : "gap-3.5")}>
          {shown.map((item) => {
            const width = `${full > 0 ? Math.min(100, Math.max(0, (item.value / full) * 100)) : 0}%`;
            const bar =
              "block h-full origin-left animate-[bar-list-grow_700ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none rtl:origin-right";
            return (
              <li
                key={item.label}
                className={cn(
                  "relative flex min-w-0 items-center gap-3",
                  variant === "fill" && "isolate overflow-hidden rounded-md px-2.5 py-2"
                )}
              >
                {variant === "fill" ? (
                  <span aria-hidden="true" className="-z-10 absolute inset-0">
                    <span
                      className={cn(
                        bar,
                        "rounded-md bg-[color-mix(in_oklab,var(--bar)_18%,transparent)]"
                      )}
                      style={{ width }}
                    />
                  </span>
                ) : null}
                {item.icon ? (
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-lg border bg-muted/50 [&_svg]:size-4"
                  >
                    {item.icon}
                  </span>
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="truncate font-medium">{item.label}</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                      {formatValue(item.value, total > 0 ? item.value / total : 0)}
                      {item.detail ? <span className="ms-2 text-xs">{item.detail}</span> : null}
                    </span>
                  </div>
                  {variant === "fill" ? null : (
                    <div
                      aria-hidden="true"
                      className={cn(
                        "mt-2 overflow-hidden",
                        variant === "line"
                          ? "h-1.5 rounded-full bg-[color-mix(in_oklab,var(--bar)_18%,transparent)]"
                          : "h-3 bg-muted"
                      )}
                    >
                      <span
                        className={cn(
                          bar,
                          variant === "line"
                            ? "rounded-full bg-(--bar)"
                            : "bg-[conic-gradient(var(--bar)_25%,transparent_0_50%,var(--bar)_0_75%,transparent_0)] bg-size-[4px_4px] border-(--bar) border-e-4"
                        )}
                        style={{ width }}
                      />
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {hidden > 0 ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen(!open)}
            className="mt-3 inline-flex h-8 cursor-pointer items-center rounded-md px-2 font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {open ? "Show fewer" : `Show ${hidden} more`}
          </button>
        ) : null}
      </div>
    );
  }
);
BarList.displayName = "BarList";

export { BarList };
