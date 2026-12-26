"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LabelMaker, labelMakerColors } from "@/components/ui/label-maker";

import type { DemoMap } from "./types";

const drawers = [
  { text: "Fuses 5A", color: labelMakerColors.black, tilt: -1.2, delay: 200 },
  { text: "M4 screws", color: labelMakerColors.blue, tilt: 0.8, delay: 1100 },
  { text: "Do not open", color: labelMakerColors.red, tilt: -2.4, delay: 2100 },
];

/** A small-parts cabinet, labelled by hand. */
function LabelMakerDemo() {
  return (
    <div className="w-full max-w-sm rounded-xl bg-[oklch(0.8_0.012_250)] p-2 shadow-lg ring-1 ring-black/10 dark:bg-[oklch(0.36_0.012_250)]">
      <ul className="grid gap-2">
        {drawers.map((drawer) => (
          <li
            key={drawer.text}
            className="flex flex-col items-center gap-3 rounded-md bg-[linear-gradient(oklch(0.93_0.008_250),oklch(0.86_0.01_250))] px-4 pt-4 pb-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.25)] dark:bg-[linear-gradient(oklch(0.46_0.012_250),oklch(0.4_0.012_250))] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.4)]"
          >
            <LabelMaker
              animate="punch"
              color={drawer.color}
              tilt={drawer.tilt}
              delay={drawer.delay}
              className="@max-xs:text-lg text-xl"
            >
              {drawer.text}
            </LabelMaker>
            {/* The pull of the drawer. */}
            <span
              aria-hidden="true"
              className="h-2 w-16 rounded-full bg-[linear-gradient(oklch(0.62_0.01_250),oklch(0.5_0.01_250))] shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_1px_1px_rgb(0_0_0/0.3)]"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function LabelMakerColorsDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex max-w-md flex-wrap items-center justify-center gap-x-5 gap-y-4">
        <LabelMaker color={labelMakerColors.black}>Flour</LabelMaker>
        <LabelMaker color={labelMakerColors.red} tilt={-2}>
          Fragile
        </LabelMaker>
        <LabelMaker color={labelMakerColors.blue}>Hall</LabelMaker>
        <LabelMaker color={labelMakerColors.green} tilt={1.5}>
          Basil
        </LabelMaker>
        <LabelMaker color={labelMakerColors.orange}>Spare key</LabelMaker>
        <LabelMaker color="oklch(0.42 0.13 320)" tilt={-1}>
          Demo 04
        </LabelMaker>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-5">
        <LabelMaker size="sm">Small</LabelMaker>
        <LabelMaker>Default</LabelMaker>
        <LabelMaker size="lg" className="@max-sm:text-3xl">
          Large
        </LabelMaker>
      </div>
    </div>
  );
}

function LabelMakerLiveDemo() {
  const [text, setText] = React.useState("Charger");
  const [replay, setReplay] = React.useState(0);
  const id = React.useId();

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-8">
      <div className="flex h-12 items-center">
        <LabelMaker
          animate="punch"
          speed={70}
          color={labelMakerColors.green}
          tilt={-1.5}
          replayKey={replay}
        >
          {text}
        </LabelMaker>
      </div>
      <div className="grid w-full gap-2">
        <Label htmlFor={id}>Label text</Label>
        <div className="flex gap-2">
          <Input
            id={id}
            name="label"
            autoComplete="off"
            spellCheck={false}
            maxLength={14}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button variant="outline" onClick={() => setReplay((count) => count + 1)}>
            Print again
          </Button>
        </div>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "label-maker": LabelMakerDemo,
  "label-maker-colors": LabelMakerColorsDemo,
  "label-maker-live": LabelMakerLiveDemo,
};

export default demos;
