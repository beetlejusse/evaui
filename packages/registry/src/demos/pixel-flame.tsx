"use client";

import * as React from "react";

import { MotionToggle } from "@/components/ui/motion-toggle";
import { PixelFlame } from "@/components/ui/pixel-flame";
import { Slider } from "@/components/ui/slider";

import type { DemoMap } from "./types";

function PixelFlameDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-6">
      <PixelFlame paused={paused} className="w-32" />
      <MotionToggle paused={paused} onPausedChange={setPaused} label="flame" />
    </div>
  );
}

function PixelFlameIntensityDemo() {
  const [value, setValue] = React.useState(50);
  return (
    <div className="flex w-full max-w-56 flex-col items-center gap-6">
      <PixelFlame intensity={value / 100} />
      <Slider
        aria-label="Intensity"
        value={[value]}
        onValueChange={([next]) => setValue(next ?? 0)}
      />
    </div>
  );
}

function PixelFlameColorsDemo() {
  return (
    <div className="flex items-end gap-4 @md:gap-10">
      <PixelFlame color="oklch(0.62 0.21 262)" />
      <PixelFlame color="oklch(0.68 0.2 45)" columns={13} rows={17} />
      <PixelFlame color="oklch(0.66 0.16 160)" />
    </div>
  );
}

const demos: DemoMap = {
  "pixel-flame": PixelFlameDemo,
  "pixel-flame-intensity": PixelFlameIntensityDemo,
  "pixel-flame-colors": PixelFlameColorsDemo,
};

export default demos;
