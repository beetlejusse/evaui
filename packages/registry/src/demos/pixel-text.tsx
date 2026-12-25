"use client";

import * as React from "react";

import { PixelText } from "@/components/ui/pixel-text";
import { Slider } from "@/components/ui/slider";

import type { DemoMap } from "./types";

function PixelTextDemo() {
  return (
    <PixelText asChild>
      <h2 className="text-balance text-center font-medium text-5xl leading-tight sm:text-7xl">
        How much did you <span className="text-primary">ship</span>?
      </h2>
    </PixelText>
  );
}

function PixelTextResolutionDemo() {
  const [resolution, setResolution] = React.useState(12);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-8">
      <PixelText resolution={resolution} className="font-semibold text-6xl leading-tight">
        Resolution
      </PixelText>
      <Slider
        aria-label="Pixels per font size"
        min={8}
        max={28}
        value={[resolution]}
        onValueChange={([next]) => setResolution(next ?? 12)}
        className="max-w-56"
      />
    </div>
  );
}

function PixelTextFontsDemo() {
  return (
    <div className="flex flex-col items-center gap-4 text-5xl">
      <PixelText className="font-mono">196.59B</PixelText>
      <PixelText className="font-serif italic" resolution={16}>
        196.59B
      </PixelText>
    </div>
  );
}

const demos: DemoMap = {
  "pixel-text": PixelTextDemo,
  "pixel-text-resolution": PixelTextResolutionDemo,
  "pixel-text-fonts": PixelTextFontsDemo,
};

export default demos;
