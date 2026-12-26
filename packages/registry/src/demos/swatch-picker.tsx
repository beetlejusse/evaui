"use client";

import * as React from "react";

import { PixelFlame } from "@/components/ui/pixel-flame";
import { SwatchPicker } from "@/components/ui/swatch-picker";

import { SettingRow } from "./scene";
import type { DemoMap } from "./types";

const swatches = [
  { value: "orange", label: "Orange", color: "oklch(0.68 0.18 50)" },
  { value: "rose", label: "Rose", color: "oklch(0.62 0.21 15)" },
  { value: "violet", label: "Violet", color: "oklch(0.6 0.2 300)" },
  { value: "blue", label: "Blue", color: "oklch(0.6 0.2 260)" },
  { value: "teal", label: "Teal", color: "oklch(0.68 0.13 190)" },
  { value: "green", label: "Green", color: "oklch(0.68 0.16 155)" },
];

function SwatchPickerDemo() {
  const [value, setValue] = React.useState("blue");
  const color = swatches.find((swatch) => swatch.value === value)?.color;
  return (
    <div className="flex flex-col items-center gap-8">
      <PixelFlame color={color} />
      <SwatchPicker
        aria-label="Flame color"
        swatches={swatches}
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
}

function SwatchPickerDisabledDemo() {
  return (
    <SettingRow title="Accent color" detail="Set by the owner">
      <SwatchPicker aria-label="Accent, locked" swatches={swatches} defaultValue="rose" disabled />
    </SettingRow>
  );
}

const demos: DemoMap = {
  "swatch-picker": SwatchPickerDemo,
  "swatch-picker-disabled": SwatchPickerDisabledDemo,
};

export default demos;
