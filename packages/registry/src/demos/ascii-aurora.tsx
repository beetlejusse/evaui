"use client";

import * as React from "react";

import { AsciiAurora } from "@/components/ui/ascii-aurora";
import { MotionToggle } from "@/components/ui/motion-toggle";

import type { DemoMap } from "./types";

function AsciiAuroraDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="relative isolate flex h-96 w-full items-center justify-center bg-background">
      <AsciiAurora paused={paused} />
      <p className="max-w-sm text-balance text-center font-medium text-3xl tracking-tight">
        Light, one character at a time
      </p>
      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="background"
        className="absolute end-4 bottom-4"
      />
    </div>
  );
}

function AsciiAuroraTopDemo() {
  return (
    <div className="relative isolate h-72 w-full bg-background">
      <AsciiAurora origin="top" color="var(--chart-2)" characters=" .:oO@" size={13} paused />
    </div>
  );
}

const demos: DemoMap = {
  "ascii-aurora": AsciiAuroraDemo,
  "ascii-aurora-top": AsciiAuroraTopDemo,
};

export default demos;
