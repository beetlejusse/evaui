"use client";

import {
  Analytics01Icon,
  DashboardSquare01Icon,
  Menu01Icon,
  PackageIcon,
  Settings01Icon,
  ShoppingBag01Icon,
  ShoppingCart01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const groups = [
  {
    label: "Shop",
    links: [
      { name: "Overview", href: "#overview", icon: DashboardSquare01Icon },
      { name: "Orders", href: "#orders", icon: ShoppingCart01Icon, count: 14 },
      { name: "Coffee", href: "#coffee", icon: ShoppingBag01Icon },
      { name: "Stock", href: "#stock", icon: PackageIcon },
    ],
  },
  {
    label: "People",
    links: [
      { name: "Customers", href: "#customers", icon: UserMultiple02Icon },
      { name: "Reports", href: "#reports", icon: Analytics01Icon },
    ],
  },
];

const CURRENT = "Overview";

const linkClass =
  "flex items-center gap-3 rounded-md px-2.5 py-2 text-muted-foreground text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground";

function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 font-semibold tracking-tight", className)}>
      <AppLogo className="size-6" />
      <AppName fallback="Your app" className="truncate" />
    </span>
  );
}

function Navigation() {
  return (
    <div className="flex h-full flex-col p-3">
      <Brand className="h-11 px-2" />
      <nav aria-label="Main" className="mt-4 flex-1 space-y-6 overflow-y-auto">
        {groups.map((group) => (
          <section key={group.label}>
            <h2 className="px-2.5 pb-1.5 text-muted-foreground text-xs">{group.label}</h2>
            <ul className="space-y-0.5">
              {group.links.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    aria-current={link.name === CURRENT ? "page" : undefined}
                    className={linkClass}
                  >
                    <HugeiconsIcon
                      icon={link.icon}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="size-[1.125rem]"
                    />
                    {link.name}
                    {link.count ? (
                      <span className="ms-auto text-xs tabular-nums">
                        {link.count}
                        <span className="sr-only"> open</span>
                      </span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <a href="#settings" className={linkClass}>
        <HugeiconsIcon
          icon={Settings01Icon}
          strokeWidth={1.8}
          aria-hidden="true"
          className="size-[1.125rem]"
        />
        Settings
      </a>
      <div className="mt-2 flex items-center gap-3 border-t px-2 pt-3">
        <Avatar>
          <AvatarImage
            src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=96&h=96&fit=crop&crop=faces&q=80&auto=format"
            alt=""
          />
          <AvatarFallback className="text-xs">IO</AvatarFallback>
        </Avatar>
        <p className="min-w-0 text-sm leading-tight">
          <span className="block truncate font-medium">Ines Okafor</span>
          <span className="block truncate text-muted-foreground text-xs">Owner</span>
        </p>
      </div>
    </div>
  );
}

/** Navigation beside the page on wide screens, in a sheet on narrow ones. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="min-h-svh bg-background text-foreground lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-svh border-e bg-muted/30 lg:block">
        <Navigation />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation">
                <HugeiconsIcon icon={Menu01Icon} strokeWidth={2} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SheetDescription className="sr-only">Pages of the dashboard</SheetDescription>
              <Navigation />
            </SheetContent>
          </Sheet>
          <Brand />
        </header>
        {children}
      </div>
    </div>
  );
}
