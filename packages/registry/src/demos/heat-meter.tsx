"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import * as React from "react";

import { HeatMeter } from "@/components/ui/heat-meter";
import { Slider } from "@/components/ui/slider";

import { panel } from "./scene";
import type { DemoMap } from "./types";

const doneness = ["Raw", "Medium rare", "Burnt"];

function HeatMeterDemo() {
  const [value, setValue] = React.useState(55);
  return (
    <div className={cn(panel, "max-w-md p-6")}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-semibold text-lg tracking-tight">Ribeye, 3 cm</p>
        <p className="font-semibold text-3xl tabular-nums tracking-tight">
          {Math.round(20 + value * 0.62)}
          <span className="text-muted-foreground">°C</span>
        </p>
      </div>
      <HeatMeter label="Doneness" value={value} stages={doneness} className="mt-6" />
      <div className="mt-6 grid gap-3 border-t pt-5">
        <p className="text-muted-foreground text-sm">Drag to cook</p>
        <Slider
          aria-label="Doneness value"
          value={[value]}
          onValueChange={([next]) => setValue(next ?? 0)}
        />
      </div>
    </div>
  );
}

function HeatMeterColorsDemo() {
  const [password, setPassword] = React.useState("harbor-7");

  return (
    <div className={cn(panel, "grid max-w-sm gap-5 p-6")}>
      <div className="grid gap-2">
        <Label htmlFor="heat-meter-demo-password">New password</Label>
        <Input
          id="heat-meter-demo-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <HeatMeter
        label="Password strength"
        value={Math.min(password.length, 20)}
        max={20}
        stages={["Weak", "Fair", "Good", "Strong"]}
        colors={["oklch(0.63 0.22 25)", "oklch(0.8 0.16 85)", "oklch(0.68 0.16 155)"]}
      />
      <p className="text-muted-foreground text-sm">Keep typing. Length beats punctuation.</p>
    </div>
  );
}

const demos: DemoMap = {
  "heat-meter": HeatMeterDemo,
  "heat-meter-colors": HeatMeterColorsDemo,
};

export default demos;
