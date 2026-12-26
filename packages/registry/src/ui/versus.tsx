import * as React from "react";

import { cn } from "@/lib/utils";

export interface VersusSide {
  name: string;
  /** A picture or initials. It is cropped to a circle. */
  avatar?: React.ReactNode;
  detail?: React.ReactNode;
}

export interface VersusMetric {
  label: string;
  a: number;
  b: number;
  /** The smaller number wins, as for response times. */
  lowerIsBetter?: boolean;
  format?: (value: number) => string;
}

export interface VersusProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  a: VersusSide;
  b: VersusSide;
  metrics: VersusMetric[];
}

const plain = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

function winner({ a, b, lowerIsBetter }: VersusMetric) {
  if (a === b) return null;
  return a > b !== Boolean(lowerIsBetter) ? "a" : "b";
}

/**
 * Two sides, compared number by number. Bars grow outward from the middle, and
 * the better value stands out in weight as well as color.
 */
const Versus = React.forwardRef<HTMLDivElement, VersusProps>(
  ({ className, a, b, metrics, ...props }, ref) => {
    const wins = (side: "a" | "b") => metrics.filter((metric) => winner(metric) === side).length;

    const person = (side: VersusSide, score: number, end: boolean) => (
      <th scope="col" className="w-[37%] pb-5 font-normal @sm:w-[42%]">
        <span
          className={cn(
            "flex gap-x-3 gap-y-2 @max-sm:flex-col @sm:items-center",
            end && "@max-sm:items-end @sm:flex-row-reverse"
          )}
        >
          {side.avatar ? (
            <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-muted [&>*]:size-full [&>*]:rounded-none [&>img]:object-cover">
              {side.avatar}
            </span>
          ) : null}
          <span
            className={cn("min-w-0 @max-sm:w-full @sm:flex-1", end ? "text-end" : "text-start")}
          >
            <span className="block truncate font-medium">{side.name}</span>
            <span className="block text-muted-foreground text-xs">
              {side.detail ?? `${score} of ${metrics.length} ahead`}
            </span>
          </span>
        </span>
      </th>
    );

    const cell = (metric: VersusMetric, side: "a" | "b") => {
      const value = metric[side];
      const best = winner(metric) === side;
      const most = Math.max(Math.abs(metric.a), Math.abs(metric.b));
      const text = (metric.format ?? plain.format)(value);
      return (
        <td className="py-2.5 align-middle">
          <span
            className={cn("flex items-center gap-2 @sm:gap-3", side === "a" && "flex-row-reverse")}
          >
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <span
                className={cn(
                  "block h-full rounded-full",
                  best ? "bg-primary" : "bg-muted-foreground/40",
                  side === "a" && "ms-auto"
                )}
                style={{ width: `${most > 0 ? (Math.abs(value) / most) * 100 : 0}%` }}
              />
            </span>
            <span
              className={cn(
                "min-w-10 tabular-nums @sm:min-w-14",
                side === "a" ? "text-start" : "text-end",
                best ? "font-semibold text-foreground" : "text-muted-foreground"
              )}
            >
              {text}
              {best ? <span className="sr-only"> (ahead)</span> : null}
            </span>
          </span>
        </td>
      );
    };

    return (
      <div
        ref={ref}
        data-slot="versus"
        className={cn("@container w-full text-sm", className)}
        {...props}
      >
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">
            {a.name} compared with {b.name}
          </caption>
          <thead>
            <tr>
              {person(a, wins("a"), false)}
              <td className="pb-5 text-center font-medium text-muted-foreground text-xs">vs</td>
              {person(b, wins("b"), true)}
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric) => (
              <tr key={metric.label} className="border-t">
                {cell(metric, "a")}
                <th
                  scope="row"
                  className="px-1 text-center font-normal text-muted-foreground text-xs"
                >
                  {metric.label}
                </th>
                {cell(metric, "b")}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
);
Versus.displayName = "Versus";

export { Versus };
