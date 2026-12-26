"use client";

import { cn } from "@/lib/utils";
import { VolumeHighIcon, VolumeLowIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Slider } from "@/components/ui/slider";

import { photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const TRACK_SECONDS = 222;
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function SliderDemo() {
  const [time, setTime] = React.useState([84]);
  const [volume, setVolume] = React.useState([60]);

  return (
    <div className={cn(panel, "max-w-md p-5")}>
      <div className="flex items-center gap-4">
        <img
          src={photo(scenes.sunsetWalk, 80)}
          alt=""
          width={80}
          height={80}
          className="size-20 rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
        />
        <div className="min-w-0">
          <p className="truncate font-semibold text-lg leading-tight">Paper Lanterns</p>
          <p className="mt-1 truncate text-muted-foreground text-sm">Low Tide Choir</p>
        </div>
      </div>
      <Slider
        value={time}
        onValueChange={setTime}
        max={TRACK_SECONDS}
        aria-label="Position in the track"
        className="mt-6"
      />
      <div className="mt-2 flex justify-between text-muted-foreground text-xs tabular-nums">
        <span>{clock(time[0] ?? 0)}</span>
        <span>−{clock(TRACK_SECONDS - (time[0] ?? 0))}</span>
      </div>
      <div className="mt-5 flex items-center gap-3 border-t pt-5 text-muted-foreground">
        <HugeiconsIcon icon={VolumeLowIcon} strokeWidth={2} aria-hidden="true" className="size-4" />
        <Slider value={volume} onValueChange={setVolume} aria-label="Volume" className="flex-1" />
        <HugeiconsIcon
          icon={VolumeHighIcon}
          strokeWidth={2}
          aria-hidden="true"
          className="size-4"
        />
        <output aria-live="off" className="w-10 text-right text-xs tabular-nums">
          {volume[0]}%
        </output>
      </div>
    </div>
  );
}

/** How many stays there are in every $50 step. */
const stays = [1, 2, 4, 7, 11, 16, 19, 22, 20, 17, 14, 12, 9, 7, 6, 4, 3, 2, 2, 1].map(
  (count, index) => ({ count, from: index * 50 })
);

function SliderRangeDemo() {
  const [range, setRange] = React.useState([200, 650]);
  const [low = 0, high = 0] = range;
  const matches = stays.filter(({ from }) => from >= low && from < high);

  return (
    <div className={cn(panel, "max-w-md p-6")}>
      <div className="flex items-baseline justify-between gap-4">
        <span id="slider-demo-price-label" className="font-semibold">
          Price range
        </span>
        <output aria-live="off" className="text-muted-foreground text-sm tabular-nums">
          ${low} to ${high}
        </output>
      </div>
      <div aria-hidden="true" className="mt-6 flex h-20 items-end gap-1 px-1.5">
        {stays.map((step) => (
          <span
            key={step.from}
            className={cn(
              "flex-1 rounded-t-sm transition-colors",
              matches.includes(step) ? "bg-primary" : "bg-muted"
            )}
            style={{ height: `${(step.count / 22) * 100}%` }}
          />
        ))}
      </div>
      <Slider
        value={range}
        onValueChange={setRange}
        min={0}
        max={1000}
        step={50}
        minStepsBetweenThumbs={1}
        aria-labelledby="slider-demo-price-label"
        thumbLabels={["Minimum price", "Maximum price"]}
      />
      <div className="mt-3 flex justify-between text-muted-foreground text-xs tabular-nums">
        <span>$0</span>
        <span>$1,000</span>
      </div>
      <p aria-live="polite" className="mt-5 border-t pt-4 text-sm">
        <span className="font-medium tabular-nums">
          {matches.reduce((sum, step) => sum + step.count, 0)}
        </span>{" "}
        <span className="text-muted-foreground">stays in this range</span>
      </p>
    </div>
  );
}

const fontSizes = [12, 14, 16, 18, 20, 22, 24];

function SliderStepsDemo() {
  const [size, setSize] = React.useState([16]);

  return (
    <div className={cn(panel, "grid gap-6 max-w-md p-6")}>
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <span id="slider-demo-size-label" className="font-medium text-sm">
            Font size
          </span>
          <output aria-live="off" className="text-muted-foreground text-sm tabular-nums">
            {size[0]}px
          </output>
        </div>
        <Slider
          value={size}
          onValueChange={setSize}
          min={12}
          max={24}
          step={2}
          aria-labelledby="slider-demo-size-label"
        />
        <div
          aria-hidden="true"
          className="flex justify-between text-muted-foreground text-xs tabular-nums"
        >
          {fontSizes.map((fontSize) => (
            <span key={fontSize} className="w-4 text-center">
              {fontSize}
            </span>
          ))}
        </div>
        <p className="truncate leading-tight" style={{ fontSize: size[0] }}>
          The quick brown fox jumps over the lazy dog.
        </p>
      </div>
      <div className="grid gap-3">
        <span id="slider-demo-disabled-label" className="font-medium text-sm opacity-50">
          Line height (set by your theme)
        </span>
        <Slider
          defaultValue={[1.5]}
          min={1}
          max={2}
          step={0.25}
          disabled
          aria-labelledby="slider-demo-disabled-label"
        />
      </div>
    </div>
  );
}

const bands = [
  { label: "Bass", value: 70 },
  { label: "Mid", value: 45 },
  { label: "Treble", value: 60 },
];

function SliderVerticalDemo() {
  return (
    <div className={cn(panel, "flex justify-center gap-8 max-w-xs p-6")}>
      {bands.map((band) => (
        <div key={band.label} className="flex flex-col items-center gap-3">
          <div className="h-44">
            <Slider
              orientation="vertical"
              defaultValue={[band.value]}
              max={100}
              step={5}
              aria-label={band.label}
            />
          </div>
          <span className="text-muted-foreground text-xs">{band.label}</span>
        </div>
      ))}
    </div>
  );
}

const demos: DemoMap = {
  slider: SliderDemo,
  "slider-range": SliderRangeDemo,
  "slider-steps": SliderStepsDemo,
  "slider-vertical": SliderVerticalDemo,
};

export default demos;
