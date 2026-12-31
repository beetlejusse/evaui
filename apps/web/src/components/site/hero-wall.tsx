"use client";

import { AnimatedNumber } from "@evaui/registry/ui/animated-number";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@evaui/registry/ui/avatar";
import { Badge } from "@evaui/registry/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@evaui/registry/ui/command";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@evaui/registry/ui/resizable";
import { SegmentedControl, SegmentedControlItem } from "@evaui/registry/ui/segmented-control";
import { Sparkline } from "@evaui/registry/ui/sparkline";
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@evaui/registry/ui/stepper";
import Link from "next/link";
import { useState } from "react";

import { ArrowUpRight } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * Cards that show the library's everyday components, all live. Every card is
 * titled with the file it becomes in your repo. The landing page's wall
 * (components/landing/everyday.tsx) arranges them; the share covers use
 * `FileCard`. Nothing moves on hover.
 */

export function FileCard({
  file,
  href,
  flush = false,
  className,
  children,
}: {
  file: string;
  href: string;
  /** Let the component run edge to edge under the title bar. */
  flush?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={file}
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card text-start text-card-foreground shadow-[0_1px_0_0_inset_color-mix(in_oklch,var(--foreground)_5%,transparent),0_16px_40px_-20px_rgb(0_0_0/0.35)]",
        className
      )}
    >
      <Link
        href={href}
        className="group/file flex h-10 items-center justify-between gap-3 border-border border-b px-4 font-mono text-xs text-muted-foreground hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <span className="truncate">{file}</span>
        <ArrowUpRight className="size-3.5 shrink-0 opacity-60 group-hover/file:opacity-100" />
      </Link>
      <div className={flush ? undefined : "p-4"}>{children}</div>
    </section>
  );
}

/**
 * cmdk scrolls its first item into view when it mounts, which takes the whole
 * page along when the menu is further down. Everything in this list is always
 * in sight, so there is nothing to scroll to.
 */
function stayPut(group: HTMLElement | null) {
  if (!group) return;
  for (const el of group.querySelectorAll("[cmdk-group-heading],[cmdk-item]")) {
    el.scrollIntoView = () => {};
  }
}

export function CommandCard() {
  return (
    <FileCard file="ui/command.tsx" href="/components/command" flush>
      <Command
        label="Search components"
        className="rounded-none border-0 bg-transparent shadow-none"
      >
        <CommandInput placeholder="Search components…" />
        <CommandList className="max-h-none">
          <CommandEmpty>No components found.</CommandEmpty>
          <CommandGroup
            ref={stayPut}
            heading="Components"
            className="p-2 **:data-[slot=command-item]:rounded-lg **:data-[slot=command-item]:px-2.5 **:data-[slot=command-item]:py-2"
          >
            <CommandItem>
              Button
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Dialog
              <CommandShortcut>⌘D</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Data table
              <CommandShortcut>⌘T</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </FileCard>
  );
}

const ranges = {
  day: { value: 1284, data: [12, 18, 15, 22, 19, 27, 24, 31, 29, 36] },
  week: { value: 8640, data: [40, 52, 48, 61, 58, 70, 66, 79] },
  month: { value: 36912, data: [120, 180, 160, 220, 210, 260, 300, 290, 340] },
} as const;

type Range = keyof typeof ranges;

export function NumberCard() {
  const [range, setRange] = useState<Range>("week");
  const current = ranges[range];

  return (
    <FileCard file="ui/animated-number.tsx" href="/components/animated-number">
      <div className="flex items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">Orders</p>
        <SegmentedControl
          size="sm"
          value={range}
          onValueChange={(value) => setRange(value as Range)}
          aria-label="Time range"
        >
          <SegmentedControlItem value="day">Day</SegmentedControlItem>
          <SegmentedControlItem value="week">Week</SegmentedControlItem>
          <SegmentedControlItem value="month">Month</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <AnimatedNumber
        value={current.value}
        className="mt-2 block font-display font-semibold text-5xl tabular-nums tracking-tight"
      />
      <Sparkline
        key={range}
        data={current.data}
        variant="area"
        color="var(--primary)"
        showLast
        className="mt-3 h-16 w-full"
      />
    </FileCard>
  );
}

export function ResizableCard() {
  return (
    <FileCard file="ui/resizable.tsx" href="/components/resizable" flush>
      <ResizablePanelGroup className="h-40 text-sm">
        <ResizablePanel defaultSize="42%" minSize="25%" maxSize="65%">
          <ul aria-label="Files" className="grid gap-0.5 p-2.5">
            {["hero.tsx", "theme.css", "button.tsx"].map((file, index) => (
              <li
                key={file}
                aria-current={index === 0 ? "true" : undefined}
                className="truncate rounded-md px-2 py-1.5 font-mono text-xs aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground"
              >
                {file}
              </li>
            ))}
          </ul>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize file list" />
        <ResizablePanel defaultSize="58%" minSize="30%">
          <div className="grid gap-1 p-4">
            <p className="font-medium">Drag the handle</p>
            <p className="text-pretty text-muted-foreground text-sm">Or use the arrow keys.</p>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </FileCard>
  );
}

const steps = [
  { step: 1, title: "Add", body: "One command copies the file into your repo." },
  { step: 2, title: "Edit", body: "Change the source like any of your own code." },
  { step: 3, title: "Ship", body: "No package to update, nothing to wait on." },
];

export function StepsCard() {
  return (
    <FileCard file="ui/stepper.tsx" href="/components/stepper">
      <Stepper defaultValue={2}>
        <StepperList aria-label="How it works">
          {steps.map(({ step, title }) => (
            <StepperItem key={step} step={step}>
              <StepperTrigger>
                <StepperIndicator />
                <StepperTitle>{title}</StepperTitle>
              </StepperTrigger>
              {step < steps.length ? <StepperSeparator /> : null}
            </StepperItem>
          ))}
        </StepperList>
        {steps.map(({ step, body }) => (
          <StepperContent key={step} step={step}>
            <p className="text-pretty text-muted-foreground text-sm">{body}</p>
          </StepperContent>
        ))}
      </Stepper>
    </FileCard>
  );
}

/* Fictional people; portraits from Unsplash, free to use under its license. */
const portrait = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=96&h=96&fit=crop&crop=faces&q=80&auto=format`;

const team = [
  { name: "Daniel Okafor", initials: "DO", avatar: portrait("1507003211169-0a1dd7228f2d") },
  { name: "Sofia Marín", initials: "SM", avatar: portrait("1494790108377-be9c29b29330") },
  { name: "Noah Fischer", initials: "NF", avatar: portrait("1500648767791-00dcc994a43e") },
  { name: "Amara Nwosu", initials: "AN", avatar: portrait("1531123897727-8f129e1688ce") },
  { name: "Lucas Moreau", initials: "LM", avatar: portrait("1527980965255-d3b416303d12") },
];

export function TeamCard() {
  return (
    <FileCard file="ui/avatar.tsx" href="/components/avatar">
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium text-sm">On call this week</p>
        <Badge variant="secondary">Weekdays</Badge>
      </div>
      <AvatarGroup size="lg" max={4} aria-label="On call this week" className="mt-3.5">
        {team.map((person) => (
          <Avatar key={person.name} role="img" aria-label={person.name}>
            <AvatarImage src={person.avatar} alt="" />
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
    </FileCard>
  );
}
