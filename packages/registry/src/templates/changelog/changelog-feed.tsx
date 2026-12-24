"use client";

import { Link01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { type ChangeKind, type Release, releases } from "@/components/changelog/releases";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

type Filter = "all" | ChangeKind;

const kinds: { id: ChangeKind; label: string; dot: string }[] = [
  { id: "new", label: "New", dot: "bg-primary" },
  { id: "improved", label: "Improved", dot: "bg-sky-500" },
  { id: "fixed", label: "Fixed", dot: "bg-amber-500" },
];

const dates = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const anchor = (version: string) => `v${version.replace(".", "-")}`;

const count = (kind: ChangeKind) =>
  releases.reduce((total, release) => total + (release.changes[kind]?.length ?? 0), 0);

function ReleaseEntry({ release, filter }: { release: Release; filter: Filter }) {
  const { version, date, title, summary, Visual, changes } = release;
  const shown = kinds.filter(({ id }) => changes[id] && (filter === "all" || filter === id));
  if (shown.length === 0) return null;

  return (
    <article
      id={anchor(version)}
      aria-labelledby={`${anchor(version)}-title`}
      className="grid scroll-mt-24 gap-x-12 gap-y-6 border-t py-14 sm:py-20 lg:grid-cols-[13rem_minmax(0,1fr)]"
    >
      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="font-medium text-2xl tabular-nums tracking-tight">{version}</p>
        <time dateTime={date} className="text-muted-foreground text-sm">
          {dates.format(new Date(date))}
        </time>
      </div>

      <div className="max-w-2xl">
        <h2
          id={`${anchor(version)}-title`}
          className="text-balance font-semibold text-3xl tracking-tight sm:text-4xl"
        >
          <a
            href={`#${anchor(version)}`}
            className="group rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {title}
            <HugeiconsIcon
              icon={Link01Icon}
              strokeWidth={2}
              aria-hidden="true"
              className="ms-3 inline size-5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          </a>
        </h2>

        {filter === "all" ? (
          <>
            <p className="mt-4 text-pretty text-lg text-muted-foreground leading-relaxed">
              {summary}
            </p>
            {Visual ? (
              <div className="mt-8">
                <Visual />
              </div>
            ) : null}
          </>
        ) : null}

        <div className="mt-8 space-y-8">
          {shown.map(({ id, label, dot }) => (
            <section key={id}>
              <h3 className="flex items-center gap-2.5 font-medium text-sm">
                <span aria-hidden="true" className={cn("size-2 rounded-full", dot)} />
                {label}
              </h3>
              <ul className="mt-3 space-y-2.5 ps-[1.125rem]">
                {changes[id]?.map((change) => (
                  <li key={change} className="text-pretty text-foreground/85 leading-relaxed">
                    {change}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}

/** Every release, with a control to read only one kind of change. */
export function ChangelogFeed() {
  const [filter, setFilter] = React.useState<Filter>("all");

  return (
    <>
      <div className="sticky top-0 z-20 border-t bg-background/85 py-4 backdrop-blur-md">
        <SegmentedControl
          aria-label="Kind of change"
          value={filter}
          onValueChange={(value) => setFilter(value as Filter)}
        >
          <SegmentedControlItem value="all">All</SegmentedControlItem>
          {kinds.map(({ id, label }) => (
            <SegmentedControlItem key={id} value={id}>
              {label}
              <span className="hidden text-muted-foreground text-xs tabular-nums sm:inline">
                {count(id)}
              </span>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <div key={filter} className="fade-in animate-in duration-300">
        {releases.map((release) => (
          <ReleaseEntry key={release.version} release={release} filter={filter} />
        ))}
      </div>
    </>
  );
}
