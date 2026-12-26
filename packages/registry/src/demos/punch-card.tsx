"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { PunchCard } from "@/components/ui/punch-card";

import type { DemoMap } from "./types";

function Cup() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path
        d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Zm11 1.5h1.5a2.5 2.5 0 0 1 0 5H16M9 3v2.5M12.5 3v2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PunchCardDemo() {
  const [punches, setPunches] = React.useState(6);
  const full = punches >= 9;

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <PunchCard
        interactive
        allowUndo
        total={9}
        value={punches}
        onValueChange={setPunches}
        title="Kiln Coffee"
        description="Nine coffees and the tenth is on us."
        reward={<Cup />}
      />
      <div className="flex items-center gap-3">
        <Button size="sm" disabled={full} onClick={() => setPunches((value) => value + 1)}>
          Buy a coffee
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setPunches(0)}>
          New card
        </Button>
      </div>
    </div>
  );
}

const steps = ["Create a workspace", "Invite a teammate", "Connect a repository", "Ship a preview"];

function PunchCardChecklistDemo() {
  const [done, setDone] = React.useState(1);

  return (
    <div className="flex w-full @lg:flex-row flex-col items-center justify-center gap-8">
      <PunchCard
        total={steps.length}
        value={done}
        columns={4}
        shape="star"
        color="oklch(0.9 0.06 250)"
        ink="oklch(0.3 0.09 262)"
        title="Getting started"
        description={`${done} of ${steps.length} steps done`}
        className="max-w-64"
      />
      <ol className="flex flex-col gap-1 text-sm">
        {steps.map((step, index) => (
          <li key={step}>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-muted">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={index < done}
                // Steps are finished in order, like punches.
                disabled={index > done || index < done - 1}
                onChange={(event) => setDone(event.target.checked ? index + 1 : index)}
              />
              {step}
            </label>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PunchCardShapesDemo() {
  return (
    <div className="grid w-full max-w-xl @md:grid-cols-2 gap-6">
      <PunchCard
        interactive
        total={8}
        defaultValue={3}
        columns={4}
        shape="heart"
        color="oklch(0.9 0.06 15)"
        ink="oklch(0.36 0.12 15)"
        title="Flower club"
        description="Every eighth bunch is free."
      />
      <PunchCard
        interactive
        total={8}
        defaultValue={5}
        columns={4}
        shape="square"
        color="oklch(0.29 0.02 265)"
        ink="oklch(0.93 0.02 95)"
        title="Night Records"
        description="Eight LPs, then one on the house."
      />
    </div>
  );
}

const demos: DemoMap = {
  "punch-card": PunchCardDemo,
  "punch-card-checklist": PunchCardChecklistDemo,
  "punch-card-shapes": PunchCardShapesDemo,
};

export default demos;
