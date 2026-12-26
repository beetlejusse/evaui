"use client";

import { cn } from "@/lib/utils";
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  File01Icon,
  Folder01Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

import { photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const stops = [
  ["08:12", "Lisbon Oriente"],
  ["09:26", "Coimbra-B"],
  ["10:04", "Aveiro"],
  ["10:39", "Porto Campanhã"],
];

function CollapsibleDemo() {
  return (
    <Collapsible className={cn(panel, "max-w-md overflow-hidden")}>
      <div className="flex items-center gap-4 p-4">
        <img
          src={photo(scenes.goldenCity, 72)}
          alt=""
          width={72}
          height={72}
          className="size-18 rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">Lisbon to Porto</p>
          <p className="mt-0.5 text-muted-foreground text-sm">Friday, 2 h 27, coach 4</p>
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon">
            <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} aria-hidden="true" />
            <span className="sr-only">Toggle stops</span>
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <ol className="border-t px-5 py-4 text-sm">
          {stops.map(([time, name], index) => (
            <li key={name} className="relative flex items-center gap-4 py-2">
              <span className="w-10 text-muted-foreground tabular-nums">{time}</span>
              <span className="relative z-10 size-2.5 rounded-full border-2 border-primary bg-card" />
              {index < stops.length - 1 ? (
                <span className="absolute top-1/2 left-[60px] h-full w-0.5 bg-primary/40" />
              ) : null}
              <span className="font-medium">{name}</span>
            </li>
          ))}
        </ol>
      </CollapsibleContent>
      <div className="flex justify-between gap-4 border-t bg-muted/30 px-5 py-3 text-sm">
        <span className="text-muted-foreground">Two seats by the window</span>
        <span className="font-medium tabular-nums">€52.40</span>
      </div>
    </Collapsible>
  );
}

const lines = [
  { label: "Team plan, 5 seats", amount: "$100.00" },
  { label: "Extra build minutes", amount: "$12.50" },
  { label: "Annual discount", amount: "−$22.50" },
];

function CollapsibleControlledDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-xs rounded-lg border bg-card text-card-foreground"
    >
      <div className="flex items-center justify-between gap-4 p-4">
        <div>
          <p className="text-muted-foreground text-sm">Due on 1 July</p>
          <p className="font-semibold text-lg tabular-nums">$90.00</p>
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="outline" size="sm" className="group">
            {open ? "Hide details" : "Show details"}
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              strokeWidth={2}
              aria-hidden="true"
              className="transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
            />
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-t p-4 text-sm">
          {lines.map((line) => (
            <React.Fragment key={line.label}>
              <dt className="text-muted-foreground">{line.label}</dt>
              <dd className="text-end tabular-nums">{line.amount}</dd>
            </React.Fragment>
          ))}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  );
}

interface TreeNode {
  name: string;
  children?: TreeNode[];
}

const tree: TreeNode[] = [
  {
    name: "src",
    children: [
      {
        name: "components",
        children: [{ name: "button.tsx" }, { name: "collapsible.tsx" }, { name: "dialog.tsx" }],
      },
      { name: "lib", children: [{ name: "utils.ts" }] },
      { name: "index.ts" },
    ],
  },
  { name: "package.json" },
  { name: "README.md" },
];

const rowClassName =
  "flex w-full items-center gap-2 rounded-sm px-2 py-1 text-start text-sm [&_svg]:size-4 [&_svg]:shrink-0";

function TreeItem({ node, defaultOpen = false }: { node: TreeNode; defaultOpen?: boolean }) {
  if (!node.children) {
    return (
      <li className={rowClassName}>
        <span aria-hidden="true" className="size-4 shrink-0" />
        <HugeiconsIcon
          icon={File01Icon}
          strokeWidth={2}
          aria-hidden="true"
          className="text-muted-foreground"
        />
        {node.name}
      </li>
    );
  }

  return (
    <li>
      <Collapsible defaultOpen={defaultOpen}>
        <CollapsibleTrigger
          className={`${rowClassName} group hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset`}
        >
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-90 motion-reduce:transition-none rtl:rotate-180"
          />
          <HugeiconsIcon
            icon={Folder01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="text-muted-foreground"
          />
          {node.name}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="ms-4 border-s ps-1">
            {node.children.map((child) => (
              <TreeItem key={child.name} node={child} />
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

function CollapsibleTreeDemo() {
  return (
    <ul className="w-full max-w-xs rounded-lg border bg-card p-2 font-mono text-card-foreground">
      {tree.map((node) => (
        <TreeItem key={node.name} node={node} defaultOpen />
      ))}
    </ul>
  );
}

const demos: DemoMap = {
  collapsible: CollapsibleDemo,
  "collapsible-controlled": CollapsibleControlledDemo,
  "collapsible-tree": CollapsibleTreeDemo,
};

export default demos;
