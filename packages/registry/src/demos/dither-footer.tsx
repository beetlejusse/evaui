"use client";

import { DiscordIcon, GithubIcon, NewTwitterIcon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { DitherFooter, type DitherFooterSocial } from "@/components/ui/dither-footer";

import type { DemoMap } from "./types";

const socials: DitherFooterSocial[] = [
  { label: "GitHub", href: "https://github.com", icon: GithubIcon },
  { label: "X", href: "https://x.com", icon: NewTwitterIcon },
  { label: "Discord", href: "https://discord.com", icon: DiscordIcon },
];

function DitherFooterDemo() {
  return (
    <DitherFooter
      headline="Build the next page before the coffee cools."
      action={<Button>Get started</Button>}
      tagline="Components you copy in and own."
      socials={socials}
    />
  );
}

function DitherFooterCoarseDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <DitherFooter
        brand="Harbor"
        color="oklch(0.62 0.19 255)"
        pixel={6}
        speed={0.7}
        tagline="Tide tables and moorings for small boats."
        columns={[
          {
            title: "Charts",
            links: [
              { label: "Today's tides", href: "#tides" },
              { label: "Moorings", href: "#moorings" },
            ],
          },
          {
            title: "Club",
            links: [
              { label: "Join", href: "#join" },
              { label: "Notices", href: "#notices" },
            ],
          },
        ]}
        legal="© 2026 Harbor Sailing Club"
      />
    </div>
  );
}

function DitherFooterMonoDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <DitherFooter
        brand="Plain Text Press"
        color="var(--foreground)"
        pixel={3}
        columns={[]}
        legal="© 2026 Plain Text Press. Printed in one color."
        tideClassName="h-32 @2xl:h-32"
      />
    </div>
  );
}

const demos: DemoMap = {
  "dither-footer": DitherFooterDemo,
  "dither-footer-coarse": DitherFooterCoarseDemo,
  "dither-footer-mono": DitherFooterMonoDemo,
};

export default demos;
