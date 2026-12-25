"use client";

import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { HaloButton } from "@/components/ui/halo-button";
import { MotionToggle } from "@/components/ui/motion-toggle";

import type { DemoMap } from "./types";

function HaloButtonDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="flex items-center gap-5">
      <HaloButton paused={paused}>
        See the board
        <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={2} aria-hidden="true" />
      </HaloButton>
      <MotionToggle paused={paused} onPausedChange={setPaused} label="glow" />
    </div>
  );
}

function HaloButtonColorsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <HaloButton haloColor="oklch(0.65 0.2 262)" duration={7}>
        Slow blue
      </HaloButton>
      <HaloButton haloColor="oklch(0.75 0.17 160)" duration={3} asChild>
        <a href="#halo-button">A link in green</a>
      </HaloButton>
      <HaloButton disabled>Disabled</HaloButton>
    </div>
  );
}

const demos: DemoMap = {
  "halo-button": HaloButtonDemo,
  "halo-button-colors": HaloButtonColorsDemo,
};

export default demos;
