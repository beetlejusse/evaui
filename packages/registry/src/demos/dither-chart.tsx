"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { DitherChart } from "@/components/ui/dither-chart";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

import { panel } from "./scene";
import type { DemoMap } from "./types";

const daily = [
  104, 78, 52, 0, 118, 127, 117, 108, 42, 338, 216, 402, 113, 104, 36, 86, 66, 37, 99, 165, 226, 55,
  85, 47, 23, 71, 4, 38, 108, 98,
].map((value, index) => ({
  label: index < 6 ? `Nov ${index + 25}` : `Dec ${index - 5}`,
  value: value * 1_000_000,
}));

let sum = 0;
const running = daily.map(({ label, value }) => {
  sum += value;
  return { label, value: sum };
});

const weekdays = [
  { label: "Mon", value: 51 },
  { label: "Tue", value: 67 },
  { label: "Wed", value: 48 },
  { label: "Thu", value: 57 },
  { label: "Fri", value: 51 },
  { label: "Sat", value: 47 },
  { label: "Sun", value: 88 },
];

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 });
const total = daily.reduce((all, day) => all + day.value, 0);

function DitherChartDemo() {
  return (
    <div className={cn(panel, "max-w-3xl p-5 sm:p-6")}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="text-muted-foreground text-sm">Tokens, last 30 days</p>
          <p className="mt-1 font-semibold text-3xl tabular-nums tracking-tight">
            {compact.format(total)}
          </p>
        </div>
        <p className="text-muted-foreground text-sm">
          {compact.format(total / daily.length)} on an average day
        </p>
      </div>
      <DitherChart label="Tokens per day" data={daily} />
    </div>
  );
}

function DitherChartVariantsDemo() {
  const [variant, setVariant] = React.useState<"bar" | "area" | "line">("area");
  return (
    <div className={cn(panel, "max-w-3xl p-5 sm:p-6")}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-semibold">Tokens so far</p>
          <p className="text-muted-foreground text-sm">Since 25 November</p>
        </div>
        <SegmentedControl
          aria-label="Chart type"
          value={variant}
          onValueChange={(next) => setVariant(next as typeof variant)}
        >
          <SegmentedControlItem value="area">Area</SegmentedControlItem>
          <SegmentedControlItem value="line">Line</SegmentedControlItem>
          <SegmentedControlItem value="bar">Bars</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <DitherChart label="Tokens so far" variant={variant} data={running} color="var(--chart-2)" />
    </div>
  );
}

function DitherChartCompactDemo() {
  return (
    <div className={cn(panel, "max-w-sm p-5")}>
      <p className="text-muted-foreground text-sm">Time with your agents</p>
      <p className="mt-1 mb-5 font-semibold text-2xl tracking-tight">Longest on Sundays</p>
      <DitherChart
        label="Average minutes per weekday"
        data={weekdays}
        height={150}
        cell={3}
        ticks={0}
        color="var(--chart-4)"
        formatValue={(value) => `${value} min`}
      />
    </div>
  );
}

const demos: DemoMap = {
  "dither-chart": DitherChartDemo,
  "dither-chart-variants": DitherChartVariantsDemo,
  "dither-chart-compact": DitherChartCompactDemo,
};

export default demos;
