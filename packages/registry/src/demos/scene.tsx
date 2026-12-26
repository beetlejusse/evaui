import type * as React from "react";

import { cn } from "@/lib/utils";

/** The card most demo scenes sit on, so they read as pieces of one product. */
export const panel =
  "w-full rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06),0_16px_40px_-20px_rgb(0_0_0/0.35)]";

/** One line of a settings page: what it is about, and the control at the end. */
export function SettingRow({
  title,
  detail,
  className,
  children,
}: {
  title: React.ReactNode;
  detail: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        panel,
        "flex max-w-lg flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4",
        className
      )}
    >
      <div className="min-w-44 flex-1 text-sm">
        <p className="font-medium">{title}</p>
        <p className="mt-0.5 text-pretty text-muted-foreground">{detail}</p>
      </div>
      {children}
    </div>
  );
}

/** A board of samples: one cell for each size, variant or state, named underneath. */
export function Specimens({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn(panel, "max-w-2xl overflow-hidden", className)}>
      {/* The gaps let the border color through, however the cells wrap. */}
      <dl className="flex flex-wrap gap-px bg-border">{children}</dl>
    </div>
  );
}

export function Specimen({
  name,
  className,
  children,
}: {
  name: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex grow basis-36 flex-col-reverse bg-card", className)}>
      <dt className="border-t px-3 py-2 text-center font-mono text-muted-foreground text-xs">
        {name}
      </dt>
      <dd className="grid min-h-28 grow place-items-center p-5">{children}</dd>
    </div>
  );
}

/** Four controls around a middle, each on the side it is named after. */
export const compass = {
  root: "grid grid-cols-3 place-items-center gap-2",
  top: "col-start-2 row-start-1",
  left: "col-start-1 row-start-2 justify-self-end",
  right: "col-start-3 row-start-2 justify-self-start",
  bottom: "col-start-2 row-start-3",
} as const;
