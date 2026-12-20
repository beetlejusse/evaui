"use client";

import { AspectRatio } from "@/components/ui/aspect-ratio";

import { photo, scenes } from "./photos";
import type { DemoMap } from "./types";

function AspectRatioDemo() {
  return (
    <figure className="w-full max-w-md">
      <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg border bg-muted">
        <img
          src={photo(scenes.lake, 448, 252)}
          alt="A rowing boat on a turquoise lake below steep mountains"
          className="size-full object-cover"
        />
      </AspectRatio>
      <figcaption className="mt-2 text-center text-muted-foreground text-sm">
        A 16 / 9 cover that keeps its shape at any width.
      </figcaption>
    </figure>
  );
}

const covers = [
  { title: "Night Shift", src: photo(scenes.milkyWay, 120) },
  { title: "Tidewater", src: photo(scenes.surf, 120) },
  { title: "Golden Hour", src: photo(scenes.hazyHills, 120) },
];

function AspectRatioSquareDemo() {
  return (
    <ul className="grid w-full max-w-sm grid-cols-3 gap-3">
      {covers.map((cover) => (
        <li key={cover.title} className="min-w-0">
          <AspectRatio ratio={1} className="overflow-hidden rounded-lg border bg-muted">
            <img src={cover.src} alt="" className="size-full object-cover" />
          </AspectRatio>
          <p className="mt-2 truncate font-medium text-sm">{cover.title}</p>
        </li>
      ))}
    </ul>
  );
}

function AspectRatioPhotoDemo() {
  return (
    <div className="w-full max-w-xs">
      <AspectRatio ratio={4 / 3} className="overflow-hidden rounded-lg border bg-muted">
        <img
          src={photo(scenes.goldenGate, 320, 240)}
          alt="The Golden Gate Bridge from the hills above it, at dusk"
          className="size-full object-cover"
        />
      </AspectRatio>
    </div>
  );
}

const demos: DemoMap = {
  "aspect-ratio": AspectRatioDemo,
  "aspect-ratio-square": AspectRatioSquareDemo,
  "aspect-ratio-photo": AspectRatioPhotoDemo,
};

export default demos;
