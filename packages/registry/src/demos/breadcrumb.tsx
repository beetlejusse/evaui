"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type * as React from "react";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import { photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const album = [
  { id: scenes.lake, name: "The lake" },
  { id: scenes.mountains, name: "Pass road" },
  { id: scenes.cloudPeaks, name: "Above it all" },
  { id: scenes.fogForest, name: "Way down" },
];

function BreadcrumbDemo() {
  return (
    <div className={cn(panel, "max-w-2xl p-5")}>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#library">Library</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#travel">Travel</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Dolomites</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <p className="font-semibold text-2xl tracking-tight">Dolomites</p>
        <p className="text-muted-foreground text-sm">48 photos</p>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {album.map(({ id, name }) => (
          <li key={id} className="text-sm">
            <img
              src={photo(id, 160)}
              alt=""
              width={160}
              height={160}
              className="aspect-square w-full rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
            />
            <p className="mt-2 truncate">{name}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const source = [
  "export function BreadcrumbSeparator({ children }) {",
  "  return (",
  '    <li role="presentation" aria-hidden="true">',
  "      {children ?? <ChevronIcon />}",
  "    </li>",
  "  );",
];

function BreadcrumbSeparatorDemo() {
  return (
    <div className={cn(panel, "max-w-xl overflow-hidden")}>
      <div className="border-b px-4 py-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#evaui">evaui</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink href="#registry">registry</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink href="#ui">ui</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="font-mono">breadcrumb.tsx</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <ol className="bg-muted/30 py-3 font-mono text-[13px] leading-6">
        {source.map((line, index) => (
          <li key={line} className="flex gap-4 px-4">
            <span aria-hidden="true" className="w-4 select-none text-end text-muted-foreground/70">
              {index + 1}
            </span>
            <code className="min-w-0 flex-1 whitespace-pre-wrap break-words">{line}</code>
          </li>
        ))}
      </ol>
    </div>
  );
}

const hiddenCrumbs = [
  { href: "#workspace", label: "Analytical Engines" },
  { href: "#projects", label: "Projects" },
  { href: "#docs-site", label: "Docs site" },
];

function BreadcrumbEllipsisDemo() {
  return (
    <div className={cn(panel, "max-w-xl p-5")}>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <Popover>
              <PopoverTrigger
                aria-label="Show hidden breadcrumbs"
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <BreadcrumbEllipsis className="size-6" />
              </PopoverTrigger>
              <PopoverContent align="start" className="w-48 p-1">
                <ul className="grid">
                  {hiddenCrumbs.map((crumb) => (
                    <li key={crumb.href}>
                      <a
                        href={crumb.href}
                        className="block rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                      >
                        {crumb.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#deployments">Deployments</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Production</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-semibold text-2xl tracking-tight">Production</p>
          <p className="mt-1 text-muted-foreground text-sm">Version 2.4.0, live for 12 minutes</p>
        </div>
        <Button variant="outline" size="sm">
          Roll back
        </Button>
      </div>
    </div>
  );
}

/** Stands in for a router link (`next/link`, the React Router `Link`, and so on). */
function RouterLink({ to, ...props }: { to: string } & React.ComponentPropsWithoutRef<"a">) {
  return <a href={to} {...props} />;
}

function BreadcrumbRouterDemo() {
  return (
    <article className={cn(panel, "max-w-md p-6")}>
      <Breadcrumb className="w-full max-w-sm">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem className="shrink-0">
            <BreadcrumbLink asChild>
              <RouterLink to="#docs">Docs</RouterLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="shrink-0">
            <BreadcrumbLink asChild>
              <RouterLink to="#guides">Guides</RouterLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="truncate">
              Publishing your own registry with a custom namespace
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <p className="mt-5 text-balance font-semibold text-2xl tracking-tight">
        Publishing your own registry with a custom namespace
      </p>
      <p className="mt-3 text-pretty text-muted-foreground text-sm leading-relaxed">
        A namespace is a short name in front of your components, so people can tell yours from
        everybody else’s.
      </p>
    </article>
  );
}

const demos: DemoMap = {
  breadcrumb: BreadcrumbDemo,
  "breadcrumb-separator": BreadcrumbSeparatorDemo,
  "breadcrumb-ellipsis": BreadcrumbEllipsisDemo,
  "breadcrumb-router": BreadcrumbRouterDemo,
};

export default demos;
