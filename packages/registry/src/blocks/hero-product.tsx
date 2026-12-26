"use client";

import {
  Analytics01Icon,
  Archive01Icon,
  Database01Icon,
  News01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Button } from "@/components/ui/button";
import { BrowserFrame } from "@/components/ui/device-frame";
import { GridBeams } from "@/components/ui/grid-beams";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { Sparkline } from "@/components/ui/sparkline";
import { TextHighlight } from "@/components/ui/text-highlight";
import { TextReveal } from "@/components/ui/text-reveal";
import { cn } from "@/lib/utils";

const menu = [
  { name: "This week", icon: News01Icon },
  { name: "Past briefs", icon: Archive01Icon },
  { name: "Metrics", icon: Analytics01Icon },
  { name: "Sources", icon: Database01Icon },
  { name: "Readers", icon: UserMultiple02Icon },
];

const signups = [38, 41, 36, 40, 39, 42, 40, 58, 66, 71, 69, 76, 78];

const moved = [
  { name: "Sign-ups", value: "4,810", change: "+12%", good: true, data: signups },
  {
    name: "Trials",
    value: "1,204",
    change: "+8%",
    good: true,
    data: [52, 50, 54, 53, 55, 58, 61, 60, 64, 66],
  },
  {
    name: "Churn",
    value: "1.8%",
    change: "−0.4",
    good: true,
    data: [29, 28, 28, 26, 25, 25, 23, 21, 20, 18],
  },
  {
    name: "Checkout errors",
    value: "0.9%",
    change: "+0.5",
    good: false,
    data: [4, 4, 3, 4, 4, 5, 4, 8, 11, 9],
  },
];

/** The product itself, built from components. Swap it for a screenshot any time. */
function BriefPreview() {
  return (
    <div
      role="img"
      aria-label="A brief for week 50: sign-ups rose 12% after the new pricing page went live."
      className="grid h-[34rem] text-sm md:grid-cols-[12rem_minmax(0,1fr)] lg:grid-cols-[12rem_minmax(0,1fr)_17rem]"
    >
      <div className="hidden border-e bg-muted/30 p-3 md:block">
        <p className="flex items-center gap-2 px-2 py-2 font-semibold tracking-tight">
          <AppLogo className="size-5" />
          <AppName fallback="Your app" />
        </p>
        <ul className="mt-3 space-y-0.5">
          {menu.map((item, index) => (
            <li
              key={item.name}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-muted-foreground",
                index === 0 && "bg-accent text-accent-foreground"
              )}
            >
              <HugeiconsIcon icon={item.icon} strokeWidth={1.8} className="size-4" />
              {item.name}
            </li>
          ))}
        </ul>
      </div>

      <div className="px-6 py-8 sm:px-12 sm:py-11">
        <p className="text-muted-foreground">Week 50, December 7 to 13</p>
        <p className="mt-3 text-balance font-semibold text-2xl leading-tight tracking-tight sm:text-3xl">
          One page did what three campaigns could not
        </p>
        <p className="mt-5 text-pretty text-base leading-relaxed">
          Sign-ups rose{" "}
          <TextHighlight delay={0.9} className="font-medium">
            12% to 4,810
          </TextHighlight>{" "}
          <Sparkline
            data={signups}
            className="mx-1 inline-block h-[0.95em] w-14 translate-y-[0.1em]"
          />{" "}
          and almost all of it came after Tuesday, when the new pricing page went live.
        </p>
        <p className="mt-4 text-pretty text-base text-muted-foreground leading-relaxed">
          Nothing else moved as much. Churn is at its lowest since March, and support answered in
          under an hour on every weekday.
        </p>
        <p className="mt-8 font-medium">Worth a look</p>
        <ul className="mt-2 divide-y border-y">
          <li className="py-3">
            Checkout errors doubled on Safari 19
            <span className="block text-muted-foreground">
              Likely cause: the release on Thursday. Fixed on Friday.
            </span>
          </li>
          <li className="py-3">
            Halverson is down to 13 active seats
            <span className="block text-muted-foreground">Renewal is on January 14.</span>
          </li>
        </ul>
      </div>

      <div className="hidden border-s p-6 lg:block">
        <p className="font-medium">What moved</p>
        <ul className="mt-3 divide-y">
          {moved.map((metric) => (
            <li key={metric.name} className="flex items-end justify-between gap-4 py-4">
              <span>
                <span className="block text-muted-foreground text-xs">{metric.name}</span>
                <span className="mt-1 block font-medium text-xl tabular-nums tracking-tight">
                  {metric.value}
                </span>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    metric.good
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  )}
                >
                  {metric.change}
                </span>
              </span>
              <Sparkline data={metric.data} variant="area" showLast className="h-9 w-24" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** A left-aligned opening with the product below it, running off the fold. */
export default function HeroProduct() {
  const [paused, setPaused] = React.useState(false);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-background text-foreground"
    >
      <GridBeams
        paused={paused}
        className="h-[44rem] [mask-image:linear-gradient(to_bottom,black_40%,transparent)]"
      />

      <div className="mx-auto max-w-6xl px-6 pt-24 sm:pt-32">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end">
          <TextReveal
            as="h1"
            id="hero-title"
            trigger="mount"
            effect="mask"
            duration={0.9}
            className="text-balance font-semibold text-5xl leading-[0.98] tracking-[-0.045em] sm:text-7xl"
          >
            Read the week in four minutes
          </TextReveal>
          <div>
            <p className="text-pretty text-lg text-muted-foreground leading-relaxed">
              <AppName fallback="Your app" /> turns your metrics into one written page: what moved,
              why it moved, and what to do about it.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="#signup">Start free</a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#demo">See how it works</a>
              </Button>
            </div>
          </div>
        </div>

        <div className="relative mt-16 sm:mt-20">
          <BrowserFrame url="app.example.com/briefs/50" className="rounded-b-none border-b-0">
            <BriefPreview />
          </BrowserFrame>
          <MotionToggle
            paused={paused}
            onPausedChange={setPaused}
            label="background"
            className="absolute end-4 bottom-4"
          />
        </div>
      </div>
    </section>
  );
}
