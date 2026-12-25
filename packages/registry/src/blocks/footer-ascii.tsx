"use client";

import { GithubIcon, Linkedin01Icon, NewTwitterIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AsciiAurora } from "@/components/ui/ascii-aurora";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { PixelFlame } from "@/components/ui/pixel-flame";

const links = [
  "Leaderboard",
  "Insights",
  "Compare",
  "Documentation",
  "Changelog",
  "Privacy",
  "Terms",
  "Support",
];

const social = [
  { name: "GitHub", icon: GithubIcon },
  { name: "X", icon: NewTwitterIcon },
  { name: "LinkedIn", icon: Linkedin01Icon },
];

const focus = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** A short footer over a slow light made of characters. */
export default function FooterAscii() {
  const [paused, setPaused] = React.useState(false);

  return (
    <footer className="relative isolate overflow-hidden border-t bg-background text-foreground">
      <AsciiAurora paused={paused} className="top-auto h-56" />
      <div className="mx-auto max-w-6xl px-6 pt-14 pb-56">
        <div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <div className="flex items-end gap-3">
              <PixelFlame paused={paused} className="w-8" />
              <span className="font-medium text-2xl leading-none tracking-tight">Cinder</span>
            </div>
            <p className="mt-4 max-w-xs text-pretty text-muted-foreground text-sm">
              Only daily totals leave your machine. Never prompts, never code.
            </p>
            <ul className="mt-6 flex gap-2">
              {social.map((item) => (
                <li key={item.name}>
                  <a
                    href="#footer"
                    aria-label={item.name}
                    className={`grid size-9 place-items-center rounded-full border bg-background text-muted-foreground transition-colors hover:text-foreground ${focus}`}
                  >
                    <HugeiconsIcon icon={item.icon} className="size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
              {links.map((link) => (
                <li key={link}>
                  <a
                    href="#footer"
                    className={`rounded-sm text-muted-foreground transition-colors hover:text-foreground ${focus}`}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <MotionToggle
        paused={paused}
        onPausedChange={setPaused}
        label="background"
        className="absolute end-6 bottom-6"
      />
    </footer>
  );
}
