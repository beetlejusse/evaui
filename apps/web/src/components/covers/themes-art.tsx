"use client";

import { Button } from "@evaui/registry/ui/button";
import { Slider } from "@evaui/registry/ui/slider";
import { Switch } from "@evaui/registry/ui/switch";
import type { CSSProperties } from "react";

import { type ThemePreset, themePresets } from "@/lib/themes";

/** Same markup every time; only the four accent tokens change. */
function ThemeCard({ preset, value }: { preset: ThemePreset; value: number }) {
  const tokens = Object.fromEntries(
    Object.entries(preset.dark).map(([token, color]) => [`--${token}`, color])
  ) as CSSProperties;
  return (
    <section
      aria-label={preset.label}
      style={tokens}
      className="grid gap-5 rounded-2xl border border-border bg-card p-5 shadow-[0_16px_40px_-20px_rgb(0_0_0/0.35)]"
    >
      <div className="flex items-center justify-between">
        <p className="font-medium text-xl">{preset.label}</p>
        <Switch defaultChecked aria-label={`${preset.label} switch`} />
      </div>
      <Slider defaultValue={[value]} aria-label={`${preset.label} slider`} />
      <div className="flex gap-2">
        <Button className="flex-1">Save</Button>
        <Button variant="outline" className="flex-1">
          Cancel
        </Button>
      </div>
    </section>
  );
}

const values = [72, 46, 88, 34, 60, 50];

/** The same three controls in every accent the theme page offers. */
export function ThemesArt() {
  return (
    <div className="absolute inset-y-0 end-10 grid w-[34rem] grid-cols-2 content-center gap-4 pt-10">
      {themePresets.map((preset, index) => (
        <ThemeCard key={preset.id} preset={preset} value={values[index] ?? 50} />
      ))}
    </div>
  );
}
