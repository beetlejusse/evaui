"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { DayArc } from "@/components/ui/day-arc";

import type { DemoMap } from "./types";

function DayArcDemo() {
  return <DayArc defaultValue={19 * 60 + 30} aria-label="Dinner time" />;
}

/** Sunrise and sunset in Tromsø, in minutes since midnight. */
const seasons = [
  { name: "February", sunrise: 8 * 60 + 10, sunset: 15 * 60 + 50 },
  { name: "April", sunrise: 5 * 60 + 5, sunset: 20 * 60 + 25 },
  { name: "August", sunrise: 3 * 60 + 40, sunset: 21 * 60 + 55 },
];

function DayArcSeasonsDemo() {
  const [season, setSeason] = React.useState(seasons[0]);
  if (!season) return null;

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <DayArc
        defaultValue={14 * 60}
        step={5}
        hourCycle={24}
        sunrise={season.sunrise}
        sunset={season.sunset}
        aria-label={`Time of day in ${season.name}`}
      />
      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">Month</legend>
        {seasons.map((option) => (
          <Button
            key={option.name}
            type="button"
            size="sm"
            variant={option === season ? "secondary" : "ghost"}
            aria-pressed={option === season}
            onClick={() => setSeason(option)}
          >
            {option.name}
          </Button>
        ))}
      </fieldset>
    </div>
  );
}

function DayArcWindowDemo() {
  const [time, setTime] = React.useState(10 * 60 + 30);
  const hours = Math.floor(time / 60);
  const label = `${hours % 12 === 0 ? 12 : hours % 12}:${String(time % 60).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3"
      onSubmit={(event) => event.preventDefault()}
    >
      <p id="day-arc-window-label" className="font-medium text-sm">
        Delivery time
      </p>
      <DayArc
        name="delivery"
        value={time}
        onValueChange={setTime}
        min={8 * 60}
        max={20 * 60}
        step={30}
        aria-labelledby="day-arc-window-label"
      />
      <p className="text-muted-foreground text-sm">
        We deliver between 8 AM and 8 PM. Your order arrives around{" "}
        <span className="font-medium text-foreground tabular-nums">{label}</span>.
      </p>
    </form>
  );
}

const demos: DemoMap = {
  "day-arc": DayArcDemo,
  "day-arc-seasons": DayArcSeasonsDemo,
  "day-arc-window": DayArcWindowDemo,
};

export default demos;
