"use client";

import { ProgressiveBlur } from "@/components/ui/progressive-blur";

import { photo, scenes } from "./photos";
import type { DemoMap } from "./types";

const songs = [
  { name: "Paper Lanterns", artist: "Low Tide Choir", length: "3:42", art: scenes.orangeBranches },
  { name: "Northbound", artist: "Etta Kove", length: "4:08", art: scenes.mountains },
  { name: "Glass Harbor", artist: "The Ferrymen", length: "2:57", art: scenes.seaSunset },
  { name: "Second Wind", artist: "Marlow and Finch", length: "3:21", art: scenes.poppies },
  { name: "Copper Wire", artist: "Ida Sund", length: "5:16", art: scenes.guitarRoom },
  { name: "Halfway House", artist: "Night Bakery", length: "3:03", art: scenes.loneTree },
  { name: "Slow Signal", artist: "Orla Quist", length: "4:44", art: scenes.tealPeak },
  { name: "Rooftop Weather", artist: "Low Tide Choir", length: "3:36", art: scenes.skyline },
  { name: "Two Left Shoes", artist: "The Ferrymen", length: "2:29", art: scenes.crowd },
  { name: "Salt and Static", artist: "Etta Kove", length: "3:58", art: scenes.surfAerial },
  { name: "Understudy", artist: "Ida Sund", length: "4:20", art: scenes.canopy },
  { name: "Last Tram Home", artist: "Night Bakery", length: "6:02", art: scenes.goldenCity },
];

/**
 * The focus ring of the scroll area goes on its frame: drawn on the list
 * itself, it would be clipped by the corners and blurred at the edges.
 */
const frame =
  "relative h-[26rem] w-full max-w-sm overflow-hidden rounded-2xl border bg-card has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background";

function ProgressiveBlurDemo() {
  return (
    <div className={frame}>
      <ul
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to take focus to be scrolled with the keyboard
        tabIndex={0}
        aria-label="Recently played"
        className="h-full overflow-y-auto px-3 pt-20 pb-20 focus-visible:outline-hidden"
      >
        {songs.map((song) => (
          <li key={song.name} className="flex items-center gap-3 rounded-lg px-2 py-2">
            <img
              src={photo(song.art, 44)}
              alt=""
              width={44}
              height={44}
              loading="lazy"
              className="size-11 shrink-0 rounded-md bg-muted object-cover"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-sm">{song.name}</span>
              <span className="block truncate text-muted-foreground text-sm">{song.artist}</span>
            </span>
            <span className="text-muted-foreground text-sm tabular-nums">{song.length}</span>
          </li>
        ))}
      </ul>
      <ProgressiveBlur side="top" blur={16} className="h-24 bg-linear-to-b from-card/80" />
      <h3 className="pointer-events-none absolute inset-x-5 top-5 font-display font-semibold text-xl tracking-tight">
        Recently played
      </h3>
      <ProgressiveBlur className="h-32" />
    </div>
  );
}

function ProgressiveBlurImageDemo() {
  return (
    <figure className="relative aspect-[4/3] w-full max-w-lg [clip-path:inset(0_round_1.25rem)]">
      <img
        src={photo(scenes.balloons, 512, 384)}
        alt="Hot air balloons rising over a valley of rock chimneys at sunrise"
        className="size-full object-cover"
      />
      <ProgressiveBlur blur={32} className="h-[46%] bg-linear-to-t from-black/45" />
      <figcaption className="absolute inset-x-6 bottom-5 text-white">
        <p className="font-display font-semibold text-2xl tracking-tight">First light</p>
        <p className="mt-1 text-sm text-white/80">Göreme, 5:40. Every basket is down by eight.</p>
      </figcaption>
    </figure>
  );
}

const paints = [
  { name: "Brick", color: "oklch(0.55 0.15 35)" },
  { name: "Marigold", color: "oklch(0.8 0.16 80)" },
  { name: "Fern", color: "oklch(0.6 0.13 145)" },
  { name: "Lagoon", color: "oklch(0.62 0.1 205)" },
  { name: "Denim", color: "oklch(0.48 0.1 255)" },
  { name: "Fig", color: "oklch(0.42 0.11 340)" },
  { name: "Clay", color: "oklch(0.72 0.08 45)" },
  { name: "Moss", color: "oklch(0.5 0.08 120)" },
];

function ProgressiveBlurSidesDemo() {
  return (
    <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border bg-card has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background">
      <ul
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to take focus to be scrolled with the keyboard
        tabIndex={0}
        aria-label="Paint samples"
        className="flex gap-3 overflow-x-auto overscroll-x-contain px-24 py-6 focus-visible:outline-hidden"
      >
        {paints.map((paint) => (
          <li key={paint.name} className="w-28 shrink-0">
            <span
              aria-hidden="true"
              className="block aspect-[4/5] rounded-lg"
              style={{ backgroundColor: paint.color }}
            />
            <span className="mt-2 block font-medium text-sm">{paint.name}</span>
          </li>
        ))}
      </ul>
      <ProgressiveBlur side="start" blur={16} />
      <ProgressiveBlur side="end" blur={16} />
    </div>
  );
}

const demos: DemoMap = {
  "progressive-blur": ProgressiveBlurDemo,
  "progressive-blur-image": ProgressiveBlurImageDemo,
  "progressive-blur-sides": ProgressiveBlurSidesDemo,
};

export default demos;
