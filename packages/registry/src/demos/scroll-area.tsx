"use client";

import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { photo, scenes } from "./photos";
import { panel } from "./scene";

import type { DemoMap } from "./types";

const history = [
  ["2.4", "Saved delivery addresses", "14 Dec"],
  ["2.3", "Collapsing code blocks", "28 Nov"],
  ["2.2", "Controls that reset with their form", "4 Nov"],
  ["2.1", "Feeds that fade their oldest item", "15 Oct"],
  ["2.0", "New color tokens, dark by design", "30 Sep"],
  ["1.9", "Arrow keys in every menu", "8 Sep"],
  ["1.8", "Faster search", "21 Aug"],
  ["1.7", "Right-to-left layouts", "2 Aug"],
  ["1.6", "Tables with sticky headers", "11 Jul"],
  ["1.5", "Date ranges", "20 Jun"],
] as const;

function ScrollAreaDemo() {
  return (
    <div className={cn(panel, "max-w-md overflow-hidden")}>
      <div className="border-b px-5 py-4">
        <p className="font-semibold">Releases</p>
        <p className="mt-0.5 text-muted-foreground text-sm">Ten since June</p>
      </div>
      <ScrollArea
        className="h-64"
        viewportProps={{
          tabIndex: 0,
          role: "region",
          "aria-label": "Releases",
          // Keeps the rows as wide as the card, so long titles shorten instead.
          className: "*:data-[slot=scroll-area-content]:block!",
        }}
      >
        <ul className="px-5">
          {history.map(([version, title, date], index) => (
            <li key={version} className="flex items-center gap-4 py-3 text-sm not-last:border-b">
              <span className="w-8 font-medium tabular-nums">{version}</span>
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{title}</span>
              {index === 0 ? <Badge>Latest</Badge> : null}
              <span className="text-muted-foreground tabular-nums">{date}</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}

const prints = [
  { id: scenes.milkyWay, name: "Night Shift", by: "Ada Lovelace" },
  { id: scenes.surfAerial, name: "Tidewater", by: "Grace Hopper" },
  { id: scenes.orangeBranches, name: "Ember", by: "Alan Turing" },
  { id: scenes.canopy, name: "Understory", by: "Hedy Lamarr" },
  { id: scenes.goldenGate, name: "Crossing", by: "Katherine Johnson" },
  { id: scenes.cloudPeaks, name: "Above It All", by: "Margaret Hamilton" },
];

function ScrollAreaHorizontalDemo() {
  return (
    <ScrollArea
      className="w-full max-w-md rounded-lg border bg-card text-card-foreground"
      viewportProps={{ tabIndex: 0, role: "region", "aria-label": "Prints" }}
    >
      <ul className="flex w-max gap-4 p-4">
        {prints.map((print) => (
          <li key={print.id} className="w-40 shrink-0">
            <figure>
              <img
                src={photo(print.id, 160, 120)}
                alt=""
                width={160}
                height={120}
                className="aspect-4/3 w-full rounded-md bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
              />
              <figcaption className="pt-2 text-muted-foreground text-xs">
                <span className="block font-medium text-foreground text-sm">{print.name}</span>
                by {print.by}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

const log = [
  "12:04:11  info   resolving registry https://evaui.tech/r/scroll-area.json",
  "12:04:11  info   fetched 1 item, 1 file, 1 dependency (@radix-ui/react-scroll-area)",
  "12:04:12  info   installing dependencies with bun",
  "12:04:14  info   wrote components/ui/scroll-area.tsx",
  "12:04:14  warn   components/ui/button.tsx already exists, skipped (use --overwrite to replace)",
  "12:04:14  info   updated 0 CSS variables in app/globals.css",
  "12:04:14  done   1 component added in 3.1 s",
  "12:05:02  info   resolving registry https://evaui.tech/r/resizable.json",
  "12:05:02  info   fetched 1 item, 1 file, 2 dependencies (@hugeicons/react, @hugeicons/core-free-icons)",
  "12:05:03  info   installing dependencies with bun",
  "12:05:05  info   wrote components/ui/resizable.tsx",
  "12:05:05  done   1 component added in 2.8 s",
];

function ScrollAreaBothDemo() {
  return (
    <ScrollArea
      type="always"
      className="h-44 w-full max-w-md rounded-lg border bg-muted/40"
      viewportProps={{ tabIndex: 0, role: "region", "aria-label": "Install log" }}
    >
      <pre className="p-4 pe-6 pb-6 font-mono text-xs leading-relaxed">{log.join("\n")}</pre>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

const demos: DemoMap = {
  "scroll-area": ScrollAreaDemo,
  "scroll-area-horizontal": ScrollAreaHorizontalDemo,
  "scroll-area-both": ScrollAreaBothDemo,
};

export default demos;
