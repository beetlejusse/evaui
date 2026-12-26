"use client";

import { AppLogo } from "@/components/ui/app-logo";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { Orbit, OrbitItem, OrbitRing } from "@/components/ui/orbit";
import { cn } from "@/lib/utils";

import { AppIcon, type AppIconName, appLabel } from "./app-icons";
import { type Person, people } from "./photos";
import type { DemoMap } from "./types";

const inner: AppIconName[] = ["mail", "calendar", "chat"];
const outer: AppIconName[] = ["database", "code", "payments", "storage", "notes", "analytics"];

/** Each ring is a faint disc, so the rings read as layers instead of outlines. */
const disc =
  "bg-[radial-gradient(closest-side,transparent_45%,color-mix(in_oklab,var(--foreground)_4%,transparent))]";

function App({ name }: { name: AppIconName }) {
  return (
    <OrbitItem className="group">
      <AppIcon
        name={name}
        className="size-10 transition-[scale] duration-200 ease-out group-hover:scale-110 @lg:size-13"
      />
      <span className="-translate-x-1/2 pointer-events-none absolute top-full left-1/2 mt-2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 font-medium text-background text-xs opacity-0 transition-opacity duration-150 group-hover:opacity-100">
        {appLabel(name)}
      </span>
    </OrbitItem>
  );
}

function OrbitDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="@container w-full max-w-5xl">
      <div className="grid items-center gap-8 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="@max-3xl:text-center">
          <h3 className="text-balance font-display font-semibold text-4xl leading-[1.05] tracking-tight @3xl:text-5xl">
            Everything you already use, in one place
          </h3>
          <p className="mt-5 max-w-sm text-pretty text-muted-foreground @max-3xl:mx-auto">
            Nine connections are ready to switch on. The rest take an API key and a minute.
          </p>
          <div className="mt-7 flex items-center gap-3 @max-3xl:justify-center">
            <Button>Connect an app</Button>
            <MotionToggle paused={paused} onPausedChange={setPaused} label="orbit" />
          </div>
        </div>
        <Orbit paused={paused} pauseOnHover className="@container w-full py-8">
          <span
            aria-hidden="true"
            className="size-[min(22rem,80cqi)] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_26%,transparent),transparent)]"
          />
          <OrbitRing
            radius="min(12.25rem, 42cqi)"
            duration={60}
            reverse
            angle={18}
            trail
            trailColor="color-mix(in oklab, var(--foreground) 45%, transparent)"
            className={disc}
          >
            {outer.map((name) => (
              <App key={name} name={name} />
            ))}
          </OrbitRing>
          <OrbitRing radius="min(6.75rem, 24cqi)" duration={36} trail className={disc}>
            {inner.map((name) => (
              <App key={name} name={name} />
            ))}
          </OrbitRing>
          <AppLogo
            variant="tile"
            className="size-16 @lg:size-22 shadow-[0_18px_50px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
          />
        </Orbit>
      </div>
    </div>
  );
}

function Reader({ person, className }: { person: Person; className?: string }) {
  return (
    <OrbitItem>
      <img
        src={person.avatar}
        alt={person.name}
        width={56}
        height={56}
        className={cn(
          "rounded-full bg-muted object-cover shadow-[0_0_0_3px_var(--background),0_0_0_4px_color-mix(in_oklab,var(--foreground)_18%,transparent),0_10px_24px_-6px_rgb(0_0_0/0.5)]",
          className
        )}
      />
      <span
        aria-hidden="true"
        className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-background bg-emerald-500"
      />
    </OrbitItem>
  );
}

function OrbitPausedDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="@container relative w-full max-w-lg">
      <Orbit paused={paused} className="py-8">
        <OrbitRing
          radius="min(11rem, 42cqi)"
          duration={80}
          trail
          className={disc}
          trailColor="color-mix(in oklab, var(--foreground) 40%, transparent)"
        >
          {[people.maya, people.daniel, people.priya, people.amara].map((person) => (
            <Reader key={person.name} person={person} className="size-12 @md:size-14" />
          ))}
        </OrbitRing>
        <OrbitRing
          radius="min(6rem, 24cqi)"
          duration={52}
          reverse
          angle={40}
          trail
          className={disc}
          trailColor="color-mix(in oklab, var(--foreground) 40%, transparent)"
        >
          {[people.lucas, people.elena, people.jonas].map((person) => (
            <Reader key={person.name} person={person} className="size-10 @md:size-11" />
          ))}
        </OrbitRing>
        <p className="text-center">
          <span className="block font-display font-semibold text-5xl leading-none tracking-tight">
            7
          </span>
          <span className="mt-1.5 block text-muted-foreground text-sm">reading now</span>
        </p>
      </Orbit>
      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="readers"
        className="absolute end-0 bottom-0"
      />
    </div>
  );
}

const rings = [
  { radius: 130, moons: ["size-3"] },
  { radius: 190, moons: ["size-5", "size-2"] },
  { radius: 250, moons: ["size-3", "size-7", "size-2"] },
  { radius: 310, moons: ["size-4", "size-2.5", "size-3"] },
];

function OrbitHorizonDemo() {
  return (
    <div
      aria-hidden="true"
      className="relative h-88 w-full max-w-3xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_14%_86%,transparent)]"
    >
      <span className="-translate-x-1/2 absolute bottom-0 left-1/2 h-72 w-[42rem] translate-y-1/3 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_34%,transparent),transparent)]" />
      {/* The center sits on the lower edge, so only the upper half shows. */}
      <Orbit className="-translate-x-1/2 absolute top-10.5 left-1/2">
        {rings.map((ring, index) => (
          <OrbitRing
            key={ring.radius}
            radius={ring.radius}
            duration={40 + index * 22}
            reverse={index % 2 === 1}
            angle={index * 47 - 60}
            trail
            trailColor="color-mix(in oklab, var(--primary) 80%, transparent)"
          >
            {ring.moons.map((size) => (
              <OrbitItem
                key={size}
                className={cn(
                  "rounded-full bg-[radial-gradient(circle_at_35%_28%,color-mix(in_oklab,var(--primary)_12%,white),color-mix(in_oklab,var(--primary)_55%,white)_45%,color-mix(in_oklab,var(--primary)_60%,black))] shadow-[0_4px_12px_rgb(0_0_0/0.35)]",
                  size
                )}
              />
            ))}
          </OrbitRing>
        ))}
        <span className="size-40 rounded-full bg-[radial-gradient(circle_at_50%_0%,color-mix(in_oklab,var(--primary)_35%,white),var(--primary)_38%,color-mix(in_oklab,var(--primary)_55%,black)_85%)] shadow-[0_0_90px_8px_color-mix(in_oklab,var(--primary)_55%,transparent),inset_0_2px_6px_rgb(255_255_255/0.5)]" />
      </Orbit>
      <span className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(to_right,transparent,color-mix(in_oklab,var(--primary)_70%,white),transparent)]" />
    </div>
  );
}

const demos: DemoMap = {
  orbit: OrbitDemo,
  "orbit-paused": OrbitPausedDemo,
  "orbit-horizon": OrbitHorizonDemo,
};

export default demos;
