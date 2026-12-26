"use client";

import { ArrowUp01Icon, LaptopIcon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";

import type { DemoMap } from "./types";

function BorderBeamDemo() {
  return (
    <div className="relative w-full max-w-sm rounded-lg border bg-card p-6">
      <p className="font-mono text-muted-foreground text-xs">Deployment 4f2c9e</p>
      <h3 className="mt-3 font-display font-semibold text-2xl tracking-tight">
        Building for production
      </h3>
      <p className="mt-2 text-muted-foreground text-sm">
        The light keeps running until the build does not.
      </p>
      <div className="mt-6 flex gap-2">
        <Button size="sm">View logs</Button>
        <Button size="sm" variant="ghost">
          Cancel
        </Button>
      </div>
      <BorderBeam />
    </div>
  );
}

const devices = [
  { name: "Studio laptop", left: "312 files left", icon: LaptopIcon },
  { name: "Phone", left: "48 photos left", icon: SmartPhone01Icon },
];

function BorderBeamPairDemo() {
  return (
    <div className="relative w-full max-w-md rounded-lg border bg-card p-6 pb-3">
      <p className="font-semibold text-lg tracking-tight">Syncing two devices</p>
      <p className="mt-1 text-muted-foreground text-sm">A light for each, half a lap apart.</p>
      <ul className="mt-4 divide-y text-sm">
        {devices.map(({ name, left, icon }) => (
          <li key={name} className="flex items-center gap-3 py-3">
            <HugeiconsIcon icon={icon} strokeWidth={1.8} aria-hidden="true" className="size-5" />
            {name}
            <span className="ms-auto text-muted-foreground tabular-nums">{left}</span>
          </li>
        ))}
      </ul>
      <BorderBeam beams={2} duration={10} length={200} thickness={1.5} />
    </div>
  );
}

function BorderBeamInputDemo() {
  return (
    <form
      className="relative flex w-full max-w-md items-center gap-2 rounded-full border bg-card py-1.5 ps-5 pe-1.5 has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-ring"
      onSubmit={(event) => event.preventDefault()}
    >
      <input
        name="question"
        aria-label="Ask about your data"
        placeholder="Ask about your data…"
        autoComplete="off"
        className="h-8 min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus-visible:outline-hidden"
      />
      <Button size="icon" type="submit" aria-label="Send" className="size-8 rounded-full">
        <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2.5} />
      </Button>
      <BorderBeam radius="999px" duration={5} length={90} color="oklch(0.75 0.15 200)" />
    </form>
  );
}

const demos: DemoMap = {
  "border-beam": BorderBeamDemo,
  "border-beam-pair": BorderBeamPairDemo,
  "border-beam-input": BorderBeamInputDemo,
};

export default demos;
