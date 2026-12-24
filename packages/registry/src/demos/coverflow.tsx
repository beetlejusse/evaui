"use client";

import { PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Coverflow, CoverflowItem } from "@/components/ui/coverflow";

import { people, photo, scenes } from "./photos";
import type { DemoMap } from "./types";

const records = [
  { title: "Night Ferry", artist: "Low Tide Choir", photo: scenes.duskLake },
  { title: "Concrete Choir", artist: "Halden", photo: scenes.concrete },
  { title: "Slow Signal", artist: "Orla Quist", photo: scenes.tealPeak },
  { title: "Soft Machinery", artist: "Ida Sund", photo: scenes.marble },
  { title: "Tangerine Static", artist: "Night Bakery", photo: scenes.sunsetWalk },
  { title: "Paper Moons", artist: "Etta Kove", photo: scenes.ink },
  { title: "North Window", artist: "The Ferrymen", photo: scenes.fogForest },
];

function CoverflowDemo() {
  const [index, setIndex] = React.useState(3);
  return (
    <Coverflow
      aria-label="Records"
      defaultIndex={3}
      onIndexChange={setIndex}
      controls
      caption={
        <>
          <p className="font-medium">{records[index]?.title}</p>
          <p className="text-muted-foreground text-sm">{records[index]?.artist}</p>
        </>
      }
    >
      {records.map((record) => (
        <CoverflowItem key={record.title}>
          <img
            src={photo(record.photo, 240)}
            alt={`Cover of ${record.title} by ${record.artist}`}
            width={240}
            height={240}
            className="block aspect-square w-full rounded-md bg-muted object-cover shadow-xl"
          />
        </CoverflowItem>
      ))}
    </Coverflow>
  );
}

const specimens = [
  {
    glyph: "Rag",
    className: "font-bold font-display tracking-tighter",
    name: "Display",
    style: "Bold",
  },
  { glyph: "&", className: "font-sans font-light", name: "Text", style: "Light" },
  { glyph: "0;", className: "font-mono font-medium", name: "Code", style: "Medium" },
  { glyph: "Qq", className: "font-display font-light", name: "Display", style: "Light" },
  {
    glyph: "fi",
    className: "font-sans font-semibold italic",
    name: "Text",
    style: "Semibold italic",
  },
];

function CoverflowAngleDemo() {
  return (
    <Coverflow aria-label="Type specimens" itemWidth={210} rotate={22} defaultIndex={2}>
      {specimens.map((specimen) => (
        <CoverflowItem key={specimen.glyph}>
          <div className="flex aspect-[3/4] flex-col justify-between rounded-xl border bg-card p-5">
            <p className="flex justify-between text-sm">
              {specimen.name}
              <span className="text-muted-foreground">{specimen.style}</span>
            </p>
            <p className={`text-8xl leading-none ${specimen.className}`}>{specimen.glyph}</p>
          </div>
        </CoverflowItem>
      ))}
    </Coverflow>
  );
}

const talks = [
  { title: "Reading code out loud", by: people.daniel.name, time: "24:10", photo: scenes.code },
  { title: "Orbits on paper", by: people.amara.name, time: "31:42", photo: scenes.earth },
  { title: "Notes on an engine", by: people.maya.name, time: "18:05", photo: scenes.circuit },
  { title: "Hopping frequencies", by: people.priya.name, time: "27:33", photo: scenes.mixer },
];

function CoverflowFlatDemo() {
  return (
    <Coverflow aria-label="Talks" itemWidth={340} rotate={0} defaultIndex={1} controls>
      {talks.map((talk) => (
        <CoverflowItem key={talk.title}>
          <a
            href={`#coverflow-demo-${talk.title.split(" ")[0]?.toLowerCase()}`}
            className="relative flex aspect-video flex-col justify-end overflow-hidden rounded-xl border bg-muted p-5 text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <img
              src={photo(talk.photo, 340, 191)}
              alt=""
              className="absolute inset-0 size-full object-cover"
            />
            {/* Darkens the lower half, so the title reads on any photograph. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent"
            />
            <span className="relative font-display font-semibold text-xl tracking-tight">
              {talk.title}
            </span>
            <span className="relative mt-1 flex items-center gap-2 text-sm text-white/80">
              <HugeiconsIcon
                icon={PlayIcon}
                strokeWidth={2}
                aria-hidden="true"
                className="size-3.5 shrink-0"
              />
              {talk.by}, {talk.time}
            </span>
          </a>
        </CoverflowItem>
      ))}
    </Coverflow>
  );
}

const demos: DemoMap = {
  coverflow: CoverflowDemo,
  "coverflow-angle": CoverflowAngleDemo,
  "coverflow-flat": CoverflowFlatDemo,
};

export default demos;
