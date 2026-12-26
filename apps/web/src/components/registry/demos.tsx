import { ArrowRight, Download, Heart, Loader2 } from "@/components/icons";
import { SettingRow, Specimen, Specimens } from "@evaui/registry/demos/scene";
import { Button } from "@evaui/registry/ui/button";
import { ShimmerButton } from "@evaui/registry/ui/shimmer-button";
import type { ReactNode } from "react";

import {
  MarqueeCardsDemo,
  MarqueeDemo,
  MarqueeRowsDemo,
  MarqueeVerticalDemo,
} from "./marquee-demos";
import { NavbarCustomGroupsDemo, NavbarDemo, NavbarPhotoDemo } from "./navbar-demos";
import { SidebarDemo, SidebarRailDemo, SidebarV2Demo, SidebarV2InboxDemo } from "./sidebar-demos";

/**
 * Live demos keyed by the `name` used in the registry manifest's `examples`.
 * These render the *real* components (imported from @evaui/registry), so every
 * preview on the site is genuinely interactive, never a screenshot.
 */
export const demos: Record<string, ReactNode> = {
  // Button -------------------------------------------------------------------
  button: (
    <div className="grid justify-items-center text-center">
      <p className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl">
        Ready when you are
      </p>
      <p className="mt-4 max-w-sm text-pretty text-muted-foreground">
        Everything is saved. Publish now, or take the file with you and sleep on it.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button size="lg">
          Publish <ArrowRight />
        </Button>
        <Button size="lg" variant="outline">
          <Download /> Download
        </Button>
        <Button size="lg" variant="ghost">
          Not now
        </Button>
      </div>
    </div>
  ),
  "button-variants": (
    <Specimens>
      <Specimen name="default" className="basis-48">
        <Button>Publish</Button>
      </Specimen>
      <Specimen name="secondary" className="basis-48">
        <Button variant="secondary">Save draft</Button>
      </Specimen>
      <Specimen name="outline" className="basis-48">
        <Button variant="outline">Preview</Button>
      </Specimen>
      <Specimen name="ghost" className="basis-48">
        <Button variant="ghost">Cancel</Button>
      </Specimen>
      <Specimen name="link" className="basis-48">
        <Button variant="link">Learn more</Button>
      </Specimen>
      <Specimen name="destructive" className="basis-48">
        <Button variant="destructive">Delete</Button>
      </Specimen>
    </Specimens>
  ),
  "button-sizes": (
    <Specimens>
      <Specimen name="sm">
        <Button size="sm">Follow</Button>
      </Specimen>
      <Specimen name="default">
        <Button>Follow</Button>
      </Specimen>
      <Specimen name="lg">
        <Button size="lg">Follow</Button>
      </Specimen>
      <Specimen name="icon">
        <Button size="icon" aria-label="Like">
          <Heart />
        </Button>
      </Specimen>
    </Specimens>
  ),
  "button-as-child": (
    <SettingRow title="New here?" detail="The guide takes about five minutes.">
      <Button asChild>
        <a href="/docs">
          Read the docs <ArrowRight />
        </a>
      </Button>
    </SettingRow>
  ),
  "button-loading": (
    <Button disabled>
      <Loader2 className="animate-spin" /> Please wait
    </Button>
  ),

  // Shimmer Button -----------------------------------------------------------
  "shimmer-button": (
    <div className="grid justify-items-center text-center">
      <p className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl">
        The good part starts here
      </p>
      <p className="mt-4 max-w-sm text-pretty text-muted-foreground">
        Two minutes to set up, and nothing to pay until you invite someone.
      </p>
      <ShimmerButton size="lg" className="mt-8">
        Get started <ArrowRight />
      </ShimmerButton>
    </div>
  ),
  "shimmer-button-default": (
    <SettingRow title="Ready in two minutes" detail="No card, and no call with sales.">
      <ShimmerButton>
        Get started <ArrowRight />
      </ShimmerButton>
    </SettingRow>
  ),
  "shimmer-button-custom": (
    <SettingRow title="Turbo builds" detail="Eight cores, for when it is already late.">
      <ShimmerButton
        variant="secondary"
        shimmerColor="oklch(0.7 0.2 200 / 0.6)"
        shimmerDuration={1.6}
      >
        Turn on turbo
      </ShimmerButton>
    </SettingRow>
  ),

  // Navbar -------------------------------------------------------------------
  navbar: <NavbarDemo />,
  "navbar-default": <NavbarPhotoDemo />,
  "navbar-custom-groups": <NavbarCustomGroupsDemo />,

  // Sidebars -----------------------------------------------------------------
  sidebar: <SidebarDemo />,
  "sidebar-preview": <SidebarRailDemo />,
  "sidebar-v2": <SidebarV2Demo />,
  "sidebar-v2-preview": <SidebarV2InboxDemo />,

  // Marquee ------------------------------------------------------------------
  marquee: <MarqueeDemo />,
  "marquee-rows": <MarqueeRowsDemo />,
  "marquee-cards": <MarqueeCardsDemo />,
  "marquee-vertical": <MarqueeVerticalDemo />,
};

export function getDemo(name: string): ReactNode {
  return demos[name] ?? null;
}
