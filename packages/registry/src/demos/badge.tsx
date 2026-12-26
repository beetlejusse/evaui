"use client";

import { cn } from "@/lib/utils";
import {
  ArrowUpRight01Icon,
  AtIcon,
  InboxIcon,
  NoteEditIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Badge } from "@/components/ui/badge";

import { Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

const environments = [
  { name: "Production", detail: "v2.4.0, 12 minutes ago", variant: "success", status: "Healthy" },
  { name: "Staging", detail: "v2.5.0-rc.1, building now", variant: "info", status: "Deploying" },
  { name: "Preview", detail: "checkout-redesign", variant: "warning", status: "Slow" },
  {
    name: "Nightly",
    detail: "Stopped at the type check",
    variant: "destructive",
    status: "Failed",
  },
] as const;

function BadgeDemo() {
  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="flex items-center gap-2 border-b px-5 py-4">
        <p className="font-semibold">Environments</p>
        <Badge variant="secondary">4</Badge>
        <Badge className="ml-auto">New</Badge>
      </div>
      <ul>
        {environments.map(({ name, detail, variant, status }) => (
          <li key={name} className="flex items-center gap-4 px-5 py-3 not-last:border-b">
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">{name}</p>
              <p className="truncate text-muted-foreground">{detail}</p>
            </div>
            <Badge variant={variant}>
              {variant === "success" ? (
                <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} aria-hidden="true" />
              ) : null}
              {status}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BadgeVariantsDemo() {
  return (
    <Specimens>
      <Specimen name="default">
        <Badge>New</Badge>
      </Specimen>
      <Specimen name="secondary">
        <Badge variant="secondary">Draft</Badge>
      </Specimen>
      <Specimen name="outline">
        <Badge variant="outline">v2.4</Badge>
      </Specimen>
      <Specimen name="destructive">
        <Badge variant="destructive">Overdue</Badge>
      </Specimen>
      <Specimen name="success">
        <Badge variant="success">Paid</Badge>
      </Specimen>
      <Specimen name="warning">
        <Badge variant="warning">Expires soon</Badge>
      </Specimen>
      <Specimen name="info">
        <Badge variant="info">Beta</Badge>
      </Specimen>
      <Specimen name="with an icon">
        <Badge variant="secondary">
          <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} aria-hidden="true" />
          Verified
        </Badge>
      </Specimen>
    </Specimens>
  );
}

const mailboxes = [
  { name: "Inbox", icon: InboxIcon, count: "8", variant: "default" },
  { name: "Mentions", icon: AtIcon, count: "99+", variant: "destructive" },
  { name: "Drafts", icon: NoteEditIcon, count: "0", variant: "outline" },
] as const;

function BadgeCountDemo() {
  const [open, setOpen] = React.useState<string>("Inbox");
  return (
    <ul aria-label="Mailboxes" className={cn(panel, "grid max-w-xs gap-0.5 p-2")}>
      {mailboxes.map(({ name, icon, count, variant }) => (
        <li key={name}>
          <button
            type="button"
            aria-current={open === name}
            onClick={() => setOpen(name)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-sm outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-muted aria-[current=true]:font-medium"
          >
            <HugeiconsIcon icon={icon} strokeWidth={1.8} className="size-4.5" aria-hidden="true" />
            <span className="flex-1">{name}</span>
            <Badge variant={variant} className="h-5 min-w-5 px-1 tabular-nums">
              {count}
            </Badge>
          </button>
        </li>
      ))}
    </ul>
  );
}

function BadgeLinkDemo() {
  return (
    <div className="grid justify-items-center text-center">
      <Badge asChild variant="secondary">
        <a href="#changelog">
          Read the changelog
          <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} aria-hidden="true" />
        </a>
      </Badge>
      <p className="mt-5 text-balance font-semibold text-4xl tracking-tight">
        Checkout, minus the typing
      </p>
      <p className="mt-3 max-w-sm text-pretty text-muted-foreground">
        Version 2.4 remembers where your customers live.
      </p>
    </div>
  );
}

const demos: DemoMap = {
  badge: BadgeDemo,
  "badge-variants": BadgeVariantsDemo,
  "badge-count": BadgeCountDemo,
  "badge-link": BadgeLinkDemo,
};

export default demos;
