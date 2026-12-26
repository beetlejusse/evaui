"use client";

import { Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const links = [
  { title: "Features", href: "#features" },
  { title: "Integrations", href: "#integrations" },
  { title: "Pricing", href: "#pricing" },
  { title: "Questions", href: "#questions" },
];

const linkClass =
  "rounded-sm text-muted-foreground text-sm outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** A thin bar that stays at the top, with the links in a sheet on small screens. */
export function LandingHeader() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
        <a
          href="#top"
          className="flex items-center gap-2 rounded-sm font-semibold text-lg tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <AppLogo className="size-7" />
          <AppName fallback="Your app" />
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-7">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={linkClass}>
                  {link.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <a href="#login">Sign in</a>
          </Button>
          <Button asChild size="sm">
            <a href="#signup">Start free</a>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden">
                <HugeiconsIcon icon={Menu01Icon} strokeWidth={2} />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-6">
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription className="sr-only">Sections of this page</SheetDescription>
              <ul className="mt-2 space-y-1">
                {links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-md py-2 text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {link.title}
                    </a>
                  </li>
                ))}
              </ul>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
