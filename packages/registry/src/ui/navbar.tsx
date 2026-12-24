"use client";

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { gsap } from "gsap";
import * as React from "react";

import { cn } from "@/lib/utils";

export type NavbarLink = {
  /** unique id — also the React key */
  id: string;
  label: string;
  /** any icon from @hugeicons/core-free-icons; defaults to an up-right arrow */
  icon?: IconSvgElement;
  ariaLabel?: string;
  /** renders the row as a link target */
  href?: string;
  /** marks the link as the page being viewed (`aria-current="page"`) */
  current?: boolean;
  /** called on click — use for in-page scrolling, client routing, analytics */
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
};

export type NavbarGroup = {
  /** unique id — also the React key */
  id: string;
  label: string;
  /** card background (any CSS color, e.g. `var(--primary)`) */
  bgColor: string;
  /** card foreground (any CSS color, e.g. `var(--primary-foreground)`) */
  textColor: string;
  links: NavbarLink[];
};

export interface NavbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Brand mark — centered on desktop, leading edge on mobile. */
  logo?: React.ReactNode;
  logoHref?: string;
  /** Expandable menu content — one colored card per group. */
  groups?: NavbarGroup[];
  /** Trailing call-to-action slot, e.g. a `<Button>` or `<ShimmerButton>`. */
  cta?: React.ReactNode;
  /** Collapsed bar background (any CSS color). */
  baseColor?: string;
  /** Hamburger + logo color (any CSS color). */
  menuColor?: string;
  /** Height of the collapsed bar, in pixels. */
  barHeight?: number;
  /** Expanded height on desktop, in pixels. Mobile measures its content. */
  expandedHeight?: number;
  /** gsap ease for the expand/collapse timeline. */
  ease?: string;
  /** Accessible name of the `<nav>` landmark. */
  label?: string;
  /** Notified whenever the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

/* ────────────────────────────── default content ─────────────────────────── */

export const defaultNavbarGroups: NavbarGroup[] = [
  {
    id: "explore",
    label: "Explore",
    bgColor: "var(--foreground)",
    textColor: "var(--background)",
    links: [
      { id: "features", label: "Features", href: "#features" },
      { id: "how-it-works", label: "How it works", href: "#how-it-works" },
      { id: "pricing", label: "Pricing", href: "#pricing" },
    ],
  },
  {
    id: "product",
    label: "Product",
    bgColor: "var(--primary)",
    textColor: "var(--primary-foreground)",
    links: [
      { id: "docs", label: "Docs", href: "/docs" },
      { id: "changelog", label: "Changelog", href: "/changelog" },
      { id: "integrations", label: "Integrations", href: "/integrations" },
    ],
  },
  {
    id: "company",
    label: "Company",
    bgColor: "var(--accent)",
    textColor: "var(--accent-foreground)",
    links: [
      { id: "about", label: "About", href: "/about" },
      { id: "careers", label: "Careers", href: "/careers" },
      { id: "contact", label: "Contact", href: "/contact" },
    ],
  },
];

/* ──────────────────────────────── internals ─────────────────────────────── */

/** Tailwind's `md` breakpoint: at and above it the cards sit in a row. */
const DESKTOP_QUERY = "(min-width: 48rem)";
/** Space kept below the cards, and below the menu at the viewport bottom. */
const CONTENT_GUTTER = 16;

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ──────────────────────────────── component ─────────────────────────────── */

/**
 * A floating "card nav" for landing pages — a pill bar that expands into a row
 * (desktop) or stack (mobile) of colored cards, each grouping a set of links.
 *
 * The wrapper reserves exactly `barHeight` in the layout and the bar itself is
 * absolutely positioned inside it, so expanding overlays the page rather than
 * pushing content down. Position it yourself (`sticky`, or a `fixed` wrapper)
 * — the component stays layout-agnostic. On small screens the menu never
 * grows past the bottom of the viewport; the cards scroll instead.
 *
 * Animated with gsap and interruptible; it changes instantly when the user
 * prefers reduced motion. Closes on Escape (returning focus to the menu
 * button), on an outside click, when focus leaves it, and when a link is
 * followed.
 */
const Navbar = React.forwardRef<HTMLDivElement, NavbarProps>(function Navbar(
  {
    logo,
    logoHref = "/",
    groups = defaultNavbarGroups,
    cta,
    baseColor = "var(--card)",
    menuColor = "var(--card-foreground)",
    barHeight = 60,
    expandedHeight = 244,
    ease = "power3.out",
    label = "Main",
    onOpenChange,
    className,
    style,
    ...props
  },
  ref
) {
  // `expanded` is where the menu is heading; `isOpen` stays true until a
  // close animation finishes, so the cards remain visible while they leave.
  const [expanded, setExpanded] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  // Unique per instance — several navbars can coexist on one page (e.g. docs).
  const contentId = `${React.useId()}-navbar-content`;
  const navRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const toggleRef = React.useRef<HTMLButtonElement | null>(null);
  const cardsRef = React.useRef<(HTMLDivElement | null)[]>([]);
  const tlRef = React.useRef<gsap.core.Timeline | null>(null);
  // The same two states, readable from gsap callbacks and listeners.
  const isOpenRef = React.useRef(false);
  const shownRef = React.useRef(false);
  const onOpenChangeRef = React.useRef(onOpenChange);

  // Keep the latest callback reachable from the gsap event callbacks without
  // making it a timeline dependency.
  React.useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  /**
   * Desktop uses a fixed expanded height; mobile stacks its cards, so measure
   * the real content by briefly putting it in flow. Offsets ignore the cards'
   * entrance transform, which would otherwise inflate the height. The result
   * is capped at the room left below the bar, so every link stays reachable.
   */
  const calculateHeight = React.useCallback(() => {
    const navEl = navRef.current;
    const contentEl = contentRef.current;
    if (!navEl || !contentEl) return expandedHeight;
    if (window.matchMedia(DESKTOP_QUERY).matches) return expandedHeight;

    const prev = { position: contentEl.style.position, height: contentEl.style.height };
    contentEl.style.position = "static";
    contentEl.style.height = "auto";
    const last = contentEl.lastElementChild as HTMLElement | null;
    const contentHeight = last
      ? last.offsetTop +
        last.offsetHeight +
        Number.parseFloat(getComputedStyle(contentEl).paddingBottom)
      : 0;
    Object.assign(contentEl.style, prev);

    const total = barHeight + contentHeight + CONTENT_GUTTER;
    const top = Math.max(navEl.getBoundingClientRect().top, 0);
    const room = window.innerHeight - top - CONTENT_GUTTER;
    return Math.min(total, Math.max(room, barHeight * 2));
  }, [barHeight, expandedHeight]);

  // Rebuild the timeline when the cards themselves change.
  const groupsKey = groups.map((group) => `${group.id}:${group.links.length}`).join("|");

  // biome-ignore lint/correctness/useExhaustiveDependencies: groupsKey changes when the cards are replaced.
  const buildTimeline = React.useCallback(() => {
    const navEl = navRef.current;
    const contentEl = contentRef.current;
    if (!navEl || !contentEl) return null;

    const cards = cardsRef.current.filter((el): el is HTMLDivElement => el !== null);
    const duration = prefersReducedMotion() ? 0 : 0.4;

    gsap.set(navEl, { height: barHeight, overflow: "hidden" });
    gsap.set(contentEl, { overflowY: "hidden" });
    gsap.set(cards, { y: 46, opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    tl.to(navEl, { height: calculateHeight, duration, ease });
    tl.to(
      cards,
      { y: 0, opacity: 1, duration, ease, stagger: duration ? 0.08 : 0 },
      duration ? "-=0.1" : 0
    );
    // Scroll only once fully open, so no scrollbar flashes mid-animation;
    // reversing restores `hidden`.
    tl.set(contentEl, { overflowY: "auto" });
    return tl;
  }, [barHeight, calculateHeight, ease, groupsKey]);

  /** Called once the menu has fully collapsed. */
  const finishClose = React.useCallback(() => {
    shownRef.current = false;
    setIsOpen(false);
    onOpenChangeRef.current?.(false);
  }, []);

  /**
   * (Re)build on mount, when the inputs change, and on resize, so the
   * measured mobile height and the desktop height stay correct across
   * breakpoints. An open menu stays open; one mid-close finishes closing.
   */
  React.useEffect(() => {
    const rebuild = () => {
      tlRef.current?.kill();
      const next = buildTimeline();
      if (next && isOpenRef.current) next.progress(1);
      else if (shownRef.current) finishClose();
      tlRef.current = next;
    };
    rebuild();
    window.addEventListener("resize", rebuild);
    return () => {
      window.removeEventListener("resize", rebuild);
      tlRef.current?.kill();
      tlRef.current = null;
    };
  }, [buildTimeline, finishClose]);

  const open = React.useCallback(() => {
    const tl = tlRef.current;
    if (!tl || isOpenRef.current) return;
    isOpenRef.current = true;
    setExpanded(true);
    tl.eventCallback("onReverseComplete", null);
    if (!shownRef.current) {
      shownRef.current = true;
      setIsOpen(true);
      onOpenChangeRef.current?.(true);
    }
    // From fully closed, measure afresh; mid-close, turn around from where it is.
    if (tl.progress() === 0) tl.invalidate();
    tl.play();
  }, []);

  const close = React.useCallback(() => {
    const tl = tlRef.current;
    if (!tl || !isOpenRef.current) return;
    isOpenRef.current = false;
    setExpanded(false);
    if (tl.progress() === 0) {
      tl.pause(0);
      finishClose();
      return;
    }
    tl.eventCallback("onReverseComplete", finishClose);
    tl.reverse();
  }, [finishClose]);

  /** Escape and outside clicks dismiss the menu, as with any nav popover. */
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !isOpenRef.current) return;
      // Focus inside the cards would be lost as they hide; hand it back.
      if (contentRef.current?.contains(document.activeElement)) toggleRef.current?.focus();
      close();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, close]);

  /** Tabbing out of the menu closes it, so it never covers the focused element. */
  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !event.currentTarget.contains(next)) close();
  };

  const setCardRef = (index: number) => (el: HTMLDivElement | null) => {
    cardsRef.current[index] = el;
  };

  const brand = logo ?? (
    <>
      <span className="flex gap-2" aria-hidden="true">
        <span className="size-2 rounded-full bg-current" />
        <span className="size-2 rounded-full bg-primary" />
      </span>
      <span className="font-bold text-sm tracking-[0.2em]">BRAND</span>
    </>
  );

  return (
    <div
      ref={ref}
      data-slot="navbar"
      data-state={expanded ? "open" : "closed"}
      className={cn("relative z-50 w-full max-w-208", className)}
      style={{ ...style, height: barHeight }}
      {...props}
    >
      <nav
        ref={navRef}
        aria-label={label}
        onBlur={handleBlur}
        className="absolute inset-x-0 top-0 block overflow-hidden rounded-2xl border border-border shadow-black/5 shadow-lg backdrop-blur-xl"
        style={
          {
            height: barHeight,
            backgroundColor: baseColor,
            "--navbar-base": baseColor,
          } as React.CSSProperties
        }
      >
        {/* collapsed bar — always visible, sits above the cards */}
        <div
          className="absolute inset-x-0 top-0 z-2 flex items-center justify-between px-3"
          style={{ height: barHeight }}
        >
          <button
            ref={toggleRef}
            type="button"
            onClick={() => (isOpenRef.current ? close() : open())}
            aria-label="Menu"
            aria-expanded={expanded}
            aria-controls={contentId}
            className="group order-2 flex size-10 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg transition-colors hover:bg-current/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-(color:--navbar-base) focus-visible:ring-offset-2 md:order-0"
            style={{ color: menuColor }}
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-0.5 w-6.5 bg-current transition-transform duration-300 ease-out motion-reduce:transition-none",
                expanded && "translate-y-1 rotate-45"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "h-0.5 w-6.5 bg-current transition-transform duration-300 ease-out motion-reduce:transition-none",
                expanded && "-translate-y-1 -rotate-45"
              )}
            />
          </button>

          <a
            href={logoHref}
            className="order-1 flex items-center gap-3 rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-(color:--navbar-base) focus-visible:ring-offset-2 md:absolute md:top-1/2 md:left-1/2 md:order-0 md:-translate-x-1/2 md:-translate-y-1/2"
            style={{ color: menuColor }}
          >
            {brand}
          </a>

          <div className="order-3 flex items-center gap-4 md:order-0">{cta}</div>
        </div>

        {/* expandable cards — `invisible` also takes them out of the tab order */}
        <div
          ref={contentRef}
          id={contentId}
          className={cn(
            "absolute inset-x-0 bottom-0 z-1 flex flex-col items-stretch gap-2 overscroll-contain p-2 md:flex-row md:items-end",
            isOpen ? "visible" : "invisible pointer-events-none"
          )}
          style={{ top: barHeight }}
        >
          {groups.map((group, index) => {
            const headingId = `${contentId}-${group.id}`;
            return (
              <div
                key={group.id}
                ref={setCardRef(index)}
                className="flex min-h-17 min-w-0 flex-none flex-col gap-2 rounded-xl p-4 md:h-full md:min-h-0 md:flex-[1_1_0%]"
                style={
                  {
                    backgroundColor: group.bgColor,
                    color: group.textColor,
                    "--navbar-card": group.bgColor,
                  } as React.CSSProperties
                }
              >
                <p
                  id={headingId}
                  className="font-medium text-[18px] tracking-[-0.5px] md:text-[20px]"
                >
                  {group.label}
                </p>
                <ul aria-labelledby={headingId} className="mt-auto flex flex-col gap-0.5">
                  {group.links.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.href ?? "#"}
                        aria-label={link.ariaLabel}
                        aria-current={link.current ? "page" : undefined}
                        onClick={(event) => {
                          link.onClick?.(event);
                          // Following a link (in-page, client-routed or not)
                          // is done with the menu.
                          close();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-sm text-[15px] underline-offset-4 hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-(color:--navbar-card) focus-visible:ring-offset-2 aria-[current=page]:font-semibold aria-[current=page]:underline"
                      >
                        <HugeiconsIcon
                          icon={link.icon ?? ArrowUpRight01Icon}
                          size={16}
                          strokeWidth={2}
                          className="shrink-0"
                          aria-hidden="true"
                        />
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </nav>
    </div>
  );
});
Navbar.displayName = "Navbar";

export { Navbar };
