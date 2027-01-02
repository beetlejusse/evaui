"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Zipper } from "@/components/ui/zipper";

import { photo, scenes } from "./photos";
import type { DemoMap } from "./types";

function ZipperDemo() {
  return (
    <Zipper
      size="lg"
      aria-label="Unzip the invitation"
      className="h-72 w-full max-w-lg"
      cover={
        <div className="flex h-full flex-col justify-between p-5">
          <p className="font-medium text-xs uppercase tracking-[0.16em] opacity-80">
            Members preview
          </p>
          <p className="self-end font-display font-semibold text-xl tracking-tight">Pull to open</p>
        </div>
      }
    >
      <div className="flex h-full flex-col items-start justify-center gap-3 p-6">
        <p className="text-muted-foreground text-sm">You are on the list.</p>
        <p className="font-display font-semibold text-2xl tracking-tight">
          Autumn drop, 14 October
        </p>
        <Button size="sm">Add to calendar</Button>
      </div>
    </Zipper>
  );
}

function ZipperVerticalDemo() {
  return (
    <Zipper
      orientation="vertical"
      defaultValue={35}
      color="oklch(0.27 0.03 255)"
      teeth="oklch(0.78 0.1 85)"
      aria-label="Unzip the tent"
      className="h-80 w-full max-w-64"
      cover={
        <p className="absolute bottom-4 left-4 max-w-16 font-medium text-white/80 text-xs uppercase leading-snug tracking-[0.16em]">
          Tent door
        </p>
      }
    >
      <img
        src={photo(scenes.milkyWay, 256, 320)}
        alt="The Milky Way over a ridge of dark mountains"
        width={256}
        height={320}
        loading="lazy"
        decoding="async"
        className="size-full object-cover"
      />
    </Zipper>
  );
}

function ZipperControlledDemo() {
  const [value, setValue] = React.useState(0);
  const [opened, setOpened] = React.useState(0);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Zipper
        value={value}
        onValueChange={setValue}
        onOpenChange={(open) => {
          if (open) setOpened((count) => count + 1);
        }}
        color="oklch(0.62 0.17 45)"
        aria-label="Unzip the pencil case"
        className="h-40"
        cover={
          <p className="absolute top-4 left-5 font-display font-semibold text-black/80 text-lg tracking-tight">
            Pencil case
          </p>
        }
      >
        <ul className="flex h-full items-center justify-center gap-6 text-muted-foreground text-sm">
          <li>2B pencil</li>
          <li>Eraser</li>
          <li>Ruler</li>
        </ul>
      </Zipper>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setValue(100)}>
          Unzip
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue(0)}>
          Zip up
        </Button>
        <p className="ms-auto text-muted-foreground text-sm tabular-nums">
          {Math.round(value)}% open, opened {opened} {opened === 1 ? "time" : "times"}
        </p>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  zipper: ZipperDemo,
  "zipper-vertical": ZipperVerticalDemo,
  "zipper-controlled": ZipperControlledDemo,
};

export default demos;
