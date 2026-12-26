"use client";

import { AppLogo } from "@/components/ui/app-logo";
import {
  CheckmarkCircle02Icon,
  GitCommitIcon,
  Globe02Icon,
  PackageIcon,
  TestTube01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { BeamConnector } from "@/components/ui/beam-connector";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { cn } from "@/lib/utils";

import { AppIcon, type AppIconName, appLabel } from "./app-icons";
import type { DemoMap } from "./types";

/** An opaque card above the lines, so they come out of its edge. */
const card =
  "relative z-10 border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12),0_12px_28px_-14px_rgb(0_0_0/0.4)]";

interface AppCardProps {
  name: AppIconName;
  detail: string;
}

/** An app with its name and latest news. Narrow stages keep the icon only. */
const AppCard = React.forwardRef<HTMLLIElement, AppCardProps>(({ name, detail }, ref) => (
  <li
    ref={ref}
    className={cn(card, "flex items-center gap-3 rounded-[14px] p-2 @2xl:w-50 @2xl:pe-4")}
  >
    <AppIcon name={name} className="size-9 @2xl:size-10" />
    <span className="min-w-0 @max-2xl:sr-only">
      <span className="block truncate font-medium text-sm">{appLabel(name)}</span>
      <span className="block truncate text-muted-foreground text-xs">{detail}</span>
    </span>
  </li>
));
AppCard.displayName = "AppCard";

const sources: AppCardProps[] = [
  { name: "mail", detail: "142 new messages" },
  { name: "calendar", detail: "3 meetings today" },
  { name: "notes", detail: "Edited 2 min ago" },
  { name: "database", detail: "1.2M rows" },
];

const outputs: AppCardProps[] = [
  { name: "chat", detail: "Posts the summary" },
  { name: "analytics", detail: "Updates at 9:00" },
  { name: "customers", detail: "Adds 6 new leads" },
];

function BeamConnectorDemo() {
  const [paused, setPaused] = React.useState(false);
  const stage = React.useRef<HTMLDivElement>(null);
  const hub = React.useRef<HTMLDivElement>(null);
  const [from] = React.useState(() => sources.map(() => React.createRef<HTMLLIElement>()));
  const [to] = React.useState(() => outputs.map(() => React.createRef<HTMLLIElement>()));

  return (
    <div className="relative w-full max-w-4xl">
      <div ref={stage} className="relative flex w-full items-center justify-between py-2">
        <ul className="flex flex-col gap-4">
          {sources.map((source, index) => (
            <AppCard key={source.name} ref={from[index]} {...source} />
          ))}
        </ul>
        <div className="relative grid place-items-center">
          <span
            aria-hidden="true"
            className="absolute size-72 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_24%,transparent),transparent)]"
          />
          <span
            aria-hidden="true"
            className="absolute size-32 rounded-full border border-foreground/10 bg-foreground/[0.02] @lg:size-44"
          />
          {/* The lines end at this frame, which hides them behind the mark. */}
          <div ref={hub} className={cn(card, "rounded-[24px] p-1.5 @lg:rounded-[30px] @lg:p-2")}>
            <AppLogo
              variant="tile"
              className="size-14 @lg:size-20 shadow-[0_18px_50px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
            />
          </div>
        </div>
        <ul className="flex flex-col gap-4 @lg:gap-8">
          {outputs.map((output, index) => (
            <AppCard key={output.name} ref={to[index]} {...output} />
          ))}
        </ul>
        {from.map((source, index) => (
          <BeamConnector
            key={sources[index]?.name}
            container={stage}
            from={source}
            to={hub}
            axis="x"
            attach="edge"
            duration={5}
            delay={[0, 1.3, 0.5, 1.9][index]}
            paused={paused}
          />
        ))}
        {to.map((output, index) => (
          <BeamConnector
            key={outputs[index]?.name}
            container={stage}
            from={hub}
            to={output}
            axis="x"
            attach="edge"
            duration={5}
            delay={3 + index * 0.6}
            paused={paused}
          />
        ))}
      </div>
      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="diagram"
        className="-translate-x-1/2 absolute bottom-0 left-1/2"
      />
    </div>
  );
}

function BeamConnectorTwoWayDemo() {
  const [paused, setPaused] = React.useState(false);
  const stage = React.useRef<HTMLDivElement>(null);
  const client = React.useRef<HTMLDivElement>(null);
  const server = React.useRef<HTMLDivElement>(null);
  const note =
    "-translate-x-1/2 absolute left-1/2 whitespace-nowrap rounded-full border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground @max-lg:hidden";
  return (
    <div
      ref={stage}
      className="relative flex w-full max-w-2xl items-center justify-between py-4 @max-lg:gap-20"
    >
      <div ref={client} className={cn(card, "w-44 rounded-2xl p-1.5")}>
        <div aria-hidden="true" className="overflow-hidden rounded-[10px] bg-muted">
          <div className="flex items-center gap-1 p-2">
            <span className="size-1.5 rounded-full bg-foreground/25" />
            <span className="size-1.5 rounded-full bg-foreground/25" />
            <span className="ms-1.5 h-2 flex-1 rounded-full bg-foreground/10" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-2 pt-0.5">
            <span className="col-span-3 h-7 rounded-[5px] bg-[linear-gradient(120deg,color-mix(in_oklab,var(--primary)_80%,white),var(--primary))]" />
            <span className="h-5 rounded-[5px] bg-foreground/12" />
            <span className="h-5 rounded-[5px] bg-foreground/12" />
            <span className="h-5 rounded-[5px] bg-foreground/12" />
          </div>
        </div>
        <div className="flex justify-between px-2 @lg:items-baseline @max-lg:flex-col pt-2.5 pb-1.5 text-sm">
          <p className="font-medium">Browser</p>
          <p className="text-muted-foreground text-xs">Oslo</p>
        </div>
      </div>
      <p className={cn(note, "top-3")}>GET /orders</p>
      <p className={cn(note, "bottom-3")}>
        <span className="font-medium text-foreground">200</span> in 38 ms
      </p>
      <div ref={server} className={cn(card, "w-44 rounded-2xl p-1.5")}>
        <div aria-hidden="true" className="grid gap-1.5 rounded-[10px] bg-muted p-2">
          {[70, 45, 85].map((load) => (
            <span
              key={load}
              className="flex h-5 items-center gap-1.5 rounded-[5px] bg-foreground/8 px-1.5"
            >
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                <span
                  className="block h-full rounded-full bg-chart-2"
                  style={{ width: `${load}%` }}
                />
              </span>
            </span>
          ))}
        </div>
        <div className="flex justify-between px-2 @lg:items-baseline @max-lg:flex-col pt-2.5 pb-1.5 text-sm">
          <p className="font-medium">Edge</p>
          <p className="text-muted-foreground text-xs">Stockholm</p>
        </div>
      </div>
      <BeamConnector
        paused={paused}
        container={stage}
        from={client}
        to={server}
        attach="edge"
        startOffset={[0, -14]}
        endOffset={[0, -14]}
        duration={3}
      />
      <BeamConnector
        paused={paused}
        container={stage}
        from={client}
        to={server}
        attach="edge"
        startOffset={[0, 14]}
        endOffset={[0, 14]}
        duration={3}
        delay={1.6}
        color="var(--chart-2)"
        reverse
      />
      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="diagram"
        className="absolute end-0 -bottom-8"
      />
    </div>
  );
}

interface StepProps {
  icon: React.ComponentProps<typeof HugeiconsIcon>["icon"];
  title: string;
  detail: string;
  className?: string;
}

/** One step of a pipeline, with its result. */
const Step = React.forwardRef<HTMLDivElement, StepProps>(
  ({ icon, title, detail, className }, ref) => (
    <div
      ref={ref}
      className={cn(card, "flex items-center gap-3 rounded-[14px] p-2.5 pe-3", className)}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
        <HugeiconsIcon icon={icon} strokeWidth={1.8} aria-hidden="true" className="size-4.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-sm">{title}</span>
        <span className="block truncate text-muted-foreground text-xs">{detail}</span>
      </span>
      <HugeiconsIcon
        icon={CheckmarkCircle02Icon}
        strokeWidth={2}
        aria-hidden="true"
        className="size-4.5 text-emerald-600 @max-md:hidden dark:text-emerald-400"
      />
    </div>
  )
);
Step.displayName = "Step";

function BeamConnectorVerticalDemo() {
  const [paused, setPaused] = React.useState(false);
  const stage = React.useRef<HTMLDivElement>(null);
  const push = React.useRef<HTMLDivElement>(null);
  const tests = React.useRef<HTMLDivElement>(null);
  const build = React.useRef<HTMLDivElement>(null);
  const live = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={stage} className="relative flex w-full max-w-lg flex-col items-center gap-14">
      <Step
        ref={push}
        icon={GitCommitIcon}
        title="Fix checkout total"
        detail="Pushed to main by Maya"
        className="w-52 @md:w-64"
      />
      <div className="grid w-full grid-cols-2 gap-4 @md:gap-12">
        <Step ref={tests} icon={TestTube01Icon} title="Tests" detail="214 passed" />
        <Step ref={build} icon={PackageIcon} title="Build" detail="1.8 MB in 41 s" />
      </div>
      <Step
        ref={live}
        icon={Globe02Icon}
        title="Production"
        detail="Live for 2 minutes"
        className="w-52 @md:w-64"
      />
      <BeamConnector
        paused={paused}
        container={stage}
        from={push}
        to={tests}
        axis="y"
        attach="edge"
        curvature={0.7}
      />
      <BeamConnector
        paused={paused}
        container={stage}
        from={push}
        to={build}
        axis="y"
        attach="edge"
        curvature={0.7}
      />
      <BeamConnector
        paused={paused}
        container={stage}
        from={tests}
        to={live}
        axis="y"
        attach="edge"
        curvature={0.7}
        delay={2}
      />
      <BeamConnector
        paused={paused}
        container={stage}
        from={build}
        to={live}
        axis="y"
        attach="edge"
        curvature={0.7}
        delay={2}
      />
      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="diagram"
        className="absolute end-0 bottom-0"
      />
    </div>
  );
}

const demos: DemoMap = {
  "beam-connector": BeamConnectorDemo,
  "beam-connector-two-way": BeamConnectorTwoWayDemo,
  "beam-connector-vertical": BeamConnectorVerticalDemo,
};

export default demos;
