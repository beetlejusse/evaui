"use client";

import {
  Analytics01Icon,
  CreditCardIcon,
  CustomerSupportIcon,
  Database01Icon,
  File01Icon,
  Mail01Icon,
  Message01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { BeamConnector } from "@/components/ui/beam-connector";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { cn } from "@/lib/utils";

const sources = [
  { name: "Warehouse", icon: Database01Icon },
  { name: "Payments", icon: CreditCardIcon },
  { name: "Product events", icon: Analytics01Icon },
  { name: "Support desk", icon: CustomerSupportIcon },
];

const outputs = [
  { name: "Email", icon: Mail01Icon },
  { name: "Team chat", icon: Message01Icon },
  { name: "PDF", icon: File01Icon },
];

interface ColumnProps {
  items: typeof sources;
  refs: React.RefObject<HTMLSpanElement | null>[];
  align: "start" | "end";
}

function Column({ items, refs, align }: ColumnProps) {
  return (
    <ul className="flex flex-col justify-center gap-6 sm:gap-8">
      {items.map((item, index) => (
        <li
          key={item.name}
          className={cn("flex items-center gap-5", align === "end" && "flex-row-reverse")}
        >
          <span
            className={cn(
              "hidden w-32 font-medium text-sm md:block",
              align === "start" && "text-end"
            )}
          >
            {item.name}
          </span>
          <span
            ref={refs[index]}
            className="relative z-10 grid size-12 place-items-center rounded-xl border bg-background text-muted-foreground shadow-xs sm:size-14"
          >
            <HugeiconsIcon
              icon={item.icon}
              strokeWidth={1.8}
              aria-hidden="true"
              className="size-5"
            />
            <span className="sr-only md:hidden">{item.name}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Where the data comes from and where the result goes, drawn as one flow. */
export default function IntegrationsBeams() {
  const [paused, setPaused] = React.useState(false);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const hubRef = React.useRef<HTMLDivElement>(null);
  const [sourceRefs] = React.useState(() => sources.map(() => React.createRef<HTMLSpanElement>()));
  const [outputRefs] = React.useState(() => outputs.map(() => React.createRef<HTMLSpanElement>()));

  return (
    <section
      aria-labelledby="integrations-title"
      className="bg-background py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2
            id="integrations-title"
            className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl"
          >
            It reads where your numbers already live
          </h2>
          <p className="max-w-md text-muted-foreground leading-relaxed lg:justify-self-end">
            Connect a source with a read-only key. Nothing is copied, nothing is installed, and the
            brief goes out wherever your team looks first.
          </p>
        </div>

        <div className="relative mt-14 rounded-2xl border bg-card">
          <div
            ref={stageRef}
            className="relative isolate flex items-stretch justify-between px-5 py-14 sm:px-12 sm:py-20"
          >
            <Column items={sources} refs={sourceRefs} align="start" />
            <div
              ref={hubRef}
              className="relative z-10 grid size-20 place-items-center self-center rounded-3xl bg-primary text-primary-foreground shadow-lg sm:size-28"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-9 sm:size-12">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  d="M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0"
                />
              </svg>
              <span className="sr-only">Tideline</span>
            </div>
            <Column items={outputs} refs={outputRefs} align="end" />

            {sourceRefs.map((ref, index) => (
              <BeamConnector
                key={sources[index]?.name}
                container={stageRef}
                from={ref}
                to={hubRef}
                axis="x"
                duration={5}
                delay={index * 0.7}
                paused={paused}
              />
            ))}
            {outputRefs.map((ref, index) => (
              <BeamConnector
                key={outputs[index]?.name}
                container={stageRef}
                from={hubRef}
                to={ref}
                axis="x"
                duration={5}
                delay={2.6 + index * 0.5}
                paused={paused}
              />
            ))}
          </div>
          <MotionToggle
            paused={paused}
            onPausedChange={setPaused}
            label="diagram"
            className="absolute end-4 bottom-4"
          />
        </div>
      </div>
    </section>
  );
}
