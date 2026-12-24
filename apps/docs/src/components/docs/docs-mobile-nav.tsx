"use client";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@evaui/registry/ui/sheet";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";

import { Menu, X } from "@/components/icons";
import type { DocsNavSection } from "@/config/docs";
import { siteConfig, siteUrl } from "@/config/site";
import { cn } from "@/lib/utils";

const linkClass =
  "block rounded-lg px-2 py-2 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

/**
 * The docs navigation below the `lg` breakpoint, where the sidebar is hidden:
 * a left sheet with every docs page plus the links the header drops on phones.
 */
export function DocsMobileNav({ sections }: { sections: DocsNavSection[] }) {
  const pathname = usePathname();
  const id = useId();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="inline-flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:hidden"
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        showCloseButton={false}
        aria-describedby={undefined}
        className="gap-0 overscroll-contain"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <SheetTitle className="font-display text-base">Documentation</SheetTitle>
          <SheetClose asChild>
            <button
              type="button"
              aria-label="Close menu"
              className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <X className="size-5" />
            </button>
          </SheetClose>
        </div>

        <nav aria-label="Docs" className="flex flex-col gap-6 px-4 py-6">
          {sections.map((section, index) => {
            const headingId = `${id}-section-${index}`;
            return (
              <div key={section.title}>
                <p id={headingId} className="mb-2 px-2 font-semibold text-foreground text-sm">
                  {section.title}
                </p>
                <ul aria-labelledby={headingId} className="space-y-0.5">
                  {section.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <li key={item.href}>
                        {/* Closing on click also covers a tap on the page already open. */}
                        <SheetClose asChild>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              linkClass,
                              active
                                ? "bg-accent font-medium text-accent-foreground"
                                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                            )}
                          >
                            {item.title}
                          </Link>
                        </SheetClose>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}

          <div>
            <p id={`${id}-site`} className="mb-2 px-2 font-semibold text-foreground text-sm">
              EvaUI
            </p>
            <ul aria-labelledby={`${id}-site`} className="space-y-0.5">
              <li>
                <a
                  href={siteUrl("/components")}
                  className={cn(
                    linkClass,
                    "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  Components
                </a>
              </li>
              <li>
                <a
                  href={siteUrl("/themes")}
                  className={cn(
                    linkClass,
                    "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  Themes
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    linkClass,
                    "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href={siteUrl("/")}
                  className={cn(
                    linkClass,
                    "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  Back to site
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
