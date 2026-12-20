"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AppearanceMenu } from "@/components/appearance-menu";
import { DocsMobileNav } from "@/components/docs/docs-mobile-nav";
import { ArrowUpLeft, Github } from "@/components/icons";
import { Logo } from "@/components/site/logo";
import type { DocsNavSection } from "@/config/docs";
import { siteConfig, siteUrl } from "@/config/site";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function DocsHeader({ sections }: { sections: DocsNavSection[] }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        scrolled
          ? "border-border bg-background/70 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <a
          href={siteUrl("/")}
          aria-label="EvaUI home"
          className={cn("flex shrink-0 items-center gap-2 rounded-md", focusRing)}
        >
          <Logo className="text-lg" />
          <span className="hidden rounded border border-border px-1.5 py-0.5 font-medium text-muted-foreground text-xs uppercase leading-none tracking-wider sm:inline">
            Docs
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Site">
          <Link
            href="/"
            className={cn("rounded-sm font-medium text-foreground text-sm", focusRing)}
          >
            Documentation
          </Link>
          <a
            href={siteUrl("/components")}
            className={cn(
              "rounded-sm text-muted-foreground text-sm transition-colors hover:text-foreground",
              focusRing
            )}
          >
            Components
          </a>
          <a
            href={siteUrl("/themes")}
            className={cn(
              "rounded-sm text-muted-foreground text-sm transition-colors hover:text-foreground",
              focusRing
            )}
          >
            Themes
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <AppearanceMenu />
          <a
            href={siteConfig.links.github}
            target="_blank"
            rel="noreferrer"
            aria-label="EvaUI on GitHub"
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
              focusRing
            )}
          >
            <Github className="size-4" />
          </a>
          <a
            href={siteUrl("/")}
            className={cn(
              "ml-1.5 hidden items-center gap-1.5 rounded-md border border-border px-3.5 py-2 font-medium text-foreground text-sm transition-colors hover:bg-accent sm:inline-flex",
              focusRing
            )}
          >
            <ArrowUpLeft className="size-4" />
            Back to site
          </a>
          <DocsMobileNav sections={sections} />
        </div>
      </div>
    </header>
  );
}
