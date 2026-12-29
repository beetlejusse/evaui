"use client";

import { ArrowUpRight, Menu, X } from "@/components/icons";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { CoffeeCup } from "@/components/site/coffee";
import { Logo } from "@/components/site/logo";
import { mainNav, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Sections that exist in the nav but have no content yet. */
const COMING_SOON = new Set(["/blocks", "/templates"]);

function SoonTag({ href }: { href: string }) {
  return COMING_SOON.has(href) ? (
    <span className="font-normal text-muted-foreground text-xs">Soon</span>
  ) : null;
}

const iconButton =
  "inline-flex size-9 items-center justify-center text-foreground transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The site menu for small screens: a sheet from the inline-start edge. It opens
 * without staggering its links (it is used often, so it should feel instant),
 * scrolls when the screen is short, and marks the current section.
 */
export function MobileNav({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the sheet on navigation.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run when the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className={cn(iconButton, "rounded-full lg:hidden", className)}
        >
          <Menu className="size-4" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="glass-strong fixed inset-y-3 start-3 z-50 flex w-80 max-w-[85vw] flex-col overflow-y-auto overscroll-contain rounded-2xl p-6 ease-out data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left data-[state=closed]:duration-200 data-[state=open]:duration-300 rtl:data-[state=closed]:slide-out-to-right rtl:data-[state=open]:slide-in-from-right">
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Description className="sr-only">Site navigation</Dialog.Description>
          <div className="flex items-center justify-between">
            <Link
              href="/"
              aria-label="EvaUI home"
              className="group rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Logo />
            </Link>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close menu"
                className={cn(
                  iconButton,
                  "rounded-full text-muted-foreground hover:text-foreground"
                )}
              >
                <X className="size-4" />
              </button>
            </Dialog.Close>
          </div>
          <nav aria-label="Site" className="mt-8 flex flex-col gap-1">
            {mainNav.map((item) => {
              const active =
                !item.external && (pathname === item.href || pathname.startsWith(`${item.href}/`));
              const className = cn(
                "flex items-center justify-between rounded-xl px-3 py-2.5 font-medium text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              );
              return item.external ? (
                <a key={item.href} href={item.href} className={className}>
                  {item.title}
                  <SoonTag href={item.href} />
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={className}
                >
                  {item.title}
                  <SoonTag href={item.href} />
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto pt-8">
            <a
              href={siteConfig.links.coffee}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-xl border border-border px-3 py-2.5 font-medium text-muted-foreground text-sm transition-colors hover:bg-accent/50 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <CoffeeCup className="size-4" />
              Buy me a coffee
              <ArrowUpRight className="ms-auto size-3.5" />
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
