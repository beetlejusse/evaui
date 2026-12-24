"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ActivityDay {
  /** The day as `YYYY-MM-DD`. */
  date: string;
  value: number;
}

export interface ActivityCalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** The days with activity, in any order. Days that are missing count as zero. */
  data: ActivityDay[];
  /** Name of the calendar for assistive tech. */
  label: string;
  /** Weeks to show, ending with the week of `endDate`. */
  weeks?: number;
  /** Last day as `YYYY-MM-DD`. Defaults to the latest day in the data. */
  endDate?: string;
  /** 0 starts weeks on Sunday, 1 on Monday. */
  weekStartsOn?: 0 | 1;
  /** Solid squares, or dots that grow denser. */
  variant?: "solid" | "dither";
  /** CSS color of the busiest days. */
  color?: string;
  /** Writes a value: "12 commits". */
  formatValue?: (value: number) => string;
}

const DAY = 86_400_000;
const LEVELS = [0, 1, 2, 3, 4] as const;
type Level = (typeof LEVELS)[number];

const parse = (date: string) => Date.parse(`${date}T00:00:00Z`);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const utc = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });
const monthName = utc({ month: "short" });
const dayName = utc({ weekday: "short" });
const fullDate = utc({ weekday: "short", month: "short", day: "numeric", year: "numeric" });

function fill(level: Level, variant: "solid" | "dither"): React.CSSProperties {
  if (level === 0) return { backgroundColor: "var(--muted)" };
  if (variant === "solid" || level === 4) {
    const share = [0, 30, 52, 76, 100][level];
    return { backgroundColor: `color-mix(in oklab, var(--heat) ${share}%, var(--muted))` };
  }
  const [dot, tile] = level === 1 ? [1, 3] : level === 2 ? [1, 2] : [2, 3];
  return {
    backgroundColor: "var(--muted)",
    backgroundImage: `conic-gradient(from -90deg at ${dot}px ${dot}px, var(--heat) 25%, transparent 0)`,
    backgroundSize: `${tile}px ${tile}px`,
  };
}

/**
 * A year of activity, one square per day. Levels follow the quartiles of the
 * active days, so one extreme day does not wash out the rest.
 *
 * It is one tab stop: the arrow keys move from day to day, and the line below
 * reads the day under the pointer or the focus.
 */
const ActivityCalendar = React.forwardRef<HTMLDivElement, ActivityCalendarProps>(
  (
    {
      className,
      style,
      data,
      label,
      weeks = 53,
      endDate,
      weekStartsOn = 1,
      variant = "solid",
      color = "var(--primary)",
      formatValue = (value) => value.toLocaleString("en-US"),
      ...props
    },
    ref
  ) => {
    const gridRef = React.useRef<HTMLTableElement>(null);
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const values = new Map(data.map((day) => [day.date, day.value]));
    const lastDate = endDate ?? data.reduce((max, day) => (day.date > max ? day.date : max), "");
    const end = lastDate ? parse(lastDate) : 0;
    const lastWeekday = (new Date(end).getUTCDay() - weekStartsOn + 7) % 7;
    const start = end - lastWeekday * DAY - (weeks - 1) * 7 * DAY;

    const [focused, setFocused] = React.useState<string | null>(null);
    const [hovered, setHovered] = React.useState<string | null>(null);
    const current = hovered ?? focused;
    const tabStop = focused ?? lastDate;

    const sorted = data
      .filter((day) => day.value > 0)
      .map((day) => day.value)
      .sort((x, y) => x - y);
    const quartile = (share: number) => sorted[Math.floor((sorted.length - 1) * share)] ?? 0;
    const limits = [quartile(0.25), quartile(0.5), quartile(0.75)];
    const levelOf = (value: number): Level =>
      value <= 0 ? 0 : ((1 + limits.filter((limit) => value > limit).length) as Level);

    // On narrow screens the latest weeks are the ones to see first.
    React.useEffect(() => {
      const scroller = scrollRef.current;
      if (scroller) scroller.scrollLeft = scroller.scrollWidth;
    }, []);

    if (!lastDate) {
      return (
        <div
          ref={ref}
          data-slot="activity-calendar"
          className={cn("py-10 text-center text-muted-foreground text-sm", className)}
          style={style}
          {...props}
        >
          No activity to show yet
        </div>
      );
    }

    const months = Array.from({ length: weeks }, (_, week) => {
      const first = start + week * 7 * DAY;
      const month = new Date(first).getUTCMonth();
      const changed = week === 0 || new Date(first - 7 * DAY).getUTCMonth() !== month;
      return { key: iso(first), name: changed ? monthName.format(first) : null };
    });
    // Drop the first name when the next one would run into it.
    if (months[0]?.name && (months[1]?.name || months[2]?.name)) months[0].name = null;

    const move = (event: React.KeyboardEvent, time: number) => {
      const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key];
      let next = step === undefined ? undefined : time + step * DAY;
      if (event.key === "Home") next = start;
      if (event.key === "End") next = end;
      if (next === undefined) return;
      event.preventDefault();
      if (next < start || next > end) return;
      gridRef.current?.querySelector<HTMLElement>(`[data-date="${iso(next)}"]`)?.focus();
    };

    const total = data.reduce(
      (sum, day) => (parse(day.date) >= start && parse(day.date) <= end ? sum + day.value : sum),
      0
    );

    return (
      <div
        ref={ref}
        data-slot="activity-calendar"
        className={cn("w-full text-muted-foreground text-xs", className)}
        style={{ "--heat": color, ...style } as React.CSSProperties}
        {...props}
      >
        <div ref={scrollRef} className="overflow-x-auto p-1">
          <table
            ref={gridRef}
            role="grid"
            aria-label={label}
            className="border-separate border-spacing-[3px]"
          >
            <thead aria-hidden="true">
              <tr>
                <td />
                {months.map((month) => (
                  <td key={month.key} className="relative h-5 min-w-[11px]">
                    {month.name ? (
                      <span className="absolute start-0 top-0 whitespace-nowrap">{month.name}</span>
                    ) : null}
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 7 }, (_, row) => {
                const rowStart = start + row * DAY;
                const weekday = dayName.format(rowStart);
                return (
                  <tr key={weekday}>
                    <th scope="row" className="h-[11px] pe-2 text-start font-normal leading-[11px]">
                      <span className={row % 2 === 1 ? "sr-only" : undefined}>{weekday}</span>
                    </th>
                    {months.map((month, week) => {
                      const time = rowStart + week * 7 * DAY;
                      if (time > end) return <td key={month.key} />;
                      const date = iso(time);
                      const value = values.get(date) ?? 0;
                      return (
                        <td
                          key={month.key}
                          data-date={date}
                          tabIndex={date === tabStop ? 0 : -1}
                          aria-label={`${fullDate.format(time)}: ${formatValue(value)}`}
                          className="size-[11px] rounded-[2px] outline-none hover:outline-2 hover:outline-foreground/60 focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-1"
                          style={fill(levelOf(value), variant)}
                          onFocus={() => setFocused(date)}
                          onPointerEnter={() => setHovered(date)}
                          onPointerLeave={() => setHovered(null)}
                          onKeyDown={(event) => move(event, time)}
                        />
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="tabular-nums">
            <span className="font-medium text-foreground">
              {formatValue(current ? (values.get(current) ?? 0) : total)}
            </span>{" "}
            {current ? `on ${fullDate.format(parse(current))}` : `in the last ${weeks} weeks`}
          </p>
          <div aria-hidden="true" className="flex items-center gap-[3px]">
            <span className="me-1">Less</span>
            {LEVELS.map((level) => (
              <span
                key={level}
                className="size-[11px] rounded-[2px]"
                style={fill(level, variant)}
              />
            ))}
            <span className="ms-1">More</span>
          </div>
        </div>
      </div>
    );
  }
);
ActivityCalendar.displayName = "ActivityCalendar";

export { ActivityCalendar };
