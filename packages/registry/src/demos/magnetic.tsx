"use client";

import {
  ArrowUpRight01Icon,
  Bookmark01Icon,
  FavouriteIcon,
  Mail01Icon,
  Notification03Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic";

import type { DemoMap } from "./types";

function MagneticDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col items-center justify-between gap-12 py-8 @lg:flex-row">
      <h3 className="max-w-md text-balance text-center font-display font-semibold text-4xl leading-[1.05] tracking-tight @lg:text-start @lg:text-5xl">
        Have something in mind? Tell us about it.
      </h3>
      <Magnetic range={90} strength={0.4} className="shrink-0">
        <button
          type="button"
          className="grid size-40 place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {/* The label goes a little further than the disc, which gives it depth. */}
          <span className="flex translate-x-[calc(var(--magnetic-x,0px)*0.35)] translate-y-[calc(var(--magnetic-y,0px)*0.35)] flex-col items-center gap-2 font-medium">
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              strokeWidth={1.8}
              aria-hidden="true"
              className="size-7 rtl:-scale-x-100"
            />
            Say hello
          </span>
        </button>
      </Magnetic>
    </div>
  );
}

const actions = [
  { icon: Search01Icon, label: "Search" },
  { icon: Mail01Icon, label: "Messages" },
  { icon: Notification03Icon, label: "Notifications" },
  { icon: FavouriteIcon, label: "Favorites" },
  { icon: Bookmark01Icon, label: "Saved" },
];

function MagneticToolbarDemo() {
  return (
    <div className="flex items-center gap-2 rounded-full border bg-card p-2 shadow-sm">
      {actions.map((action) => (
        <Magnetic key={action.label} range={24} strength={0.45}>
          <Button
            variant="ghost"
            size="icon"
            aria-label={action.label}
            className="size-11 rounded-full"
          >
            <HugeiconsIcon
              icon={action.icon}
              strokeWidth={1.8}
              aria-hidden="true"
              className="size-5"
            />
          </Button>
        </Magnetic>
      ))}
    </div>
  );
}

function MagneticAsChildDemo() {
  return (
    <nav
      aria-label="Studio"
      className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6"
    >
      {["Work", "Studio", "Journal", "Contact"].map((page) => (
        <Magnetic key={page} asChild strength={0.3} range={40}>
          <a
            href={`#magnetic-demo-${page.toLowerCase()}`}
            className="rounded-md px-2 py-1 font-display font-medium text-2xl tracking-tight transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {page}
          </a>
        </Magnetic>
      ))}
    </nav>
  );
}

const demos: DemoMap = {
  magnetic: MagneticDemo,
  "magnetic-toolbar": MagneticToolbarDemo,
  "magnetic-as-child": MagneticAsChildDemo,
};

export default demos;
