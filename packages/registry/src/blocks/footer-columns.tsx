"use client";

import { GithubIcon, Linkedin01Icon, NewTwitterIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AppName, useAppName } from "@/components/ui/app-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const columns = [
  { title: "Product", links: ["How it works", "Sources", "Sample brief", "Pricing", "Changelog"] },
  { title: "Company", links: ["About", "Careers", "Journal", "Contact"] },
  { title: "Resources", links: ["Documentation", "API reference", "Security", "Status"] },
];

const social = [
  { name: "GitHub", icon: GithubIcon },
  { name: "X", icon: NewTwitterIcon },
  { name: "LinkedIn", icon: Linkedin01Icon },
];

const linkClass =
  "rounded-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Link columns and a newsletter field above an oversized wordmark. */
export default function FooterColumns() {
  const name = useAppName();
  const [joined, setJoined] = React.useState(false);

  return (
    <footer className="overflow-hidden border-t bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-6 pt-16">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <form
            className="max-w-sm"
            onSubmit={(event) => {
              event.preventDefault();
              setJoined(true);
            }}
          >
            <label htmlFor="footer-email" className="font-medium">
              One good chart a week
            </label>
            <p id="footer-email-hint" className="mt-1 text-muted-foreground text-sm">
              A short letter about reading data well. Unsubscribe any time.
            </p>
            <div className="mt-4 flex gap-2">
              <Input
                id="footer-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                aria-describedby="footer-email-hint"
              />
              <Button type="submit" variant="secondary">
                Join
              </Button>
            </div>
            <p aria-live="polite" className="mt-2 flex h-5 items-center gap-1.5 text-sm">
              {joined ? (
                <>
                  <HugeiconsIcon
                    icon={Tick02Icon}
                    strokeWidth={2}
                    className="size-4 text-primary"
                  />
                  You are on the list.
                </>
              ) : null}
            </p>
          </form>

          <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h2 className="font-medium">{column.title}</h2>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#footer" className={linkClass}>
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t pt-6 text-sm">
          <p className="text-muted-foreground">
            © 2026 <AppName fallback="Your app" />
          </p>
          <ul className="flex items-center gap-5">
            {social.map((item) => (
              <li key={item.name}>
                <a href="#footer" aria-label={item.name} className={linkClass}>
                  <HugeiconsIcon icon={item.icon} strokeWidth={1.8} className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="-mb-[0.22em] mt-10 select-none bg-linear-to-b from-foreground/15 to-foreground/0 bg-clip-text text-center font-semibold text-transparent leading-none tracking-[-0.035em]"
        // Wide enough to fill the page, however long the name is.
        style={{ fontSize: `${Math.min(30, 165 / name.length)}vw` }}
      >
        {name || "\u00a0"}
      </p>
    </footer>
  );
}
