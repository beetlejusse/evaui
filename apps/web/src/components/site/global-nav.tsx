"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import posthog from "posthog-js";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { AppearanceMenu } from "@/components/appearance-menu";
import { ArrowUpRight, Check, Copy, Github, X } from "@/components/icons";
import { useCopy } from "@/components/registry/use-copy";
import { usePackageManager } from "@/components/registry/use-package-manager";
import { CoffeeCup } from "@/components/site/coffee";
import { LogoMark } from "@/components/site/logo";
import { MobileNav } from "@/components/site/mobile-nav";
import { SearchTrigger } from "@/components/site/site-search";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { docsHref, docsIsExternal, mainNav, siteConfig } from "@/config/site";
import { installCommand, runnerFor } from "@/lib/install";
import { cn } from "@/lib/utils";

/** A cell of the bar: full height, separated from its neighbor by a hairline. */
const cell = "flex h-full items-center border-border/70";

const focusRing =
  "outline-hidden focus-visible:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

/**
 * The install command for whatever the visitor is looking at: the current
 * component on a component page, the button everywhere else. Click to copy.
 */
function InstallCell() {
  const pathname = usePathname();
  const [pm] = usePackageManager();

  const slug = pathname.startsWith("/components/") ? pathname.split("/")[2] : undefined;
  const name = slug || "button";
  const command = installCommand(name, pm);
  const { state, copy } = useCopy(command, 1600);

  return (
    <button
      type="button"
      onClick={async () => {
        if ((await copy()) !== "copied") return;
        posthog.capture("install_command_copied", {
          item_name: name,
          package_manager: pm,
          source: "nav_bar",
        });
      }}
      aria-label={`Copy install command: ${command}`}
      className={cn(
        cell,
        focusRing,
        // A fixed width: the command changes with every component, and a cell
        // that followed its length would shove the search cell on each page.
        // Shown from 1800px: below that the fixed cells crowd the search cell
        // to nothing and push "Get started" past the edge.
        "group hidden w-[26rem] shrink-0 gap-3 border-l px-5 text-left normal-case tracking-normal transition-colors duration-200 hover:bg-accent/40 min-[1800px]:flex"
      )}
    >
      <span aria-hidden className="select-none text-brand-text">
        $
      </span>
      {/* Shows exactly what the button copies; the full command is also its name and title. */}
      <span
        title={command}
        className="min-w-0 truncate text-muted-foreground transition-colors duration-200 group-hover:text-foreground"
      >
        {runnerFor(pm)} add <span className="text-foreground">@evaui/{name}</span>
      </span>
      <span
        aria-hidden
        className="grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors duration-200 group-hover:text-foreground"
      >
        {state === "copied" ? (
          <Check className="size-3.5 text-brand-text" />
        ) : state === "failed" ? (
          <X className="size-3.5 text-destructive" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </span>
    </button>
  );
}

/** A cell's horizontal extent inside the nav, for the sliding indicators. */
interface Span {
  left: number;
  width: number;
}

function measure(el: HTMLElement | null | undefined): Span | null {
  return el ? { left: el.offsetLeft, width: el.offsetWidth } : null;
}

/**
 * Global top bar for every page except the landing page (which renders its own
 * hero-integrated header).
 *
 * A technical, ruled bar rather than a row of links: the bar is a strip of
 * cells divided by hairlines, set in the mono face. Links are numbered, the
 * component link carries the live component count, a fill glides between
 * cells on hover and focus, and a brand rule on the bar's bottom edge slides
 * to the active route. The one filled cell is the call to action.
 */
export function GlobalNav({
  componentCount,
  showSearch = true,
}: {
  componentCount?: number;
  /** Render the search cell. The landing page turns it off. */
  showSearch?: boolean;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  // The rule and the hover fill are positioned from the links' own offsets
  // inside the nav and moved with CSS transitions. Offsets inside a fixed bar
  // never change with page scroll, so a navigation's jump to the top can no
  // longer drag the rule in from wherever the page was (which a shared-layout
  // animation measured against the document did).
  const links = useRef(new Map<string, HTMLElement>());
  const [rule, setRule] = useState<Span | null>(null);
  const [fill, setFill] = useState<Span | null>(null);
  // No slide on the first placement: the rule appears where it belongs.
  const [ruleReady, setRuleReady] = useState(false);
  const fillShown = useRef(false);

  const activeHref =
    mainNav.find(
      (item) => !item.external && (pathname === item.href || pathname.startsWith(`${item.href}/`))
    )?.href ?? null;

  useLayoutEffect(() => {
    const place = () => setRule(activeHref ? measure(links.current.get(activeHref)) : null);
    place();
    // Fonts and breakpoints change the cells' widths after the first paint.
    const observer = new ResizeObserver(place);
    for (const el of links.current.values()) observer.observe(el);
    return () => observer.disconnect();
  }, [activeHref]);

  useEffect(() => {
    if (!rule || ruleReady) return;
    const id = requestAnimationFrame(() => setRuleReady(true));
    return () => cancelAnimationFrame(id);
  }, [rule, ruleReady]);

  useLayoutEffect(() => {
    setFill(hovered ? measure(links.current.get(hovered)) : null);
  }, [hovered]);
  // The fill slides between cells, but appears in place when it first shows.
  const fillSlides = fillShown.current && fill !== null;
  fillShown.current = fill !== null;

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
    <MotionConfig reducedMotion="user">
      {/* No entrance: the bar is on every page, so it is simply there (and
          visible in the server HTML, before any script runs). */}
      <motion.header
        className={cn(
          "fixed inset-x-0 top-0 z-50 flex h-14 items-stretch border-border/70 border-b font-mono text-xs uppercase tracking-[0.14em] transition-[background-color,backdrop-filter] duration-300",
          // Nearly opaque in both states: a thin tint let the page blur
          // through as a smudge during the scroll-to-top of a navigation.
          scrolled ? "bg-background/90 backdrop-blur-md" : "bg-background/80 backdrop-blur-md"
        )}
      >
        {/* wordmark */}
        <Link
          href="/"
          aria-label="EvaUI home"
          className={cn(
            cell,
            focusRing,
            "gap-[0.2em] border-r px-4 font-bold font-display text-xl normal-case tracking-tight transition-colors duration-200 hover:bg-accent/40 sm:px-5"
          )}
        >
          <LogoMark />
          <span>
            Eva<span className="text-brand-text">UI</span>
          </span>
        </Link>

        {/* numbered links */}
        <nav
          aria-label="Main"
          className="relative hidden h-full items-stretch lg:flex"
          onMouseLeave={() => setHovered(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
          }}
        >
          {mainNav.map((item, index) => {
            const active =
              !item.external && (pathname === item.href || pathname.startsWith(`${item.href}/`));
            const count = item.href === "/components" ? componentCount : undefined;
            const content = (
              <>
                <span
                  key="index"
                  aria-hidden
                  className={cn(
                    "relative z-10 tabular-nums transition-colors duration-200",
                    active ? "text-brand-text" : "text-muted-foreground/50"
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span key="label" className="relative z-10">
                  {item.title}
                </span>
                {count ? (
                  <span
                    key="count"
                    className="relative z-10 -ms-1 self-start pt-3.5 text-[0.6875rem] text-muted-foreground tabular-nums tracking-normal"
                  >
                    <span className="sr-only">(</span>
                    {count}
                    <span className="sr-only"> components)</span>
                  </span>
                ) : null}
              </>
            );
            const props = {
              ref: (el: HTMLElement | null) => {
                if (el) links.current.set(item.href, el);
                else links.current.delete(item.href);
              },
              className: cn(
                cell,
                "relative gap-2.5 border-r px-4 font-medium outline-hidden xl:px-5 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              ),
              onPointerEnter: () => setHovered(item.href),
              onFocus: () => setHovered(item.href),
            };
            return item.external ? (
              <a key={item.href} href={item.href} {...props}>
                {content}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                {...props}
              >
                {content}
              </Link>
            );
          })}

          {/* hover fill: glides between cells, under the labels */}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 z-0 bg-accent/60 transition-opacity duration-200 motion-reduce:transition-none",
              fillSlides && "transition-[opacity,transform,width] duration-300 ease-out",
              fill ? "opacity-100" : "opacity-0"
            )}
            style={
              fill ? { width: fill.width, transform: `translateX(${fill.left}px)` } : undefined
            }
          />
          {/* active rule on the bar's bottom edge */}
          {rule ? (
            <span
              aria-hidden
              data-nav-rule
              className={cn(
                "pointer-events-none absolute -bottom-px left-0 z-10 h-0.5 bg-brand",
                ruleReady &&
                  "transition-[transform,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              )}
              style={{ width: rule.width, transform: `translateX(${rule.left}px)` }}
            />
          ) : null}
        </nav>

        {/* search fills the open middle of the bar */}
        {showSearch ? (
          <>
            <SearchTrigger className="hidden flex-1 lg:flex" />
            <div className="min-w-0 flex-1 lg:hidden" />
            <div className={cn(cell, "border-l px-1.5 min-[360px]:px-2.5 lg:hidden")}>
              <SearchTrigger variant="icon" />
            </div>
          </>
        ) : (
          <div className="min-w-0 flex-1" />
        )}

        <InstallCell />

        {/* actions */}
        <a
          href={siteConfig.links.github}
          target="_blank"
          rel="noreferrer"
          className={cn(
            cell,
            focusRing,
            "group hidden gap-2 border-l px-5 font-medium text-muted-foreground transition-colors duration-200 hover:bg-accent/40 hover:text-foreground md:flex"
          )}
        >
          <Github className="size-4" />
          {/* Named from 1440px: narrower, the label would leave no room for search. */}
          <span className="sr-only min-[1440px]:not-sr-only">GitHub</span>
          <ArrowUpRight size={13} className="hidden min-[1440px]:block" />
        </a>
        {/* Icon only, so it never competes with the links; the hint names it.
            Shown at every width; under 360px the icon cells tighten to fit. */}
        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={siteConfig.links.coffee}
              target="_blank"
              rel="noreferrer"
              aria-label="Buy me a coffee"
              className={cn(
                cell,
                focusRing,
                "steam-host border-l px-3 text-muted-foreground min-[360px]:px-5 transition-colors duration-200 hover:bg-accent/40 hover:text-foreground"
              )}
            >
              <CoffeeCup className="size-4" />
            </a>
          </TooltipTrigger>
          <TooltipContent>Buy me a coffee</TooltipContent>
        </Tooltip>
        <div className={cn(cell, "border-l px-1.5 min-[360px]:px-2.5")}>
          <AppearanceMenu className="size-9 rounded-md border-transparent bg-transparent backdrop-blur-none hover:bg-accent" />
        </div>
        <div className={cn(cell, "border-l px-1.5 min-[360px]:px-2.5 lg:hidden")}>
          <MobileNav className="rounded-md" />
        </div>
        <a
          href={docsHref("/installation")}
          {...(docsIsExternal ? { target: "_blank", rel: "noreferrer" } : {})}
          className="group hidden h-full items-center gap-2 bg-foreground px-6 font-semibold text-background outline-hidden transition-colors duration-200 hover:bg-brand hover:text-brand-foreground focus-visible:bg-brand focus-visible:text-brand-foreground focus-visible:ring-2 focus-visible:ring-brand-foreground focus-visible:ring-inset xl:flex"
        >
          Get started
          <ArrowUpRight size={14} className="transition-transform duration-200 ease-out" />
        </a>
      </motion.header>
    </MotionConfig>
  );
}
