"use client";

import { cn } from "@/lib/utils";
import { Calendar03Icon, StarIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

import { people, photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const linkClasses =
  "rounded-sm font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function HoverCardDemo() {
  return (
    <article className={cn(panel, "max-w-md p-5")}>
      <header className="flex items-center gap-3">
        <img
          src={people.daniel.avatar}
          alt=""
          width={40}
          height={40}
          className="size-10 rounded-full bg-muted object-cover"
        />
        <div className="text-sm">
          <p className="font-medium leading-tight">{people.daniel.name}</p>
          <p className="text-muted-foreground">Yesterday at 18:20</p>
        </div>
      </header>
      <p className="mt-4 text-pretty text-sm leading-relaxed">
        Two days in the hills with{" "}
        <HoverCard>
          <HoverCardTrigger href="#maya-chen" className={linkClasses}>
            @maya
          </HoverCardTrigger>
          <HoverCardContent className="w-80">
            <div className="flex gap-4">
              <img
                src={people.maya.avatar}
                alt=""
                width={40}
                height={40}
                className="size-10 shrink-0 rounded-full bg-muted object-cover"
              />
              <div className="grid gap-1">
                <p className="font-semibold text-sm leading-none">{people.maya.name}</p>
                <p className="text-muted-foreground text-sm">
                  Maintainer of evaui. Writes about accessible components and design tokens.
                </p>
                <p className="mt-1 flex items-center gap-2 text-muted-foreground text-xs">
                  <HugeiconsIcon
                    icon={Calendar03Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="size-3.5"
                  />
                  Joined December 2024
                </p>
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>
        , who carried the good camera the whole way up. Worth every step.
      </p>
      <img
        src={photo(scenes.hazyHills, 408, 200)}
        alt="Layers of hills fading into morning haze"
        width={408}
        height={200}
        className="mt-4 h-44 w-full rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
      />
    </article>
  );
}

function HoverCardInlineDemo() {
  return (
    <article className={cn(panel, "grid max-w-md gap-2 p-6")}>
      <p className="font-semibold text-xl tracking-tight">Before you change an overlay</p>
      <p className="max-w-md text-pretty text-muted-foreground text-sm leading-relaxed">
        Every overlay in the library follows the same rules for focus and dismissal, described in
        the{" "}
        <HoverCard>
          <HoverCardTrigger href="#accessibility-guide" className={linkClasses}>
            accessibility guide
          </HoverCardTrigger>
          <HoverCardContent side="top" align="start" className="w-72">
            <div className="grid gap-1.5">
              <p className="font-semibold text-foreground text-sm leading-none">
                Accessibility guide
              </p>
              <p className="text-muted-foreground text-sm">
                Keyboard support, focus management, and screen reader behavior for every component.
              </p>
              <p className="text-muted-foreground text-xs">evaui.tech · 8 min read</p>
            </div>
          </HoverCardContent>
        </HoverCard>
        , which is worth reading before you customize them.
      </p>
    </article>
  );
}

function HoverCardDelayDemo() {
  return (
    <div className={cn(panel, "flex max-w-md items-start gap-3 p-5 text-sm")}>
      <img
        src={people.daniel.avatar}
        alt=""
        width={36}
        height={36}
        className="size-9 shrink-0 rounded-full bg-muted object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="text-pretty text-muted-foreground">
          <span className="font-medium text-foreground">{people.daniel.name}</span> opened a pull
          request in{" "}
          <HoverCard openDelay={150} closeDelay={100}>
            <HoverCardTrigger href="#evaui-registry" className={linkClasses}>
              evaui/registry
            </HoverCardTrigger>
            <HoverCardContent align="start" className="w-72">
              <div className="grid gap-2">
                <p className="font-semibold text-sm leading-none">evaui/registry</p>
                <p className="text-muted-foreground text-sm">
                  Component sources and the build pipeline that serves them as static JSON.
                </p>
                <div className="flex items-center gap-4 text-muted-foreground text-xs">
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
                    TypeScript
                  </span>
                  <span className="flex items-center gap-1">
                    <HugeiconsIcon
                      icon={StarIcon}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="size-3.5"
                    />
                    4.2k stars
                  </span>
                  <span>Updated 2 days ago</span>
                </div>
              </div>
            </HoverCardContent>
          </HoverCard>
        </div>
        <p className="mt-3 rounded-lg border bg-muted/30 px-3 py-2.5 font-medium">
          Keep the theme when a page is restored
        </p>
        <p className="mt-3 text-muted-foreground text-xs">4 files changed, 12 minutes ago</p>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "hover-card": HoverCardDemo,
  "hover-card-inline": HoverCardInlineDemo,
  "hover-card-delay": HoverCardDelayDemo,
};

export default demos;
