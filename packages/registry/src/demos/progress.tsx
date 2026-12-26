"use client";

import { cn } from "@/lib/utils";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Progress, ProgressCircle } from "@/components/ui/progress";

import { photo, scenes } from "./photos";
import { Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

const TOTAL_MB = 13.1;

function ProgressDemo() {
  const [value, setValue] = React.useState(12);

  // Simulate an upload: advance until full, and stop the timer on unmount.
  React.useEffect(() => {
    if (value >= 100) return;
    const timer = setTimeout(() => setValue((current) => Math.min(current + 11, 100)), 700);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="flex items-center gap-4 p-5">
        <img
          src={photo(scenes.earth, 64)}
          alt=""
          width={64}
          height={64}
          className="size-16 rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-4">
            <span id="progress-demo-upload" className="truncate font-medium">
              earth-from-orbit.tif
            </span>
            <span className="text-muted-foreground text-sm tabular-nums">{value}%</span>
          </div>
          <Progress value={value} aria-labelledby="progress-demo-upload" className="mt-2.5" />
          {/* Only the finish is announced: reading out every tick would drown everything else. */}
          <span role="status" className="sr-only">
            {value >= 100 ? "Upload complete" : ""}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t py-2 pr-2 pl-5">
        <p className="text-muted-foreground text-sm tabular-nums">
          {value < 100
            ? `${((TOTAL_MB * value) / 100).toFixed(1)}\u00a0MB of ${TOTAL_MB}\u00a0MB`
            : "Uploaded"}
        </p>
        <Button variant="ghost" size="sm" onClick={() => setValue(0)}>
          Upload again
        </Button>
      </div>
    </div>
  );
}

function ProgressIndeterminateDemo() {
  return (
    <div className={cn(panel, "grid gap-2 max-w-md p-6")}>
      <span id="progress-demo-sync" className="font-medium text-sm">
        Syncing the registry…
      </span>
      <Progress aria-labelledby="progress-demo-sync" />
      <p className="text-muted-foreground text-xs">Checking 61 components for updates.</p>
    </div>
  );
}

const steps = ["Account", "Workspace", "Billing", "Review"];

function ProgressStepsDemo() {
  const [step, setStep] = React.useState(2);

  return (
    <div className={cn(panel, "grid gap-3 max-w-md p-6")}>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{steps[step - 1]}</span>
        <span className="text-muted-foreground tabular-nums">
          Step {step} of {steps.length}
        </span>
      </div>
      <Progress
        value={step}
        max={steps.length}
        aria-label="Setup progress"
        getValueLabel={(value, max) => `Step ${value} of ${max}`}
      />
      <div className="flex justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={step === 1}
          onClick={() => setStep((current) => current - 1)}
        >
          Back
        </Button>
        <Button
          size="sm"
          disabled={step === steps.length}
          onClick={() => setStep((current) => current + 1)}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

function ProgressCircleDemo() {
  return (
    <Specimens>
      <Specimen name="a share">
        <ProgressCircle value={64} aria-label="Storage used">
          64%
        </ProgressCircle>
      </Specimen>
      <Specimen name="a count">
        <ProgressCircle
          value={3}
          max={5}
          size={72}
          thickness={6}
          aria-label="Onboarding"
          getValueLabel={(value, max) => `${value} of ${max} steps done`}
        >
          <span className="text-sm">3/5</span>
        </ProgressCircle>
      </Specimen>
      <Specimen name="complete">
        <ProgressCircle
          value={100}
          aria-label="Build"
          className="text-emerald-700 dark:text-emerald-400"
        >
          <HugeiconsIcon
            icon={Tick02Icon}
            strokeWidth={2.5}
            aria-hidden="true"
            className="size-5 text-emerald-700 dark:text-emerald-400"
          />
        </ProgressCircle>
      </Specimen>
      <Specimen name="no value yet">
        <ProgressCircle size={32} thickness={3} aria-label="Loading" />
      </Specimen>
    </Specimens>
  );
}

const demos: DemoMap = {
  progress: ProgressDemo,
  "progress-indeterminate": ProgressIndeterminateDemo,
  "progress-steps": ProgressStepsDemo,
  "progress-circle": ProgressCircleDemo,
};

export default demos;
