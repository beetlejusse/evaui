"use client";

import * as React from "react";

import { DitherChart } from "@/components/ui/dither-chart";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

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

function DitherChartDemo() {
  return <DitherChart label="Tokens per day" data={daily} className="max-w-3xl" />;
}

function DitherChartVariantsDemo() {
  const [variant, setVariant] = React.useState<"bar" | "area" | "line">("area");
  return (
    <div className="flex w-full max-w-3xl flex-col items-start gap-6">
      <SegmentedControl
        aria-label="Chart type"
        value={variant}
        onValueChange={(next) => setVariant(next as typeof variant)}
      >
        <SegmentedControlItem value="area">Area</SegmentedControlItem>
        <SegmentedControlItem value="line">Line</SegmentedControlItem>
        <SegmentedControlItem value="bar">Bars</SegmentedControlItem>
      </SegmentedControl>
      <DitherChart label="Tokens so far" variant={variant} data={running} color="var(--chart-2)" />
    </div>
  );
}

function DitherChartCompactDemo() {
  return (
    <DitherChart
      label="Average minutes per weekday"
      data={weekdays}
      height={150}
      cell={3}
      ticks={0}
      color="var(--chart-4)"
      formatValue={(value) => `${value} min`}
      className="max-w-sm"
    />
  );
}

const demos: DemoMap = {
  "dither-chart": DitherChartDemo,
  "dither-chart-variants": DitherChartVariantsDemo,
  "dither-chart-compact": DitherChartCompactDemo,
};

export default demos;
