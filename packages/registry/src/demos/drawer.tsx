"use client";

import { ProgressCircle } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { MinusSignIcon, PlusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

import { SettingRow, compass, panel } from "./scene";
import type { DemoMap } from "./types";

const GOAL_MIN = 15;
const GOAL_MAX = 240;
const GOAL_STEP = 15;

const FOCUSED_TODAY = 55;

function DrawerDemo() {
  const [goal, setGoal] = React.useState(90);
  const [draft, setDraft] = React.useState(goal);

  const adjust = (delta: number) =>
    setDraft((value) => Math.min(GOAL_MAX, Math.max(GOAL_MIN, value + delta)));

  return (
    <Drawer
      onOpenChange={(open) => {
        // Start every visit from the saved value, so Cancel discards the draft.
        if (open) setDraft(goal);
      }}
    >
      <div className={cn(panel, "flex max-w-md items-center gap-6 p-6 max-sm:flex-col")}>
        <ProgressCircle
          value={Math.min(FOCUSED_TODAY, goal)}
          max={goal}
          size={132}
          thickness={11}
          aria-label="Focus time today"
          getValueLabel={() => `${FOCUSED_TODAY} of ${goal} minutes`}
        >
          <span className="grid justify-items-center">
            <span className="font-semibold text-3xl tabular-nums tracking-tight">
              {FOCUSED_TODAY}
            </span>
            <span className="text-muted-foreground text-xs">of {goal} min</span>
          </span>
        </ProgressCircle>
        <div className="grid gap-1 max-sm:justify-items-center max-sm:text-center">
          <p className="font-semibold text-lg leading-tight">
            {goal > FOCUSED_TODAY ? `${goal - FOCUSED_TODAY} minutes to go` : "Goal reached"}
          </p>
          <p className="text-pretty text-muted-foreground text-sm">
            Four days in a row. Your longest stretch today was 40 minutes.
          </p>
          <DrawerTrigger asChild>
            <Button variant="outline" size="sm" className="mt-3 w-fit">
              Change goal
            </Button>
          </DrawerTrigger>
        </div>
      </div>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Daily focus goal</DrawerTitle>
            <DrawerDescription>
              How much uninterrupted time you want to protect each day.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex items-center justify-center gap-4 p-4">
            <Button
              variant="outline"
              size="icon"
              className="size-8 shrink-0 rounded-full"
              onClick={() => adjust(-GOAL_STEP)}
              disabled={draft <= GOAL_MIN}
            >
              <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} aria-hidden="true" />
              <span className="sr-only">Decrease by {GOAL_STEP} minutes</span>
            </Button>
            <div className="flex-1 text-center">
              <output className="block font-bold text-6xl tabular-nums tracking-tighter">
                {draft}
                <span className="sr-only"> minutes per day</span>
              </output>
              <div aria-hidden="true" className="text-muted-foreground text-xs uppercase">
                Minutes per day
              </div>
            </div>
            <Button
              variant="outline"
              size="icon"
              className="size-8 shrink-0 rounded-full"
              onClick={() => adjust(GOAL_STEP)}
              disabled={draft >= GOAL_MAX}
            >
              <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} aria-hidden="true" />
              <span className="sr-only">Increase by {GOAL_STEP} minutes</span>
            </Button>
          </div>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button onClick={() => setGoal(draft)}>Save goal</Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

const directions = ["top", "right", "bottom", "left"] as const;

function DrawerDirectionsDemo() {
  return (
    <div className={compass.root}>
      {directions.map((direction) => (
        <Drawer key={direction} direction={direction}>
          <DrawerTrigger asChild>
            <Button variant="outline" className={cn("capitalize", compass[direction])}>
              {direction}
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
              <DrawerDescription>
                Drag this panel toward the {direction} edge to dismiss it.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="outline">Close</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}

const regions = [
  "Washington, D.C., USA",
  "San Francisco, USA",
  "Portland, USA",
  "Montreal, Canada",
  "São Paulo, Brazil",
  "Dublin, Ireland",
  "London, United Kingdom",
  "Paris, France",
  "Frankfurt, Germany",
  "Stockholm, Sweden",
  "Cape Town, South Africa",
  "Mumbai, India",
  "Singapore",
  "Seoul, South Korea",
  "Tokyo, Japan",
  "Sydney, Australia",
];

function DrawerScrollDemo() {
  const [region, setRegion] = React.useState("Frankfurt, Germany");

  return (
    <Drawer>
      <SettingRow title="Deploy region" detail="Where your functions run">
        <DrawerTrigger asChild>
          <Button variant="outline">Region: {region}</Button>
        </DrawerTrigger>
      </SettingRow>
      <DrawerContent>
        <div className="mx-auto flex min-h-0 w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Deploy region</DrawerTitle>
            <DrawerDescription>
              Where your functions run. Pick the one closest to your users.
            </DrawerDescription>
          </DrawerHeader>
          <div className="grid gap-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-4">
            {regions.map((name) => (
              <DrawerClose asChild key={name}>
                <Button
                  variant="ghost"
                  className="justify-between font-normal"
                  aria-pressed={name === region}
                  onClick={() => setRegion(name)}
                >
                  {name}
                  {name === region ? (
                    <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} aria-hidden="true" />
                  ) : null}
                </Button>
              </DrawerClose>
            ))}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

const demos: DemoMap = {
  drawer: DrawerDemo,
  "drawer-directions": DrawerDirectionsDemo,
  "drawer-scroll": DrawerScrollDemo,
};

export default demos;
