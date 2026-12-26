"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Starfield } from "@/components/ui/starfield";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

/** `dark` turns every token inside, so it is night here on a light page too. */
const night = "dark relative isolate overflow-hidden bg-background text-foreground";

function StarfieldDemo() {
  return (
    <div className={cn(night, "h-[30rem] w-full px-6 pt-28 text-center @lg:pt-32")}>
      <Starfield density={5} />
      {/* The edge of a planet with the light behind it. */}
      <div
        aria-hidden="true"
        className="-translate-x-1/2 -z-10 absolute top-[72%] left-1/2 aspect-square w-[max(56rem,150%)] rounded-full bg-[radial-gradient(60%_24%_at_50%_0%,color-mix(in_oklab,var(--primary)_24%,var(--background)),var(--background))] shadow-[0_-1px_0_color-mix(in_oklab,var(--primary)_60%,white),0_-6px_28px_color-mix(in_oklab,var(--primary)_70%,transparent),0_-32px_110px_color-mix(in_oklab,var(--primary)_40%,transparent)]"
      />
      <p className="text-muted-foreground text-sm">Launching 14 March</p>
      <h3 className="mx-auto mt-4 max-w-2xl text-balance font-display font-semibold text-4xl tracking-tight @lg:text-6xl">
        Room to think, at last
      </h3>
    </div>
  );
}

function StarfieldWarpDemo() {
  const [fast, setFast] = React.useState(false);
  return (
    <div className={cn(night, "flex h-80 w-full flex-col justify-between rounded-xl border p-5")}>
      <Starfield mode="warp" density={4} speed={fast ? 6 : 1} />
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 font-mono text-muted-foreground text-xs">
        <p>Heading for Proxima b</p>
        <p aria-live="polite">{fast ? "Arriving in 4 minutes" : "Arriving in 75,000 years"}</p>
      </div>
      <Button
        variant="secondary"
        className="self-center"
        onClick={() => setFast((value) => !value)}
      >
        {fast ? "Drop to cruising speed" : "Engage"}
      </Button>
    </div>
  );
}

function StarfieldCardDemo() {
  return (
    <div
      className={cn(
        night,
        "flex h-60 w-full max-w-md flex-col justify-between rounded-xl border bg-card"
      )}
    >
      <Starfield color="var(--primary)" density={9} parallax={8} speed={0.6} />
      <div className="flex items-center justify-between gap-4 p-6 text-sm">
        <p className="font-medium">Night shift</p>
        <p className="text-muted-foreground tabular-nums">02:00 to 05:00</p>
      </div>
      {/* The sky fades out behind the words. */}
      <div className="bg-linear-to-t from-60% from-card to-transparent px-6 pt-12 pb-6">
        <p className="font-semibold text-3xl tracking-tight">14 jobs</p>
        <p className="mt-1 text-muted-foreground text-sm">Queued for when the cluster is quiet</p>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  starfield: StarfieldDemo,
  "starfield-warp": StarfieldWarpDemo,
  "starfield-card": StarfieldCardDemo,
};

export default demos;
