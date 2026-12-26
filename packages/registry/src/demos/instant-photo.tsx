"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { InstantPhoto, type InstantPhotoActions } from "@/components/ui/instant-photo";

import { photo, scenes } from "./photos";
import type { DemoMap } from "./types";

function InstantPhotoDemo() {
  const first = React.useRef<InstantPhotoActions>(null);
  const second = React.useRef<InstantPhotoActions>(null);

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center justify-center">
        <InstantPhoto
          actionRef={first}
          src={photo(scenes.lake, 224)}
          alt="A wooden jetty reaching into a still mountain lake"
          caption="Braies, 6 am"
          tilt={-5}
          className="@md:w-56 w-40"
        />
        <InstantPhoto
          actionRef={second}
          src={photo(scenes.sunsetWalk, 224)}
          alt="A person walking a ridge against an orange sunset"
          caption="last light"
          tilt={4}
          duration={9}
          className="-ml-6 mt-10 @md:w-56 w-40"
        />
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            first.current?.reset();
            second.current?.reset();
          }}
        >
          Take another
        </Button>
        <p className="text-center text-muted-foreground text-xs">
          Pick a photo up and shake it to hurry it along.
        </p>
      </div>
    </div>
  );
}

const roll = [
  {
    id: scenes.poppies,
    alt: "Red poppies in a field of tall grass",
    caption: "June",
    tilt: -3,
    duration: 4,
  },
  {
    id: scenes.fogForest,
    alt: "Pine trees fading into thick fog",
    caption: "the pass",
    tilt: 2,
    duration: 6,
  },
  {
    id: scenes.seaSunset,
    alt: "Waves rolling onto a beach under a pink sky",
    caption: "day 9",
    tilt: -1.5,
    duration: 8,
  },
];

function InstantPhotoPortraitDemo() {
  return (
    <ul className="flex flex-wrap items-start justify-center gap-5">
      {roll.map((shot) => (
        <li key={shot.id}>
          <InstantPhoto
            src={photo(shot.id, 160, 200)}
            alt={shot.alt}
            caption={shot.caption}
            aspect={4 / 5}
            tilt={shot.tilt}
            duration={shot.duration}
            shake={false}
            className="w-36"
          />
        </li>
      ))}
    </ul>
  );
}

function InstantPhotoManualDemo() {
  const [developed, setDeveloped] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-6">
      <InstantPhoto
        trigger="manual"
        developed={developed}
        onDevelopedChange={setDeveloped}
        caption="You're invited"
        tilt={-2}
      >
        <div className="flex size-full flex-col justify-between bg-[linear-gradient(150deg,oklch(0.78_0.15_60),oklch(0.6_0.2_20))] p-4 text-white">
          <p className="font-medium text-xs uppercase tracking-[0.14em]">Saturday, 14 June</p>
          <p className="font-display font-semibold text-3xl leading-[0.95] tracking-tight">
            Rooftop
            <br />
            supper
          </p>
        </div>
      </InstantPhoto>
      <Button variant="outline" size="sm" onClick={() => setDeveloped((value) => !value)}>
        {developed ? "Hide it again" : "Reveal the invite"}
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  "instant-photo": InstantPhotoDemo,
  "instant-photo-portrait": InstantPhotoPortraitDemo,
  "instant-photo-manual": InstantPhotoManualDemo,
};

export default demos;
