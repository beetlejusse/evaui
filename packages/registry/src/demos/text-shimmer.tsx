"use client";

import { cn } from "@/lib/utils";
import { SparklesIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { TextShimmer } from "@/components/ui/text-shimmer";

import { panel } from "./scene";
import type { DemoMap } from "./types";

function TextShimmerDemo() {
  return (
    <div className={cn(panel, "max-w-md p-5")}>
      <p className="ml-auto w-fit rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-sm">
        Why did sign-ups dip last week?
      </p>
      <ul className="mt-6 grid gap-3 text-sm">
        {["Read 14 files", "Compared six weeks of sign-ups"].map((step) => (
          <li key={step} className="flex items-center gap-3 text-muted-foreground">
            <HugeiconsIcon
              icon={Tick02Icon}
              strokeWidth={2}
              aria-hidden="true"
              className="size-4"
            />
            {step}
          </li>
        ))}
        <li className="flex items-center gap-3">
          <HugeiconsIcon
            icon={SparklesIcon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-4 text-primary"
          />
          <TextShimmer className="font-medium text-base">Checking Wednesday’s release…</TextShimmer>
        </li>
      </ul>
    </div>
  );
}

function TextShimmerStatusDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-xl border bg-card p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} className="size-4" />
      </span>
      <div role="status" className="min-w-0 text-sm">
        <TextShimmer className="font-medium">Drafting your release notes</TextShimmer>
        <p className="text-muted-foreground">Usually takes about ten seconds.</p>
      </div>
    </div>
  );
}

function TextShimmerHeadingDemo() {
  return (
    <TextShimmer
      as="h3"
      duration={3.5}
      spread="28%"
      highlight="var(--primary)"
      className="text-center font-display font-semibold text-5xl tracking-tight @lg:text-6xl"
    >
      Something is coming
    </TextShimmer>
  );
}

const demos: DemoMap = {
  "text-shimmer": TextShimmerDemo,
  "text-shimmer-status": TextShimmerStatusDemo,
  "text-shimmer-heading": TextShimmerHeadingDemo,
};

export default demos;
