"use client";

import { cn } from "@/lib/utils";

import { BarList } from "@/components/ui/bar-list";

import { panel } from "./scene";
import type { DemoMap } from "./types";

/** A dot in the color people know the language by. */
const dot = (color: string) => (
  <span className="block size-2.5 rounded-full" style={{ backgroundColor: color }} />
);
const languages = [
  { label: "TypeScript", value: 734, icon: dot("#3178c6") },
  { label: "Python", value: 91, icon: dot("#f2b632") },
  { label: "Markdown", value: 73, icon: dot("#8b8f98") },
  { label: "SQL", value: 40, icon: dot("#e2653a") },
];

const tools = [
  { label: "Bash", value: 249_880, detail: "58%" },
  { label: "Read", value: 44_910, detail: "10%" },
  { label: "Edit", value: 22_290, detail: "5%" },
  { label: "Search", value: 20_810, detail: "5%" },
  { label: "Write", value: 16_490, detail: "4%" },
  { label: "Fetch", value: 9_120, detail: "2%" },
  { label: "Plan", value: 4_300, detail: "1%" },
];

const mix = [
  { label: "Input", value: 260.7 },
  { label: "Output", value: 126.9 },
  { label: "Cache write", value: 443.7 },
  { label: "Cache read", value: 980 },
];

function BarListDemo() {
  return (
    <div className={cn(panel, "max-w-md p-5")}>
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <p className="font-semibold">Languages</p>
        <p className="text-muted-foreground text-sm tabular-nums">938 files</p>
      </div>
      <BarList items={languages} scale="total" />
    </div>
  );
}

function BarListFillDemo() {
  return (
    <BarList
      variant="fill"
      items={tools}
      limit={4}
      formatValue={(value) => value.toLocaleString("en-US")}
      className={cn(panel, "max-w-md p-5")}
    />
  );
}

function BarListDitherDemo() {
  return (
    <BarList
      variant="dither"
      items={mix}
      color="var(--chart-2)"
      formatValue={(value) => `${value}M`}
      className={cn(panel, "max-w-md p-5")}
    />
  );
}

const demos: DemoMap = {
  "bar-list": BarListDemo,
  "bar-list-fill": BarListFillDemo,
  "bar-list-dither": BarListDitherDemo,
};

export default demos;
