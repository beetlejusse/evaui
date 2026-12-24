"use client";

import * as React from "react";

import { HeatMeter } from "@/components/ui/heat-meter";
import { Slider } from "@/components/ui/slider";

import type { DemoMap } from "./types";

function HeatMeterDemo() {
  const [value, setValue] = React.useState(55);
  return (
    <div className="grid w-full max-w-sm gap-8">
      <HeatMeter label="Workload" value={value} stages={["Raw", "Medium rare", "Burnt"]} />
      <Slider
        aria-label="Workload value"
        value={[value]}
        onValueChange={([next]) => setValue(next ?? 0)}
      />
    </div>
  );
}

function HeatMeterColorsDemo() {
  return (
    <HeatMeter
      label="Password strength"
      value={3}
      max={4}
      stages={["Weak", "Fair", "Good", "Strong"]}
      colors={["oklch(0.63 0.22 25)", "oklch(0.8 0.16 85)", "oklch(0.68 0.16 155)"]}
      className="max-w-sm"
    />
  );
}

const demos: DemoMap = {
  "heat-meter": HeatMeterDemo,
  "heat-meter-colors": HeatMeterColorsDemo,
};

export default demos;
