"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { people } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

function SkeletonDemo() {
  return (
    <div aria-busy="true" className={cn(panel, "max-w-2xl p-5")}>
      <span className="sr-only">Loading articles…</span>
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-5 h-40 w-full rounded-xl" />
      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {["w-4/5", "w-3/5", "w-2/3"].map((width) => (
          <div key={width} className="grid gap-2.5 max-sm:not-first:hidden">
            <Skeleton className={cn("h-4", width)} />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}

function SkeletonCardDemo() {
  return (
    <div
      aria-busy="true"
      className="grid w-full max-w-xs gap-4 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <span className="sr-only">Loading article…</span>
      <Skeleton className="aspect-video w-full rounded-md" />
      <div className="grid gap-2">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <Skeleton className="h-9 w-28" />
    </div>
  );
}

const rows = ["w-32", "w-40", "w-28", "w-36"];

function SkeletonListDemo() {
  return (
    <div aria-busy="true" className="w-full max-w-sm">
      <span className="sr-only">Loading members…</span>
      <ul className="divide-y rounded-lg border bg-card">
        {rows.map((width) => (
          <li key={width} className="flex items-center gap-3 p-3">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className={`h-4 ${width}`} />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-14 rounded-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function SkeletonLoadedDemo() {
  const [loading, setLoading] = React.useState(true);

  return (
    <div className="grid w-full max-w-xs justify-items-center gap-4">
      <div
        aria-busy={loading}
        aria-live="polite"
        className="flex w-full items-center gap-4 rounded-lg border bg-card p-4 text-card-foreground"
      >
        {loading ? (
          <>
            <span className="sr-only">Loading profile…</span>
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-36" />
            </div>
            <Skeleton className="h-5 w-12 rounded-full" />
          </>
        ) : (
          <>
            <img
              src={people.maya.avatar}
              alt=""
              width={48}
              height={48}
              className="size-12 shrink-0 rounded-full bg-muted object-cover"
            />
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="truncate font-medium text-sm leading-none">{people.maya.name}</p>
              <p className="truncate text-muted-foreground text-sm">{people.maya.email}</p>
            </div>
            <Badge variant="secondary">Admin</Badge>
          </>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={() => setLoading((current) => !current)}>
        {loading ? "Show content" : "Show skeleton"}
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  skeleton: SkeletonDemo,
  "skeleton-card": SkeletonCardDemo,
  "skeleton-list": SkeletonListDemo,
  "skeleton-loaded": SkeletonLoadedDemo,
};

export default demos;
