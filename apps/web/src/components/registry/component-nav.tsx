"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type RefObject, useEffect, useRef } from "react";

import { preloadDemos } from "@/components/registry/registry-demo";
import { cn } from "@/lib/utils";

export interface ComponentNavGroup {
  category: string;
  items: { name: string; title: string; isNew?: boolean }[];
}

/** Start fetching a component's demos as soon as the visitor reaches for its link. */
function preloadProps(name: string) {
  const preload = () => void preloadDemos(name);
  return { onPointerEnter: preload, onFocus: preload, onTouchStart: preload };
}

/**
 * Once the current page has settled, fetch the demos of the components either
 * side of it, so stepping through the catalog in order never waits.
 */
function usePreloadNeighbors(groups: ComponentNavGroup[], pathname: string) {
  useEffect(() => {
    const items = groups.flatMap((g) => g.items);
    const index = items.findIndex((item) => pathname === `/components/${item.name}`);
    if (index === -1) return;
    const neighbors = [items[index + 1], items[index - 1]].filter(
      (item): item is (typeof items)[number] => item !== undefined
    );
    const run = () => {
      for (const item of neighbors) void preloadDemos(item.name);
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 1200);
    return () => clearTimeout(id);
  }, [groups, pathname]);
}

/**
 * Brings the current component's link into view inside its own scroller (the
 * pill row or the sidebar) without scrolling the page: landing directly on a
 * component far down the list would otherwise leave it out of sight.
 */
function useRevealCurrent(
  container: RefObject<HTMLElement | null>,
  pathname: string,
  axis: "x" | "y"
) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run when the route changes
  useEffect(() => {
    const root = container.current;
    const active = root?.querySelector<HTMLElement>('[aria-current="page"]');
    // offsetParent is null while the list is hidden (the pill row on desktop).
    if (!root || !active || active.offsetParent === null) return;
    let scroller: HTMLElement | null = root;
    while (
      scroller &&
      (axis === "x"
        ? scroller.scrollWidth <= scroller.clientWidth
        : scroller.scrollHeight <= scroller.clientHeight)
    ) {
      scroller = scroller.parentElement;
    }
    if (!scroller || scroller === document.documentElement || scroller === document.body) return;
    const box = scroller.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (axis === "x") {
      if (item.left >= box.left && item.right <= box.right) return;
      scroller.scrollLeft += item.left - box.left - (box.width - item.width) / 2;
    } else {
      if (item.top >= box.top && item.bottom <= box.bottom) return;
      scroller.scrollTop += item.top - box.top - (box.height - item.height) / 2;
    }
  }, [container, pathname, axis]);
}

/**
 * Horizontal component switcher for small screens (the sidebar is hidden there).
 * A scrolling row of pills, active one filled and scrolled into view.
 */
export function MobileComponentNav({ groups }: { groups: ComponentNavGroup[] }) {
  const pathname = usePathname();
  const items = groups.flatMap((g) => g.items);
  const ref = useRef<HTMLElement>(null);
  useRevealCurrent(ref, pathname, "x");

  return (
    <nav
      ref={ref}
      aria-label="Components"
      className="-mx-4 flex gap-2 overflow-x-auto overscroll-x-contain px-4 pb-2 sm:-mx-6 sm:px-6 lg:hidden"
    >
      {items.map((item) => {
        const href = `/components/${item.name}`;
        const active = pathname === href;
        return (
          <Link
            key={item.name}
            href={href}
            aria-current={active ? "page" : undefined}
            {...preloadProps(item.name)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card/60 text-muted-foreground hover:text-foreground"
            )}
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Docs-style component navigation for the detail pages — grouped by category
 * with the current component highlighted (reactbits/canvasui pattern).
 */
export function ComponentNav({ groups }: { groups: ComponentNavGroup[] }) {
  const pathname = usePathname();
  usePreloadNeighbors(groups, pathname);
  const ref = useRef<HTMLElement>(null);
  useRevealCurrent(ref, pathname, "y");

  return (
    <nav ref={ref} aria-label="Components" className="space-y-7 text-sm">
      {groups.map((group) => (
        <div key={group.category}>
          <p className="mb-2 font-medium text-muted-foreground text-xs uppercase tracking-[0.18em]">
            {group.category}
          </p>
          <ul className="space-y-0.5 border-border/60 border-s">
            {group.items.map((item) => {
              const href = `/components/${item.name}`;
              const active = pathname === href;
              return (
                <li key={item.name}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    {...preloadProps(item.name)}
                    className={cn(
                      "-ms-px block border-s-2 py-1.5 ps-4 transition-colors",
                      active
                        ? "border-primary font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                    )}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
