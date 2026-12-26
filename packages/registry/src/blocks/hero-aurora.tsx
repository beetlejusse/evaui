"use client";

import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AppName } from "@/components/ui/app-logo";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { TextReveal } from "@/components/ui/text-reveal";

/** Portraits from Unsplash. Use your own readers. */
const readers = [
  {
    initials: "ML",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces&q=80&auto=format",
  },
  {
    initials: "TH",
    image:
      "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=96&h=96&fit=crop&crop=faces&q=80&auto=format",
  },
  {
    initials: "IO",
    image:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=96&h=96&fit=crop&crop=faces&q=80&auto=format",
  },
  {
    initials: "JW",
    image:
      "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=96&h=96&fit=crop&crop=faces&q=80&auto=format",
  },
];

/** A centered opening section under slow northern light. */
export default function HeroAurora() {
  const [paused, setPaused] = React.useState(false);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-background text-foreground"
    >
      <AuroraBackground
        paused={paused}
        className="[mask-image:linear-gradient(to_bottom,black_45%,transparent_92%)]"
      />

      <div className="mx-auto flex max-w-5xl flex-col items-center px-6 pt-28 pb-24 text-center sm:pt-40 sm:pb-36">
        <a
          href="#changelog"
          className="group inline-flex items-center gap-2 rounded-full border bg-background/60 py-1 ps-1 pe-3 text-sm outline-none backdrop-blur-sm transition-colors hover:bg-background/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span className="rounded-full bg-primary px-2.5 py-0.5 font-medium text-primary-foreground text-xs">
            New
          </span>
          Briefs now explain the why
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-3.5 text-muted-foreground transition-colors group-hover:text-foreground rtl:rotate-180"
          />
        </a>

        <TextReveal
          as="h1"
          id="hero-title"
          trigger="mount"
          effect="blur"
          stagger={0.09}
          className="mt-8 text-balance font-semibold text-5xl leading-[0.98] tracking-[-0.045em] sm:text-7xl lg:text-8xl"
        >
          Your metrics, written down.
        </TextReveal>

        <p className="mt-6 max-w-xl text-pretty text-foreground/80 text-lg leading-relaxed sm:text-xl">
          <AppName fallback="Your app" /> watches the numbers your team already tracks and sends one
          page every Monday: what moved, what caused it, and what to do next.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <a href="#signup">Start free</a>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-background/60 backdrop-blur-sm">
            <a href="#sample">Read a sample brief</a>
          </Button>
        </div>

        <div className="mt-14 flex flex-col items-center gap-3 text-muted-foreground text-sm sm:flex-row">
          <AvatarGroup aria-hidden="true">
            {readers.map(({ initials, image }) => (
              <Avatar key={initials}>
                <AvatarImage src={image} alt="" />
                <AvatarFallback className="text-[0.65rem]">{initials}</AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
          Opened every Monday by 2,400 teams
        </div>
      </div>

      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="background"
        className="absolute end-4 bottom-4 sm:end-6 sm:bottom-6"
      />
    </section>
  );
}
