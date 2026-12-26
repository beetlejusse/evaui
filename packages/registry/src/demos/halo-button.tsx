"use client";

import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { HaloButton } from "@/components/ui/halo-button";
import { MotionToggle } from "@/components/ui/motion-toggle";

import { Specimen, Specimens } from "./scene";
import type { DemoMap } from "./types";

function HaloButtonDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="grid justify-items-center text-center">
      <p className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl">
        See who shipped the most
      </p>
      <p className="mt-4 max-w-sm text-pretty text-muted-foreground">
        A new board every Monday, counted from real commits.
      </p>
      <div className="mt-8 flex items-center gap-4">
        <HaloButton paused={paused}>
          See the board
          <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={2} aria-hidden="true" />
        </HaloButton>
        <MotionToggle paused={paused} onPausedChange={setPaused} label="glow" />
      </div>
    </div>
  );
}

function HaloButtonColorsDemo() {
  return (
    <Specimens>
      <Specimen name="blue, 7 seconds" className="basis-48">
        <HaloButton haloColor="oklch(0.65 0.2 262)" duration={7}>
          Take your time
        </HaloButton>
      </Specimen>
      <Specimen name="green, a link" className="basis-48">
        <HaloButton haloColor="oklch(0.75 0.17 160)" duration={3} asChild>
          <a href="#halo-button">Open the board</a>
        </HaloButton>
      </Specimen>
      <Specimen name="disabled" className="basis-48">
        <HaloButton disabled>Closed for now</HaloButton>
      </Specimen>
    </Specimens>
  );
}

const demos: DemoMap = {
  "halo-button": HaloButtonDemo,
  "halo-button-colors": HaloButtonColorsDemo,
};

export default demos;
