"use client";

import { DotGrid } from "@/components/ui/dot-grid";

import type { DemoMap } from "./types";

function DotGridDemo() {
  return (
    <div className="relative isolate flex h-[30rem] w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
      <DotGrid />
      <h3 className="max-w-2xl text-balance font-display font-semibold text-4xl tracking-tight @lg:text-6xl">
        Press anywhere
      </h3>
      <p className="mt-4 max-w-sm text-balance text-muted-foreground">
        The dots light up under the pointer, and a press sends a ring through them.
      </p>
    </div>
  );
}

const clips = [
  { name: "Gulls", start: 0, end: 46, color: "var(--chart-3)" },
  { name: "Engine", start: 24, end: 100, color: "var(--chart-2)" },
  { name: "Bell buoy", start: 52, end: 84, color: "var(--chart-1)" },
];

/** A waveform that is the same on every visit. */
const wave = (seed: number) =>
  Array.from({ length: 160 }, (_, i) =>
    Math.round(18 + 78 * Math.abs(Math.sin(i * 0.9 + seed) * Math.cos(i * 0.23 + seed * 2)))
  );

function DotGridFineDemo() {
  return (
    <div className="relative isolate w-full max-w-2xl overflow-hidden rounded-xl border bg-card">
      <DotGrid gap={14} size={1.5} radius={110} push={5} />
      <div className="flex items-baseline justify-between gap-4 px-5 pt-4 pb-5">
        <p className="font-semibold">Harbor at six</p>
        <p className="text-muted-foreground text-sm tabular-nums">0:42 of 3:18</p>
      </div>
      <div className="relative px-5 pb-5">
        <ul className="grid gap-2">
          {clips.map(({ name, start, end, color }, index) => (
            <li
              key={name}
              className="flex h-14 flex-col justify-between overflow-hidden rounded-lg border px-2.5 py-1.5"
              style={{
                marginInlineStart: `${start}%`,
                marginInlineEnd: `${100 - end}%`,
                backgroundColor: `color-mix(in oklab, ${color} 24%, var(--card))`,
                borderColor: `color-mix(in oklab, ${color} 50%, transparent)`,
              }}
            >
              <span className="truncate font-medium text-xs">{name}</span>
              <span aria-hidden="true" className="flex h-5 items-center gap-0.5 overflow-hidden">
                {wave(index).map((height, bar) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: the bars never change order
                    key={bar}
                    className="w-0.5 shrink-0 rounded-full"
                    style={{ height: `${height}%`, backgroundColor: color }}
                  />
                ))}
              </span>
            </li>
          ))}
        </ul>
        <span
          aria-hidden="true"
          className="absolute inset-y-0 start-[31%] w-px bg-foreground shadow-[0_0_8px_var(--foreground)]"
        />
      </div>
    </div>
  );
}

const notes = [
  { text: "Shorter checkout", className: "start-[8%] top-10 -rotate-3 bg-amber-200" },
  { text: "Ask Noah about the font", className: "start-[42%] top-24 rotate-2 bg-sky-200" },
  { text: "Ferry at 16:40", className: "end-[8%] top-12 rotate-3 bg-rose-200 max-sm:hidden" },
];

function DotGridStillDemo() {
  return (
    <div className="relative isolate h-72 w-full overflow-hidden rounded-xl border bg-background">
      <DotGrid
        gap={32}
        size={4}
        radius={220}
        push={0}
        ripple={false}
        activeColor="oklch(0.78 0.16 70)"
      />
      <ul className="pointer-events-none font-medium text-neutral-900 text-sm">
        {notes.map((note) => (
          <li
            key={note.text}
            className={`absolute grid size-32 place-items-center rounded-sm p-4 text-center text-pretty shadow-lg ${note.className}`}
          >
            {note.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

const demos: DemoMap = {
  "dot-grid": DotGridDemo,
  "dot-grid-fine": DotGridFineDemo,
  "dot-grid-still": DotGridStillDemo,
};

export default demos;
