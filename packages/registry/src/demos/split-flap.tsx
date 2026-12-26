"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { SplitFlap } from "@/components/ui/split-flap";

import { panel } from "./scene";
import type { DemoMap } from "./types";

const places = ["LISBON", "OSLO", "KYOTO", "NAIROBI", "LIMA"];

const departures = [
  ["09:40", "LISBON", "A12"],
  ["09:55", "OSLO", "C04"],
  ["10:10", "KYOTO", "B21"],
  ["10:25", "NAIROBI", "A07"],
  ["10:50", "LIMA", "D16"],
  ["11:05", "TALLINN", "C11"],
] as const;

/** Fifteen flaps fill the row, whatever its width. */
const size = "text-[min(5.7cqi,2.25rem)]";

function SplitFlapDemo() {
  const [first, setFirst] = React.useState(0);
  const rows = [0, 1, 2].map((row) => ({
    row,
    flight: departures[(first + row) % departures.length] ?? departures[0],
  }));

  return (
    <div className={cn(panel, "@container max-w-2xl p-5")}>
      <div className="flex items-center justify-between gap-4">
        <p className="font-semibold text-lg tracking-tight">Departures</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setFirst((value) => (value + 1) % departures.length)}
        >
          Next departure
        </Button>
      </div>
      <ul className="mt-5 grid gap-3">
        {rows.map(({ row, flight: [time, place, gate] }) => (
          <li key={row} className="flex items-center justify-between gap-3">
            <SplitFlap value={time} length={5} className={size} />
            <SplitFlap value={place} length={7} align="start" className={size} />
            <SplitFlap value={gate} length={3} className={cn(size, "text-primary")} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function SplitFlapWordsDemo() {
  const [index, setIndex] = React.useState(0);
  return (
    <div className={cn(panel, "grid max-w-md justify-items-center gap-5 px-5 py-8")}>
      <p className="text-muted-foreground text-sm">Now boarding</p>
      <SplitFlap
        value={places[index] ?? ""}
        length={7}
        align="start"
        className="text-2xl sm:text-3xl"
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIndex((value) => (value + 1) % places.length)}
      >
        Next departure
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  "split-flap": SplitFlapDemo,
  "split-flap-words": SplitFlapWordsDemo,
};

export default demos;
