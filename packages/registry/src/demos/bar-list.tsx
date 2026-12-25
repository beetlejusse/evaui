"use client";

import { CloudIcon, CodeIcon, CommandIcon, CubeIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { BarList } from "@/components/ui/bar-list";

import type { DemoMap } from "./types";

const languages = [
  { label: "TypeScript", value: 734, icon: <HugeiconsIcon icon={CodeIcon} /> },
  { label: "Python", value: 91, icon: <HugeiconsIcon icon={CommandIcon} /> },
  { label: "Markdown", value: 73, icon: <HugeiconsIcon icon={CubeIcon} /> },
  { label: "SQL", value: 40, icon: <HugeiconsIcon icon={CloudIcon} /> },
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
  return <BarList items={languages} scale="total" className="max-w-sm" />;
}

function BarListFillDemo() {
  return (
    <BarList
      variant="fill"
      items={tools}
      limit={4}
      formatValue={(value) => value.toLocaleString("en-US")}
      className="max-w-sm"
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
      className="max-w-sm"
    />
  );
}

const demos: DemoMap = {
  "bar-list": BarListDemo,
  "bar-list-fill": BarListFillDemo,
  "bar-list-dither": BarListDitherDemo,
};

export default demos;
