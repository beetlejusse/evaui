"use client";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BookOpen01Icon,
  Layers01Icon,
  PackageIcon,
  PaintBoardIcon,
  Rocket01Icon,
  SourceCodeIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {} from "react";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

import { panel } from "./scene";
import type { DemoMap } from "./types";

const products = [
  {
    href: "#components",
    icon: Layers01Icon,
    title: "Components",
    description: "Accessible building blocks you copy into your app.",
  },
  {
    href: "#themes",
    icon: PaintBoardIcon,
    title: "Themes",
    description: "Token sets for light and dark mode.",
  },
  {
    href: "#registry",
    icon: PackageIcon,
    title: "Registry",
    description: "Host your own components behind a namespace.",
  },
];

const resources = [
  {
    href: "#getting-started",
    icon: Rocket01Icon,
    title: "Getting started",
    description: "Install the CLI and add your first component.",
  },
  {
    href: "#guides",
    icon: BookOpen01Icon,
    title: "Guides",
    description: "Forms, theming, and server components.",
  },
  {
    href: "#source",
    icon: SourceCodeIcon,
    title: "Source",
    description: "Read the code and open an issue.",
  },
];

type MenuEntry = (typeof products)[number];

function MenuEntries({ entries }: { entries: MenuEntry[] }) {
  return (
    <ul className="grid w-52 gap-1 @md:w-64 @lg:w-80">
      {entries.map((entry) => (
        <li key={entry.href}>
          <NavigationMenuLink asChild>
            <a href={entry.href} className="flex-row items-start gap-3">
              <HugeiconsIcon
                icon={entry.icon}
                strokeWidth={2}
                aria-hidden="true"
                className="mt-0.5"
              />
              <span className="grid gap-0.5">
                <span className="font-medium leading-none">{entry.title}</span>
                <span className="text-muted-foreground text-xs leading-snug">
                  {entry.description}
                </span>
              </span>
            </a>
          </NavigationMenuLink>
        </li>
      ))}
    </ul>
  );
}

/** A page for the menus to belong to. */
function Site({
  title,
  detail,
  children,
}: {
  title: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn(panel, "max-w-3xl")}>
      <div className="flex items-center gap-4 border-b px-4 py-2.5">
        <a href="#home" className="flex items-center gap-2 rounded-md font-semibold text-sm">
          <AppLogo className="size-6" />
          <AppName fallback="Your app" className="max-sm:sr-only" />
        </a>
        <div className="relative z-10 flex flex-1 justify-center">{children}</div>
        <Button size="sm" className="max-sm:hidden">
          Sign up
        </Button>
      </div>
      <div className="grid justify-items-center px-6 py-16 text-center">
        <p className="max-w-md text-balance font-semibold text-3xl tracking-tight sm:text-4xl">
          {title}
        </p>
        <p className="mt-3 max-w-sm text-pretty text-muted-foreground text-sm">{detail}</p>
      </div>
    </div>
  );
}

function NavigationMenuDemo() {
  return (
    <Site
      title="The parts you need, already finished"
      detail="Open Products or Resources to see where everything lives."
    >
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuEntries entries={products} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuEntries entries={resources} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem className="@max-md:hidden">
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <a href="#pricing">Pricing</a>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </Site>
  );
}

function NavigationMenuNoViewportDemo() {
  return (
    <Site
      title="Read a little, build a lot"
      detail="Each list opens under its own trigger, and only takes the space it needs."
    >
      <NavigationMenu viewport={false} aria-label="Documentation">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-44 gap-1">
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#introduction">Introduction</a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#installation">Installation</a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#theming">Theming</a>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Community</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-44 gap-1">
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#discussions">Discussions</a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#showcase">Showcase</a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#contributing">Contributing</a>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </Site>
  );
}

function NavigationMenuIndicatorDemo() {
  return (
    <Site
      title="One library, every screen"
      detail="The arrow travels to whichever menu is open. Overview is the page you are on."
    >
      <NavigationMenu aria-label="Site">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink asChild active className={navigationMenuTriggerStyle()}>
              <a href="#overview">Overview</a>
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuEntries entries={products} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem className="@max-md:hidden">
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuEntries entries={resources} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuIndicator />
        </NavigationMenuList>
      </NavigationMenu>
    </Site>
  );
}

const demos: DemoMap = {
  "navigation-menu": NavigationMenuDemo,
  "navigation-menu-no-viewport": NavigationMenuNoViewportDemo,
  "navigation-menu-indicator": NavigationMenuIndicatorDemo,
};

export default demos;
