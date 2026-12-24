"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { TopographyBackground } from "@/components/ui/topography-background";

/** A 404 page for people who walked off the map. */
export default function NotFound() {
  const [paused, setPaused] = React.useState(false);

  return (
    <main className="relative isolate flex min-h-svh flex-col justify-between overflow-hidden bg-background p-6 text-foreground sm:p-10">
      <TopographyBackground paused={paused} />

      <div className="flex items-start justify-between font-mono text-muted-foreground text-xs">
        <p>Error 404</p>
        <p className="text-end">
          40.4° N
          <br />
          4.04° W
        </p>
      </div>

      <div className="py-16">
        <h1 className="max-w-4xl text-balance font-semibold text-6xl leading-[0.95] tracking-[-0.045em] sm:text-8xl">
          You have walked off the map
        </h1>
        <p className="mt-6 max-w-md text-lg text-muted-foreground leading-relaxed">
          The page moved, or it was never drawn. Both ways back are short.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href="/">Go home</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#search">Search the site</a>
          </Button>
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div aria-hidden="true" className="font-mono text-muted-foreground text-xs">
          <span className="mb-1.5 block h-1.5 w-40 border border-current border-t-0" />
          <span className="flex w-40 justify-between">
            <span>0</span>
            <span>404 m</span>
          </span>
        </div>
        <MotionToggle paused={paused} onPausedChange={setPaused} label="background" />
      </div>
    </main>
  );
}
