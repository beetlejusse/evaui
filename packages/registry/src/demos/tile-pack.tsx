"use client";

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

function TilePackDemo() {
  return (
    <TilePack aria-label="Supported tools" className="max-w-2xl">
      {tools.map((tool) => (
        <TilePackItem key={tool.name} label={tool.name}>
          <HugeiconsIcon icon={tool.icon} aria-hidden="true" />
        </TilePackItem>
      ))}
    </TilePack>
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
    <TilePack aria-label="Guides">
      {tools.slice(0, 4).map((tool) => (
        <TilePackItem key={tool.name} label={tool.name} asChild>
          <a href="#tile-pack">
            <HugeiconsIcon icon={tool.icon} aria-hidden="true" />
          </a>
        </TilePackItem>
      ))}
    </TilePack>
  );
}

const demos: DemoMap = {
  "tile-pack": TilePackDemo,
  "tile-pack-captions": TilePackCaptionsDemo,
  "tile-pack-links": TilePackLinksDemo,
};

export default demos;
