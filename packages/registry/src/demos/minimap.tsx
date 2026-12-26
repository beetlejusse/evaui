"use client";

import * as React from "react";

import { Minimap } from "@/components/ui/minimap";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

const scrollerClasses =
  "min-w-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

/** A drawn figure, so the demo needs no network. Tagged to appear as media. */
function Figure({ className, caption }: { className?: string; caption: string }) {
  return (
    <figure className="my-4">
      <div
        role="img"
        aria-label={caption}
        data-minimap="media"
        className={cn(
          "h-28 rounded-lg bg-[linear-gradient(135deg,color-mix(in_oklab,var(--primary)_55%,transparent),color-mix(in_oklab,var(--primary)_12%,transparent))]",
          className
        )}
      />
      <figcaption className="mt-2 text-muted-foreground text-xs">{caption}</figcaption>
    </figure>
  );
}

const prose = "mt-3 text-muted-foreground text-sm leading-relaxed";
const heading = "mt-6 font-medium text-base";

function FieldNotes() {
  return (
    <>
      <h3 className="font-display font-semibold text-xl tracking-tight">
        Field notes on tide pools
      </h3>
      <p className={prose}>
        A tide pool is a small sea that the ocean forgets twice a day. For six hours it is cut off,
        warming in the sun and growing saltier as it evaporates, and everything living in it has to
        endure the wait.
      </p>
      <Figure caption="The upper shelf at low water, looking north." />
      <h4 className={heading}>Zones</h4>
      <p className={prose}>
        The shore sorts itself into bands. Barnacles and periwinkles hold the splash zone, where
        spray is the only water for days. Mussels crowd the middle. Lower down, where the rock is
        rarely dry, the anemones and sea stars begin.
      </p>
      <p className={prose} data-mark="star">
        The lower edge of each band is set by who eats whom, and the upper edge by who can stand the
        drying.
      </p>
      <h4 className={heading}>What to bring</h4>
      <ul className="mt-3 list-disc space-y-1.5 ps-5 text-muted-foreground text-sm">
        <li>Shoes that grip wet rock</li>
        <li>A tide table for the exact beach</li>
        <li>A hand lens, and patience</li>
      </ul>
      <pre className="mt-4 overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed">
        {"low   05:42   -0.4 m\nhigh  11:58    2.9 m\nlow   18:07    0.3 m"}
      </pre>
      <h4 className={heading} data-mark="anemone">
        Anemones
      </h4>
      <p className={prose}>
        Out of water an anemone folds into a wet, pebbled knot and waits. Covered again, it opens
        within minutes. Touch nothing: the mucus that keeps it from drying is easily wiped away.
      </p>
      <Figure className="h-36" caption="Aggregating anemones, closed and open, a metre apart." />
      <h4 className={heading}>Leaving</h4>
      <p className={prose} data-mark="leaving">
        Walk out the way you came, on bare rock where you can, and be off the lowest shelf before
        the tide turns. The pool will be a sea again by lunch.
      </p>
    </>
  );
}

function MinimapDemo() {
  const scroller = React.useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-80 w-full max-w-xl overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <div
        ref={scroller}
        role="region"
        aria-label="Field notes on tide pools"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard
        tabIndex={0}
        className={scrollerClasses}
      >
        <FieldNotes />
      </div>
      <div className="border-s p-1.5">
        <Minimap target={scroller} width={72} aria-label="Field notes minimap" />
      </div>
    </div>
  );
}

function MinimapMarkersDemo() {
  const scroller = React.useRef<HTMLDivElement>(null);

  return (
    <div className="grid w-full max-w-xl gap-3">
      <p className="text-muted-foreground text-sm">
        3 passages mention{" "}
        <mark className="rounded-sm bg-primary/15 px-1 text-foreground">tide</mark>
      </p>
      <div className="flex h-72 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
        <div
          ref={scroller}
          role="region"
          aria-label="Search results in field notes"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard
          tabIndex={0}
          className={scrollerClasses}
        >
          <FieldNotes />
        </div>
        <div className="border-s p-1.5">
          <Minimap
            target={scroller}
            fit
            width={64}
            aria-label="Search results minimap"
            markers={[
              { at: '[data-mark="star"]' },
              { at: '[data-mark="anemone"]' },
              { at: '[data-mark="leaving"]' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

const releases = [
  {
    version: "3.2.0",
    date: "12 December",
    notes: [
      "Shared cursors now show in the outline as well as on the canvas.",
      "Exports keep their layer names.",
      "Fixed a crash when pasting an empty group.",
    ],
  },
  {
    version: "3.1.0",
    date: "28 November",
    notes: [
      "New: comments can be assigned and resolved from the keyboard.",
      "The inspector remembers which sections you collapsed.",
    ],
  },
  {
    version: "3.0.0",
    date: "4 November",
    notes: [
      "A rewritten renderer. Large files open about three times faster.",
      "Plugins written for version 2 need the compatibility flag.",
      "Dropped support for projects saved before 1.4.",
      "Autosave runs every ten seconds, down from thirty.",
    ],
  },
  {
    version: "2.9.4",
    date: "19 October",
    notes: ["Security fixes.", "Updated translations for Japanese and Polish."],
  },
];

function MinimapColorsDemo() {
  const scroller = React.useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-72 w-full max-w-md overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <Minimap
        target={scroller}
        width={48}
        aria-label="Changelog minimap"
        className="rounded-none bg-muted [--minimap-heading:var(--primary)] [--minimap-marker:var(--destructive)]"
        markers={[{ at: '[data-breaking="true"]' }]}
      />
      <div
        ref={scroller}
        role="region"
        aria-label="Changelog"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard
        tabIndex={0}
        className={cn(scrollerClasses, "border-s")}
      >
        {releases.map((release) => (
          <section key={release.version} className="mb-6 last:mb-0">
            <h4
              className="flex items-baseline gap-2 font-medium text-sm"
              data-breaking={release.version === "3.0.0"}
            >
              {release.version}
              <span className="font-normal text-muted-foreground text-xs">{release.date}</span>
            </h4>
            <ul className="mt-2 list-disc space-y-1.5 ps-5 text-muted-foreground text-sm leading-relaxed">
              {release.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

const demos: DemoMap = {
  minimap: MinimapDemo,
  "minimap-markers": MinimapMarkersDemo,
  "minimap-colors": MinimapColorsDemo,
};

export default demos;
