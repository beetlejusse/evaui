"use client";

import { cn } from "@/lib/utils";
import {
  AiBrain01Icon,
  CloudIcon,
  CodeIcon,
  CommandIcon,
  CubeIcon,
  PuzzleIcon,
  Rocket01Icon,
  SourceCodeIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { TilePack, TilePackItem } from "@/components/ui/tile-pack";

import { AppIcon, appLabel } from "./app-icons";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const tools = [
  { name: "Atlas", icon: AiBrain01Icon, share: "42.7%" },
  { name: "Relay", icon: CommandIcon, share: "36.8%" },
  { name: "Cobalt", icon: CubeIcon, share: "8.4%" },
  { name: "Nimbus", icon: CloudIcon, share: "4.5%" },
  { name: "Forge", icon: CodeIcon, share: "4.1%" },
  { name: "Orbit", icon: Rocket01Icon, share: "3.4%" },
  { name: "Mosaic", icon: PuzzleIcon, share: "0.1%" },
  { name: "Syntax", icon: SourceCodeIcon, share: "0.1%" },
];

const apps = [
  "mail",
  "calendar",
  "chat",
  "notes",
  "database",
  "payments",
  "storage",
  "analytics",
  "code",
  "customers",
] as const;

function TilePackDemo() {
  return (
    <div className="grid justify-items-center gap-8 text-center">
      <TilePack aria-label="Supported apps" className="max-w-[23rem]">
        {apps.map((name) => (
          <TilePackItem
            key={name}
            label={appLabel(name)}
            className="[&>span]:overflow-hidden [&>span]:border-0 [&_svg]:size-full!"
          >
            <AppIcon name={name} className="size-full rounded-[inherit] shadow-none" />
          </TilePackItem>
        ))}
      </TilePack>
      <div>
        <p className="font-semibold text-2xl tracking-tight">Ten apps on day one</p>
        <p className="mt-1.5 text-muted-foreground text-sm">Hover a tile and it straightens up.</p>
      </div>
    </div>
  );
}

function TilePackCaptionsDemo() {
  return (
    <TilePack aria-label="Share by tool" className="gap-x-5">
      {tools.slice(0, 5).map((tool, index) => (
        <TilePackItem
          key={tool.name}
          label={tool.name}
          caption={tool.share}
          size={index === 0 ? "lg" : "default"}
        >
          <HugeiconsIcon icon={tool.icon} aria-hidden="true" />
        </TilePackItem>
      ))}
    </TilePack>
  );
}

function TilePackLinksDemo() {
  return (
    <div className={cn(panel, "grid max-w-lg justify-items-center gap-6 px-6 py-8 text-center")}>
      <div>
        <p className="font-semibold text-xl tracking-tight">Start with a guide</p>
        <p className="mt-1 text-muted-foreground text-sm">Four short reads, one for each tool.</p>
      </div>
      <TilePack aria-label="Guides" className="gap-x-5">
        {tools.slice(0, 4).map((tool) => (
          <TilePackItem key={tool.name} label={tool.name} asChild>
            <a href="#tile-pack">
              <HugeiconsIcon icon={tool.icon} aria-hidden="true" />
            </a>
          </TilePackItem>
        ))}
      </TilePack>
    </div>
  );
}

const demos: DemoMap = {
  "tile-pack": TilePackDemo,
  "tile-pack-captions": TilePackCaptionsDemo,
  "tile-pack-links": TilePackLinksDemo,
};

export default demos;
