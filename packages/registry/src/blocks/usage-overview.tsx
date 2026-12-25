"use client";

import { Coins01Icon, Database01Icon, FireIcon, ZapIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { ActivityCalendar } from "@/components/ui/activity-calendar";
import { BarList } from "@/components/ui/bar-list";
import { DitherChart } from "@/components/ui/dither-chart";
import { HeatMeter } from "@/components/ui/heat-meter";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { StatTile, StatTileGroup } from "@/components/ui/stat-tile";

const daily = [
  104, 78, 52, 0, 118, 127, 117, 108, 42, 338, 216, 402, 113, 104, 36, 86, 66, 37, 99, 165, 226, 55,
  85, 47, 23, 71, 4, 38, 108, 98,
].map((value, index) => ({
  label: index < 6 ? `Nov ${index + 25}` : `Dec ${index - 5}`,
  value: value * 1_000_000,
}));

const END = Date.parse("2026-12-24T00:00:00Z");
const year = Array.from({ length: 300 }, (_, ago) => {
  const noise = Math.abs(Math.sin(ago * 12.9898) * 43758.5453) % 1;
  const value = noise > 0.22 + ago / 400 ? Math.round(noise * 90 * (1 - ago / 380)) : 0;
  return { date: new Date(END - ago * 86_400_000).toISOString().slice(0, 10), value };
});

const models = [
  { label: "Atlas Large", value: 1800, detail: "$653" },
  { label: "Relay Flash", value: 1600, detail: "$48" },
  { label: "Cobalt Mini", value: 1000, detail: "$11" },
  { label: "Nimbus Pro", value: 873, detail: "$63" },
  { label: "Forge 2", value: 580, detail: "$8" },
  { label: "Orbit Local", value: 545, detail: "$0" },
];

const card = "rounded-2xl border bg-card p-5 text-card-foreground sm:p-6";

function Heading({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <div>
      <h3 className="text-muted-foreground text-sm">{title}</h3>
      <p className="mt-1 font-medium text-2xl tracking-tight">{value}</p>
      <p className="mt-1 text-muted-foreground text-sm">{hint}</p>
    </div>
  );
}

/** One person's usage: headline figures, a dithered month, a year of days, and where it went. */
export default function UsageOverview() {
  const [variant, setVariant] = React.useState<"bar" | "area" | "line">("bar");

  return (
    <section aria-labelledby="usage-title" className="bg-background py-16 text-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-6">
        <h2 id="usage-title" className="mb-2 font-medium text-3xl tracking-tight">
          Your usage
        </h2>
        <StatTileGroup>
          <StatTile
            label="Lifetime tokens"
            value="8.38B"
            note="−47% this week"
            tone="negative"
            icon={<HugeiconsIcon icon={FireIcon} />}
          />
          <StatTile
            label="Estimated spend"
            value="$920"
            note="$6.43 a day"
            icon={<HugeiconsIcon icon={Coins01Icon} />}
          />
          <StatTile
            label="Today"
            value="101.2M"
            note="+73% on average"
            tone="positive"
            icon={<HugeiconsIcon icon={ZapIcon} />}
          />
          <StatTile
            label="Cache hits"
            value="97%"
            note="+2 points"
            tone="positive"
            icon={<HugeiconsIcon icon={Database01Icon} />}
          />
        </StatTileGroup>

        <div className={card}>
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <Heading title="Tokens per day" value="3.06B" hint="November 25 to December 24" />
            <SegmentedControl
              aria-label="Chart type"
              size="sm"
              value={variant}
              onValueChange={(next) => setVariant(next as typeof variant)}
            >
              <SegmentedControlItem value="bar">Bars</SegmentedControlItem>
              <SegmentedControlItem value="area">Area</SegmentedControlItem>
              <SegmentedControlItem value="line">Line</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <DitherChart label="Tokens per day" data={daily} variant={variant} />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className={card}>
            <Heading title="Where it went" value="6 models" hint="Share of tokens, and cost" />
            <BarList items={models} scale="total" limit={4} className="mt-6" />
          </div>
          <div className={card}>
            <Heading title="Workload" value="55 out of 100" hint="Late nights push it up" />
            <HeatMeter
              label="Workload"
              value={55}
              stages={["Rested", "Busy", "Overheated"]}
              className="mt-6"
            />
            <StatTileGroup minWidth="max(6.5rem, 34%)" className="mt-6">
              <StatTile variant="inset" label="Average day" value="4.7 h" />
              <StatTile variant="inset" label="Longest session" value="2.5 h" />
              <StatTile variant="inset" label="After 11 pm" value="36%" />
              <StatTile variant="inset" label="Weekends" value="38%" />
            </StatTileGroup>
          </div>
        </div>

        <div className={`${card} xl:flex xl:items-start xl:justify-between xl:gap-8`}>
          <Heading title="Every day" value="A year at a glance" hint="Stronger means more" />
          <ActivityCalendar
            label="Tokens per day over the last year"
            data={year}
            endDate="2026-12-24"
            formatValue={(value) => `${value.toLocaleString("en-US")}M tokens`}
            className="mt-6 min-w-0 xl:mt-0 xl:w-auto"
          />
        </div>
      </div>
    </section>
  );
}
