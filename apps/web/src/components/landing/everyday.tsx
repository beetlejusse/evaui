"use client";

import { BarChart } from "@evaui/registry/ui/bar-chart";
import { Button } from "@evaui/registry/ui/button";
import { Calendar } from "@evaui/registry/ui/calendar";
import { Checkbox } from "@evaui/registry/ui/checkbox";
import { Label } from "@evaui/registry/ui/label";
import { Rating } from "@evaui/registry/ui/rating";
import { SegmentedControl, SegmentedControlItem } from "@evaui/registry/ui/segmented-control";
import { Slider } from "@evaui/registry/ui/slider";
import { SwatchPicker } from "@evaui/registry/ui/swatch-picker";
import { Switch } from "@evaui/registry/ui/switch";
import { useTheme } from "next-themes";
import { useEffect, useId, useRef, useState } from "react";

import { useAccent } from "@/components/providers/accent-provider";
import {
  CommandCard,
  FileCard,
  NumberCard,
  ResizableCard,
  StepsCard,
  TeamCard,
} from "@/components/site/hero-wall";
import { accentWave } from "@/lib/accent-wave";
import { withoutTransitions } from "@/lib/without-transitions";

/*
 * The everyday components, on a wall the visitor can repaint. The swatches set
 * the site's real accent and the corners set the site's real radius, so what
 * changes is this page and not a picture of one.
 */

const TODAY = new Date(2026, 11, 9);

function CalendarCard() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 17));
  return (
    <FileCard file="ui/calendar.tsx" href="/components/calendar">
      <Calendar
        mode="single"
        today={TODAY}
        defaultMonth={TODAY}
        selected={date}
        onSelect={setDate}
        className="mx-auto p-0"
      />
    </FileCard>
  );
}

const orders = [
  { day: "Mon", before: 412, now: 468 },
  { day: "Tue", before: 388, now: 451 },
  { day: "Wed", before: 430, now: 447 },
  { day: "Thu", before: 455, now: 532 },
  { day: "Fri", before: 561, now: 688 },
];

function BarsCard() {
  return (
    <FileCard file="ui/bar-chart.tsx" href="/components/bar-chart">
      <BarChart
        aria-label="Orders by day, this week and last"
        data={orders}
        x="day"
        series={[
          { key: "before", label: "Last week", color: "var(--muted-foreground)" },
          { key: "now", label: "This week", color: "var(--primary)" },
        ]}
        height={190}
      />
    </FileCard>
  );
}

function ControlsCard() {
  const id = useId();
  const [volume, setVolume] = useState([62]);
  return (
    <FileCard file="ui/slider.tsx" href="/components/slider">
      <div className="grid gap-5">
        <div className="grid gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Volume</span>
            <span className="text-muted-foreground tabular-nums">{volume[0]}%</span>
          </div>
          <Slider value={volume} onValueChange={setVolume} aria-label="Volume" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={`${id}-night`}>Quiet after ten</Label>
          <Switch id={`${id}-night`} defaultChecked />
        </div>
        <div className="flex items-center gap-2.5">
          <Checkbox id={`${id}-each`} defaultChecked />
          <Label htmlFor={`${id}-each`}>Same level in every room</Label>
        </div>
      </div>
    </FileCard>
  );
}

function ButtonsCard() {
  return (
    <FileCard file="ui/button.tsx" href="/components/button">
      <div className="flex flex-wrap gap-2">
        <Button>Publish</Button>
        <Button variant="outline">Preview</Button>
        <Button variant="secondary">Save draft</Button>
      </div>
    </FileCard>
  );
}

function RatingCard() {
  return (
    <FileCard file="ui/rating.tsx" href="/components/rating">
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium text-sm">How was the stay?</p>
        <Rating defaultValue={4} aria-label="How was the stay?" />
      </div>
    </FileCard>
  );
}

const corners = {
  square: { label: "Square", radius: "0rem" },
  soft: { label: "Soft", radius: "0.85rem" },
  round: { label: "Round", radius: "1.4rem" },
} as const;
type Corner = keyof typeof corners;

function Paint() {
  const { presets, accentId, setAccent } = useAccent();
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [corner, setCorner] = useState<Corner>("soft");
  const picker = useRef<HTMLDivElement>(null);

  // The swatches wear the shade for the theme on screen, known once mounted.
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";

  // The radius is this page's alone: leaving the page puts it back.
  useEffect(() => {
    const root = document.documentElement;
    if (corner === "soft") return;
    withoutTransitions(() => root.style.setProperty("--radius", corners[corner].radius));
    return () => {
      root.style.removeProperty("--radius");
    };
  }, [corner]);

  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
      <SwatchPicker
        ref={picker}
        aria-label="Accent colour of this site"
        value={accentId}
        onValueChange={(id) => {
          const swatch = picker.current?.querySelector(`input[value="${CSS.escape(id)}"]`);
          accentWave(swatch?.parentElement ?? null, () => setAccent(id));
        }}
        swatches={presets.map((preset) => ({
          value: preset.id,
          label: preset.label,
          color: (dark ? preset.dark : preset.light).primary,
        }))}
        className="gap-3 [&>label]:size-11 [&>label]:rounded-xl"
      />
      <SegmentedControl
        value={corner}
        onValueChange={(value) => setCorner(value as Corner)}
        aria-label="Corners of this page"
      >
        {Object.entries(corners).map(([value, { label }]) => (
          <SegmentedControlItem key={value} value={value}>
            {label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

export function Everyday() {
  return (
    <>
      <Paint />
      <div className="mt-10 gap-4 sm:columns-2 md:mt-14 lg:columns-3 xl:columns-4 [&>*]:mb-4 [&>*]:break-inside-avoid">
        <NumberCard />
        <ButtonsCard />
        <CommandCard />
        <CalendarCard />
        <TeamCard />
        <BarsCard />
        <ControlsCard />
        <StepsCard />
        <ResizableCard />
        <RatingCard />
      </div>
    </>
  );
}
