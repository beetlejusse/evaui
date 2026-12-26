"use client";

import * as React from "react";

import { LenticularCard } from "@/components/ui/lenticular-card";
import { cn } from "@/lib/utils";

import { photo, scenes } from "./photos";
import type { DemoMap } from "./types";

const postcards = [
  { id: scenes.cloudPeaks, alt: "Snowy peaks rising out of a sea of cloud" },
  { id: scenes.duskLake, alt: "A still lake under a dusk sky" },
  { id: scenes.milkyWay, alt: "The Milky Way over a ridge of dark mountains" },
];

function LenticularCardDemo() {
  return (
    <figure className="flex flex-col items-center gap-3">
      <LenticularCard
        aria-label="Postcard from the mountains"
        className="aspect-[4/5] w-full max-w-72 shadow-lg"
        images={postcards.map((card) => ({ src: photo(card.id, 288, 360), alt: card.alt }))}
      />
      <figcaption className="text-muted-foreground text-sm">
        Move across the card to turn it.
      </figcaption>
    </figure>
  );
}

/** One harbor, drawn at noon and at night. */
function Harbor({ night }: { night: boolean }) {
  const sky = night
    ? ["oklch(0.2 0.06 275)", "oklch(0.34 0.09 290)"]
    : ["oklch(0.78 0.11 230)", "oklch(0.93 0.05 95)"];
  const sea = night ? "oklch(0.24 0.06 260)" : "oklch(0.62 0.11 225)";
  const land = night ? "oklch(0.16 0.03 270)" : "oklch(0.45 0.08 150)";
  const light = night ? "oklch(0.94 0.03 95)" : "oklch(0.97 0.12 95)";
  const id = night ? "harbor-night" : "harbor-day";
  return (
    <svg viewBox="0 0 240 320" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width="240" height="320" fill={`url(#${id})`} />
      {night
        ? [
            [30, 40],
            [70, 84],
            [118, 30],
            [150, 96],
            [204, 52],
            [222, 120],
            [48, 132],
          ].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill={light} />)
        : null}
      <circle cx="172" cy={night ? 78 : 92} r={night ? 20 : 26} fill={light} />
      {night ? <circle cx="181" cy="72" r="18" fill={sky[0]} /> : null}
      <path d="M0 206 62 150l34 30 40-52 52 60 52-34v72H0Z" fill={land} />
      <rect y="218" width="240" height="102" fill={sea} />
      <g stroke={light} strokeOpacity={night ? 0.55 : 0.7} strokeWidth="3" strokeLinecap="round">
        <path d="M148 236h48M156 252h32M164 268h18M170 284h8" />
      </g>
      {/* A sailboat, lit from inside after dark. */}
      <path d="M60 262h54l-9 14H68Z" fill={night ? "oklch(0.12 0.02 270)" : "oklch(0.3 0.05 30)"} />
      <path d="M88 196v62H64Z" fill={night ? "oklch(0.4 0.03 280)" : "oklch(0.98 0.01 95)"} />
      <path d="M92 210v48h22Z" fill={night ? "oklch(0.34 0.03 280)" : "oklch(0.92 0.03 60)"} />
      {night ? <circle cx="90" cy="267" r="2.2" fill="oklch(0.88 0.16 85)" /> : null}
    </svg>
  );
}

function LenticularCardDrawnDemo() {
  return (
    <LenticularCard
      aria-label="Harbor trading card"
      lens={4}
      labels={["The harbor at noon, under the sun", "The harbor at night, under a moon"]}
      className="aspect-[3/4] w-full max-w-60 rounded-2xl shadow-lg"
    >
      <Harbor night={false} />
      <Harbor night />
    </LenticularCard>
  );
}

const words = [
  { text: "Now", className: "bg-[oklch(0.9_0.17_98)] text-black" },
  { text: "30%", className: "bg-[oklch(0.62_0.22_25)] text-white" },
  { text: "Off", className: "bg-[oklch(0.25_0.02_260)] text-white" },
];

function LenticularCardControlledDemo() {
  const [frame, setFrame] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <LenticularCard
        axis="vertical"
        lens={8}
        interactive={false}
        value={frame}
        labels={words.map((word) => word.text)}
        className="aspect-[5/3] w-full max-w-72"
      >
        {words.map((word) => (
          <div
            key={word.text}
            className={cn(
              "grid place-items-center font-bold font-display text-7xl uppercase tracking-tighter",
              word.className
            )}
          >
            {word.text}
          </div>
        ))}
      </LenticularCard>
      <fieldset className="flex gap-1 rounded-lg border p-1">
        <legend className="sr-only">Frame</legend>
        {words.map((word, index) => (
          <button
            key={word.text}
            type="button"
            aria-pressed={frame === index}
            onClick={() => setFrame(index)}
            className="h-8 rounded-md px-3 font-medium text-muted-foreground text-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            {word.text}
          </button>
        ))}
      </fieldset>
    </div>
  );
}

const demos: DemoMap = {
  "lenticular-card": LenticularCardDemo,
  "lenticular-card-drawn": LenticularCardDrawnDemo,
  "lenticular-card-controlled": LenticularCardControlledDemo,
};

export default demos;
