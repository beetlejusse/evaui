"use client";

import { photo, scenes } from "@evaui/registry/demos/photos";
import { AppLogo, AppName } from "@evaui/registry/ui/app-logo";
import { Button } from "@evaui/registry/ui/button";
import { CommandSnippet } from "@evaui/registry/ui/command-snippet";
import { Navbar, type NavbarGroup } from "@evaui/registry/ui/navbar";
import { ShimmerButton } from "@evaui/registry/ui/shimmer-button";

/*
 * Navbar demos. The component overlays its expanded cards rather than pushing
 * content, so each demo frames it over a page of its own — the same way a
 * site would — and stays fully interactive (click the hamburger).
 *
 * The page already wraps these in <PreviewStage>, so no extra stage here.
 */

export function NavbarDemo() {
  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border/50 bg-background">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-3/4 bg-[radial-gradient(60%_80%_at_50%_100%,color-mix(in_oklab,var(--primary)_28%,transparent),transparent)]"
      />
      <div className="relative flex justify-center px-3 pt-3">
        <Navbar cta={<Button size="sm">Get started</Button>} />
      </div>
      <div className="relative flex flex-col items-center px-6 pt-20 pb-24 text-center">
        <p className="max-w-xl text-balance font-semibold text-4xl tracking-tight sm:text-5xl">
          Somewhere quiet to do loud work
        </p>
        <p className="mt-4 max-w-sm text-pretty text-muted-foreground">
          Desks, daylight and a door that closes. Open the menu to look around.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button>Book a desk</Button>
          <Button variant="outline">See the rooms</Button>
        </div>
      </div>
    </div>
  );
}

export function NavbarPhotoDemo() {
  return (
    <div className="relative isolate w-full overflow-hidden rounded-xl bg-neutral-900">
      <img
        src={photo(scenes.cloudPeaks, 960, 540)}
        alt=""
        width={960}
        height={540}
        className="-z-10 absolute inset-0 size-full object-cover"
      />
      <span
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-black/20"
      />
      <div className="relative flex justify-center px-3 pt-3">
        <Navbar cta={<Button size="sm">Get started</Button>} />
      </div>
      <div className="relative px-6 pt-52 pb-9 text-white sm:px-10">
        <p className="max-w-lg text-balance font-semibold text-4xl tracking-tight sm:text-5xl">
          Four days above the tree line
        </p>
        <p className="mt-3 max-w-md text-pretty text-white/85">
          Nine huts, one ridge, and a guide who knows the weather.
        </p>
      </div>
    </div>
  );
}

const darkGroups: NavbarGroup[] = [
  {
    id: "resources",
    label: "Resources",
    bgColor: "#171717",
    textColor: "#fafafa",
    links: [
      { id: "docs", label: "Documentation", href: "/docs" },
      { id: "guides", label: "Guides", href: "/guides" },
      { id: "api", label: "API reference", href: "/api" },
    ],
  },
  {
    id: "community",
    label: "Community",
    bgColor: "#4338ca",
    textColor: "#ffffff",
    links: [
      { id: "github", label: "GitHub", href: "https://github.com" },
      { id: "discord", label: "Discord", href: "#discord" },
    ],
  },
];

const chapters = ["Introduction", "Installation", "Theming", "Motion", "Accessibility"];

export function NavbarCustomGroupsDemo() {
  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border/50 bg-background">
      <div className="relative flex justify-center px-3 pt-3">
        <Navbar
          baseColor="#0a0a0a"
          menuColor="#fafafa"
          groups={darkGroups}
          logo={
            <>
              <AppLogo className="size-7" />
              <AppName className="font-semibold tracking-tight" />
            </>
          }
          cta={<ShimmerButton size="sm">Sign up</ShimmerButton>}
        />
      </div>
      <div className="mx-auto grid max-w-3xl gap-10 px-6 pt-12 pb-14 sm:grid-cols-[9rem_minmax(0,1fr)] sm:px-10">
        {/* Stand-in chapters: they have no links, so they stay out of the accessibility tree. */}
        <div
          aria-hidden="true"
          className="flex flex-col gap-3 text-muted-foreground text-sm max-sm:hidden"
        >
          {chapters.map((chapter) => (
            <span
              key={chapter}
              className={chapter === "Installation" ? "font-medium text-foreground" : undefined}
            >
              {chapter}
            </span>
          ))}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-3xl tracking-tight">Installation</p>
          <p className="mt-3 text-pretty text-muted-foreground leading-relaxed">
            One command copies the source into your project. There is no package to keep up with
            afterwards, so change whatever you like.
          </p>
          <CommandSnippet
            command="npx shadcn@latest add @evaui/navbar"
            className="mt-6 max-w-full"
          />
          <p className="mt-6 text-pretty text-muted-foreground leading-relaxed">
            The bar takes its logo and its name from your page, so it is yours before you edit a
            line.
          </p>
        </div>
      </div>
    </div>
  );
}
