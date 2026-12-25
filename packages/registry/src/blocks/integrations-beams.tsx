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

const sources = [
  { name: "Warehouse", detail: "4.2M rows", icon: Database01Icon, tint: "var(--chart-2)" },
  { name: "Payments", detail: "$18,240 today", icon: CreditCardIcon, tint: "var(--chart-5)" },
  { name: "Product events", detail: "912 a minute", icon: Analytics01Icon, tint: "var(--chart-4)" },
  {
    name: "Support desk",
    detail: "7 open tickets",
    icon: CustomerSupportIcon,
    tint: "var(--chart-3)",
  },
];

const outputs = [
  { name: "Email", detail: "Weekdays at 8:00", icon: Mail01Icon, tint: "var(--chart-2)" },
  { name: "Team chat", detail: "Posts in #numbers", icon: Message01Icon, tint: "var(--chart-4)" },
  { name: "PDF", detail: "For the board", icon: File01Icon, tint: "var(--chart-1)" },
];

interface ColumnProps {
  items: typeof sources;
  refs: React.RefObject<HTMLLIElement | null>[];
}

/** Opaque cards, so the lines behind them seem to come out of their edges. */
function Column({ items, refs }: ColumnProps) {
  return (
    <ul className="flex flex-col justify-center gap-4 sm:gap-5">
      {items.map((item, index) => (
        <li
          key={item.name}
          ref={refs[index]}
          className="relative z-10 flex items-center gap-3 rounded-[14px] border bg-background p-2 shadow-[0_1px_2px_rgb(0_0_0/0.1),0_12px_28px_-14px_rgb(0_0_0/0.35)] md:w-52 md:pe-4"
        >
          <span
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-[color-mix(in_oklab,var(--tint)_22%,transparent)] text-[color-mix(in_oklab,var(--tint)_65%,var(--foreground))]"
            style={{ "--tint": item.tint } as React.CSSProperties}
          >
            <HugeiconsIcon
              icon={item.icon}
              strokeWidth={1.8}
              aria-hidden="true"
              className="size-5"
            />
          </span>
          <span className="min-w-0 max-md:sr-only">
            <span className="block truncate font-medium text-sm">{item.name}</span>
            <span className="block truncate text-muted-foreground text-xs">{item.detail}</span>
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
  const [sourceRefs] = React.useState(() => sources.map(() => React.createRef<HTMLLIElement>()));
  const [outputRefs] = React.useState(() => outputs.map(() => React.createRef<HTMLLIElement>()));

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

        <div className="relative mt-14 overflow-hidden rounded-2xl border bg-card">
          <div
            ref={stageRef}
            className="relative isolate flex items-stretch justify-between px-5 py-14 sm:px-12 sm:py-20"
          >
            <Column items={sources} refs={sourceRefs} />
            <div className="relative grid place-items-center self-center">
              <span
                aria-hidden="true"
                className="absolute size-[30rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_20%,transparent),transparent)]"
              />
              <span
                aria-hidden="true"
                className="absolute size-32 rounded-full border border-foreground/10 sm:size-52"
              />
              <span
                aria-hidden="true"
                className="absolute size-44 rounded-full border border-foreground/5 sm:size-72"
              />
              <div
                ref={hubRef}
                className="relative z-10 grid size-18 place-items-center rounded-[26%] bg-[linear-gradient(160deg,color-mix(in_oklab,var(--primary)_72%,white),var(--primary)_45%,color-mix(in_oklab,var(--primary)_68%,black))] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.45),inset_0_0_0_1px_rgb(255_255_255/0.12),0_0_0_6px_var(--card),0_0_0_7px_color-mix(in_oklab,var(--foreground)_12%,transparent),0_24px_60px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)] sm:size-28"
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
            </div>
            <Column items={outputs} refs={outputRefs} />

            {sourceRefs.map((ref, index) => (
              <BeamConnector
                key={sources[index]?.name}
                container={stageRef}
                from={ref}
                to={hubRef}
                axis="x"
                attach="edge"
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
                attach="edge"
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
