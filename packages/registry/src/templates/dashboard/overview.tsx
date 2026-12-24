"use client";

import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import {
  type Figure,
  type Range,
  bestSellers,
  ranges,
  stock,
  summarize,
} from "@/components/dashboard/data";
import { OrdersTable } from "@/components/dashboard/orders-table";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { AreaChart } from "@/components/ui/area-chart";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { Sparkline } from "@/components/ui/sparkline";
import { cn } from "@/lib/utils";

const formats: Record<Figure["style"], Intl.NumberFormatOptions> = {
  money: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  price: { style: "currency", currency: "USD" },
  count: {},
  percent: { style: "percent", minimumFractionDigits: 1 },
};

const dollars = new Intl.NumberFormat("en-US", formats.money);
const shortDollars = new Intl.NumberFormat("en-US", {
  ...formats.money,
  notation: "compact",
  maximumFractionDigits: 1,
});
const change = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  signDisplay: "exceptZero",
});

const panel = "rounded-xl border bg-card p-5 sm:p-6";

function Figures({ figures, compared }: { figures: readonly Figure[]; compared: string }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 xl:grid-cols-4">
      {figures.map((figure) => (
        <li key={figure.name} className="bg-card p-5">
          <h2 className="text-muted-foreground text-sm">{figure.name}</h2>
          <div className="mt-2 flex items-end justify-between gap-4">
            <AnimatedNumber
              value={figure.value}
              format={formats[figure.style]}
              className="font-semibold text-2xl tracking-tight"
            />
            <Sparkline data={figure.trend} className="h-8 w-20" />
          </div>
          <p className="mt-2 text-muted-foreground text-xs">
            <span
              className={cn(
                "font-medium tabular-nums",
                figure.change < 0
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-emerald-700 dark:text-emerald-400"
              )}
            >
              {change.format(figure.change)}
            </span>{" "}
            on {compared}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** The first page of the dashboard. Every figure follows the chosen range. */
export function Overview() {
  const [range, setRange] = React.useState<Range>("month");
  const { points, compared } = ranges.find((entry) => entry.id === range) ??
    ranges[0] ?? {
      points: [],
      compared: "",
    };
  const figures = summarize(points);

  return (
    <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="font-semibold text-2xl tracking-tight">Good morning, Ines</h1>
          <p className="mt-1 text-muted-foreground text-sm">
            Fourteen orders to pack before the courier comes at three.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SegmentedControl
            aria-label="Period"
            value={range}
            onValueChange={(value) => setRange(value as Range)}
          >
            {ranges.map((entry) => (
              <SegmentedControlItem key={entry.id} value={entry.id}>
                {entry.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
          <Button variant="outline" size="icon" aria-label="Download as CSV">
            <HugeiconsIcon icon={Download01Icon} strokeWidth={2} />
          </Button>
        </div>
      </div>

      <Figures figures={figures} compared={compared} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="sales-title" className={panel}>
          <h2 id="sales-title" className="font-medium">
            Sales
          </h2>
          <p className="mt-0.5 mb-5 text-muted-foreground text-sm">Compared with {compared}</p>
          <AreaChart
            key={range}
            label="Sales by period"
            data={points}
            x="label"
            series={[
              { key: "current", label: "This period" },
              { key: "previous", label: "Before", color: "var(--muted-foreground)" },
            ]}
            height={280}
            formatValue={dollars.format}
            formatTick={shortDollars.format}
            className="[--chart-surface:var(--card)]"
          />
        </section>

        <section aria-labelledby="coffee-title" className={cn(panel, "flex flex-col")}>
          <h2 id="coffee-title" className="font-medium">
            What people drink
          </h2>
          <p className="mt-0.5 text-muted-foreground text-sm">Share of bags sold</p>
          <ol className="mt-6 flex flex-1 flex-col justify-between gap-5">
            {bestSellers.map((item) => (
              <li key={item.name}>
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="min-w-0 truncate">
                    {item.name} <span className="text-muted-foreground">{item.kind}</span>
                  </span>
                  <span className="tabular-nums">{Math.round(item.share * 100)}%</span>
                </div>
                <span
                  aria-hidden="true"
                  className="mt-2 block h-1.5 rounded-full bg-primary"
                  style={{ width: `${(item.share / 0.31) * 100}%`, opacity: 0.35 + item.share * 2 }}
                />
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="orders-title" className="rounded-xl border bg-card">
          <OrdersTable titleId="orders-title" />
        </section>

        <section aria-labelledby="stock-title" className={panel}>
          <h2 id="stock-title" className="font-medium">
            Roast these next
          </h2>
          <ul className="mt-5 space-y-6">
            {stock.map((item) => (
              <li key={item.name} className="text-sm">
                <div className="flex justify-between gap-4">
                  <span>{item.name}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {item.left} of {item.full} kg
                  </span>
                </div>
                <Progress
                  value={(item.left / item.full) * 100}
                  aria-label={`${item.name}, stock left`}
                  className="mt-2.5 h-1.5"
                />
                <p className="mt-2 text-muted-foreground text-xs">{item.note}</p>
              </li>
            ))}
          </ul>
          <Button className="mt-6 w-full" variant="secondary">
            Plan a roast
          </Button>
        </section>
      </div>
    </main>
  );
}
