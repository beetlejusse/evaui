"use client";

import {
  AiBrain01Icon,
  Calendar03Icon,
  CommandIcon,
  CubeIcon,
  GithubIcon,
  GlobeIcon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { AchievementBadge } from "@/components/ui/achievement-badge";
import { CopyButton } from "@/components/ui/copy-button";
import { LiveIndicator } from "@/components/ui/live-indicator";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { StatTile, StatTileGroup } from "@/components/ui/stat-tile";
import { TilePack, TilePackItem } from "@/components/ui/tile-pack";

const facts = [
  { icon: Calendar03Icon, text: "Joined November 2026" },
  { icon: Location01Icon, text: "Bergen" },
  { icon: GlobeIcon, text: "mira.example" },
];

const tools = [
  { name: "Atlas", icon: AiBrain01Icon },
  { name: "Relay", icon: CommandIcon },
  { name: "Cobalt", icon: CubeIcon },
  { name: "GitHub", icon: GithubIcon },
];

/** A public profile: who it is, what they use, and what they have earned. */
export default function ProfileShowcase() {
  return (
    <section aria-labelledby="profile-name" className="bg-background py-16 text-foreground">
      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 px-6">
        <div className="relative isolate overflow-hidden rounded-3xl border bg-card px-6 py-10 text-center text-card-foreground">
          <div
            aria-hidden="true"
            className="-z-10 absolute inset-x-0 top-0 h-44 bg-[radial-gradient(55%_100%_at_50%_0%,color-mix(in_oklab,var(--primary)_30%,transparent),transparent)]"
          />
          <PixelAvatar seed="mira" className="mx-auto size-24 rounded-full" />
          <h2 id="profile-name" className="mt-5 font-medium text-3xl tracking-tight">
            Mira Halvorsen
          </h2>
          <p className="mt-1 font-mono text-muted-foreground text-sm">@mira</p>
          <LiveIndicator className="mt-4 text-sm">Coding now</LiveIndicator>
          <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-muted-foreground text-sm">
            {facts.map((fact) => (
              <li key={fact.text} className="flex items-center gap-2">
                <HugeiconsIcon icon={fact.icon} className="size-4" aria-hidden="true" />
                {fact.text}
              </li>
            ))}
          </ul>
          <StatTileGroup minWidth="8rem" className="mx-auto mt-8 max-w-2xl">
            <StatTile variant="inset" align="center" label="Tokens" value="8.38B" />
            <StatTile variant="inset" align="center" label="Spend" value="$920" />
            <StatTile variant="inset" align="center" label="Streak" value="26 days" />
            <StatTile variant="inset" align="center" label="Rank" value="#8" />
          </StatTileGroup>
          <CopyButton
            value="https://cinder.example/mira"
            variant="outline"
            size="sm"
            className="mt-7"
          >
            Copy profile link
          </CopyButton>
        </div>

        <div className="rounded-3xl border bg-card px-6 py-8 text-center text-card-foreground">
          <h3 className="font-medium text-lg">The toolbox</h3>
          <p className="mt-1 mb-6 text-muted-foreground text-sm">What Mira works with</p>
          <TilePack aria-label="Tools">
            {tools.map((tool) => (
              <TilePackItem key={tool.name} label={tool.name}>
                <HugeiconsIcon icon={tool.icon} aria-hidden="true" />
              </TilePackItem>
            ))}
          </TilePack>
        </div>

        <div className="rounded-3xl border bg-card p-6 text-card-foreground">
          <h3 className="mb-5 font-medium text-lg">6 of 8 unlocked</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <AchievementBadge title="First burn" glyph="flame" />
            <AchievementBadge title="Week on fire" glyph="calendar" />
            <AchievementBadge title="Night owl" glyph="moon" tier="silver" />
            <AchievementBadge title="Crowd pleaser" glyph="heart" tier="silver" />
            <AchievementBadge title="Top 10" glyph="trophy" tier="gold" />
            <AchievementBadge title="Liftoff" glyph="rocket" tier="accent" />
            <AchievementBadge title="Month on fire" glyph="star" locked progress={0.86} />
            <AchievementBadge title="Unstoppable" glyph="bolt" locked progress={0.26} />
          </div>
        </div>
      </div>
    </section>
  );
}
