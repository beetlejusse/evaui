"use client";

import { ActivityCalendar } from "@/components/ui/activity-calendar";

import type { DemoMap } from "./types";

const END = Date.parse("2026-12-24T00:00:00Z");

/** Made-up activity that picks up over the year. The same on every visit. */
const data = Array.from({ length: 340 }, (_, ago) => {
  const noise = Math.abs(Math.sin(ago * 12.9898) * 43758.5453) % 1;
  const value = noise > 0.25 + ago / 480 ? Math.round(noise * 42 * (1 - ago / 420)) : 0;
  return { date: new Date(END - ago * 86_400_000).toISOString().slice(0, 10), value };
});
const commits = (value: number) => `${value.toLocaleString("en-US")} commits`;

function ActivityCalendarDemo() {
  return (
    <ActivityCalendar
      label="Commits per day"
      data={data}
      formatValue={commits}
      endDate="2026-12-24"
      className="max-w-[52rem]"
    />
  );
}

function ActivityCalendarDitherDemo() {
  return (
    <ActivityCalendar
      label="Commits per day, dithered"
      variant="dither"
      color="var(--chart-2)"
      data={data}
      weeks={26}
      weekStartsOn={0}
      endDate="2026-12-24"
      formatValue={commits}
      className="max-w-md"
    />
  );
}

const demos: DemoMap = {
  "activity-calendar": ActivityCalendarDemo,
  "activity-calendar-dither": ActivityCalendarDitherDemo,
};

export default demos;
