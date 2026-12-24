"use client";

import { Calendar03Icon, StarIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

import { people } from "./photos";
import type { DemoMap } from "./types";

const linkClasses =
  "rounded-sm font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function HoverCardDemo() {
  return (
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
  );
}

function HoverCardInlineDemo() {
  return (
    <p className="max-w-md text-muted-foreground text-sm leading-relaxed">
      Every overlay in the library follows the same rules for focus and dismissal, described in the{" "}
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
  );
}

function HoverCardDelayDemo() {
  return (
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
  );
}

const demos: DemoMap = {
  "hover-card": HoverCardDemo,
  "hover-card-inline": HoverCardInlineDemo,
  "hover-card-delay": HoverCardDelayDemo,
};

export default demos;
