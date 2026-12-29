"use client";

import { DiscordIcon, GithubIcon, NewTwitterIcon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { EclipseFooter, type EclipseFooterSocial } from "@/components/ui/eclipse-footer";

import type { DemoMap } from "./types";

const socials: EclipseFooterSocial[] = [
  { label: "GitHub", href: "https://github.com", icon: GithubIcon },
  { label: "X", href: "https://x.com", icon: NewTwitterIcon },
  { label: "Discord", href: "https://discord.com", icon: DiscordIcon },
];

function EclipseFooterDemo() {
  return (
    <EclipseFooter
      headline="The next thing you build starts here."
      action={<Button size="lg">Get started</Button>}
      socials={socials}
    />
  );
}

function EclipseFooterColorDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <EclipseFooter
        brand="Perigee"
        color="oklch(0.72 0.17 250)"
        stars={90}
        headline="Mail, once a day."
        links={[
          { label: "How it works", href: "#how" },
          { label: "Pricing", href: "#pricing" },
          { label: "Write to us", href: "#contact" },
        ]}
        legal="© 2026 Perigee Mail"
      />
    </div>
  );
}

function EclipseFooterBarDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <EclipseFooter
        brand="Umbra"
        color="oklch(0.8 0.14 85)"
        stars={30}
        legal="© 2026 Umbra Observatory"
        skyClassName="h-48 @2xl:h-56"
      />
    </div>
  );
}

const demos: DemoMap = {
  "eclipse-footer": EclipseFooterDemo,
  "eclipse-footer-color": EclipseFooterColorDemo,
  "eclipse-footer-bar": EclipseFooterBarDemo,
};

export default demos;
