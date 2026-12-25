"use client";

import * as React from "react";

import { CommandSnippet } from "@/components/ui/command-snippet";
import { HaloButton } from "@/components/ui/halo-button";
import { LiveIndicator } from "@/components/ui/live-indicator";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { PixelFlame } from "@/components/ui/pixel-flame";
import { PixelText } from "@/components/ui/pixel-text";
import { StatTile, StatTileGroup } from "@/components/ui/stat-tile";

const grid =
  "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)";
const fade = "radial-gradient(75% 65% at 50% 25%, #000, transparent)";

/** A pixel fire, a headline to match, and the one command that starts it all. */
export default function HeroPixel() {
  const [paused, setPaused] = React.useState(false);

  return (
    <section
      aria-labelledby="hero-pixel-title"
      className="relative isolate overflow-hidden bg-background text-foreground"
    >
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-size-[24px_24px] opacity-60"
        style={{ backgroundImage: grid, maskImage: fade, WebkitMaskImage: fade }}
      />
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-x-0 top-0 h-80 bg-[radial-gradient(45%_100%_at_50%_0%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent)]"
      />
      <div className="mx-auto flex max-w-5xl flex-col items-center px-6 pt-20 pb-16 text-center sm:pt-24">
        <PixelFlame paused={paused} className="w-20" />
        <LiveIndicator pulse={!paused} className="mt-6">
          1.2 billion tokens counted today
        </LiveIndicator>
        <PixelText asChild>
          <h1
            id="hero-pixel-title"
            className="mt-5 max-w-3xl text-balance font-medium text-5xl leading-[1.1] sm:text-7xl"
          >
            Where did the tokens <span className="text-primary">go</span>?
          </h1>
        </PixelText>
        <p className="mt-6 max-w-xl text-pretty text-lg text-muted-foreground">
          Cinder reads the logs your coding agents already keep, adds them up, and shows what every
          project really used.
        </p>
        <div className="mt-8 flex max-w-full flex-wrap items-center justify-center gap-4">
          <CommandSnippet size="lg" command="npx cinder@latest" />
          <HaloButton paused={paused} asChild className="h-12">
            <a href="#board">See the board</a>
          </HaloButton>
        </div>
        <p className="mt-4 text-muted-foreground text-sm">Works on macOS, Linux and Windows</p>
        <StatTileGroup className="mt-16">
          <StatTile align="center" value="1.18B" label="tokens today" />
          <StatTile align="center" value="2,140" label="people counting" />
          <StatTile align="center" value="196B" label="tokens so far" />
          <StatTile align="center" value="40+" label="agents supported" />
        </StatTileGroup>
      </div>
      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="background"
        className="absolute end-6 top-6"
      />
    </section>
  );
}
