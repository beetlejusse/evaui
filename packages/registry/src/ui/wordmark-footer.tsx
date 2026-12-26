"use client";

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName, useAppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";

export type WordmarkFooterLink = {
  label: string;
  href: string;
  /** Opens in a new tab and shows an arrow on hover. */
  external?: boolean;
  /** A short tag after the label, such as "New" or "Hiring". */
  badge?: string;
};

export type WordmarkFooterColumn = {
  title: string;
  links: WordmarkFooterLink[];
};

export type WordmarkFooterSocial = {
  /** Read by screen readers; the link shows only the icon. */
  label: string;
  href: string;
  /** Any icon from @hugeicons/core-free-icons. */
  icon: IconSvgElement;
};

export type WordmarkFooterStatus = {
  label: string;
  /** Turns the pill into a link, usually to a status page. */
  href?: string;
  tone?: "operational" | "degraded" | "down";
};

export interface WordmarkFooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /**
   * The brand name set across the full width at the bottom. Defaults to the
   * name of your app. Pass an empty string for a footer without it.
   */
  wordmark?: string;
  /** Brand mark at the top of the first column. Defaults to your app's icon and name. */
  logo?: React.ReactNode;
  /** A sentence under the brand mark. */
  tagline?: React.ReactNode;
  /** A slot under the tagline, such as a button or a newsletter field. */
  action?: React.ReactNode;
  /** Link columns. */
  columns?: WordmarkFooterColumn[];
  /** Icon links under the brand. */
  socials?: WordmarkFooterSocial[];
  /** A live status pill in the bottom bar. */
  status?: WordmarkFooterStatus;
  /** Copyright line. Defaults to the year and your app's name. */
  legal?: React.ReactNode;
  /** Small links beside the copyright line, such as Privacy and Terms. */
  legalLinks?: WordmarkFooterLink[];
  /**
   * `plain` sets the content on the page. `glass` lifts it onto a frosted
   * panel that overlaps the wordmark.
   */
  variant?: "plain" | "glass";
  /** CSS color of the light that follows the pointer across the wordmark. */
  color?: string;
  /** Let the light follow the pointer. When off it rests at the bottom center. */
  interactive?: boolean;
  /** Classes for the wordmark, such as a display font or a weight. */
  wordmarkClassName?: string;
  /** Rendered in place of `<a>`, such as the `Link` of your router. */
  linkComponent?: React.ElementType;
}

export const defaultWordmarkFooterColumns: WordmarkFooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#changelog", badge: "New" },
      { label: "Integrations", href: "#integrations" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers" },
      { label: "Blog", href: "#blog" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#docs" },
      { label: "Guides", href: "#guides" },
      { label: "Community", href: "#community" },
      { label: "GitHub", href: "https://github.com", external: true },
    ],
  },
];

const statusTones = {
  operational: "bg-emerald-500",
  degraded: "bg-amber-500",
  down: "bg-red-500",
} as const;

const focusRing =
  "rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Share of the footer's width the wordmark fills. */
const FIT = 0.94;

/**
 * Sizes the wordmark so it spans its box, whatever the font or the word.
 *
 * The size is written to `--wordmark-size` on the box. Text scales linearly
 * with its font size, so one measurement is enough and resizing the text
 * never changes the box that is being observed.
 */
function useFitWordmark(wordmark: string) {
  const boxRef = React.useRef<HTMLDivElement>(null);
  const textRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text || !wordmark) return;

    const fit = () => {
      const available = box.clientWidth * FIT;
      const natural = text.offsetWidth;
      const size = Number.parseFloat(getComputedStyle(text).fontSize);
      if (!available || !natural || !size) return;
      box.style.setProperty("--wordmark-size", `${((size * available) / natural).toFixed(2)}px`);
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    // A web font that arrives late changes the width of the word.
    document.fonts?.ready.then(fit).catch(() => {});
    return () => observer.disconnect();
  }, [wordmark]);

  return { boxRef, textRef };
}

/**
 * Moves the light toward the pointer, trailing it a little, and back to its
 * resting place when the pointer leaves. Writes CSS variables on the wordmark
 * directly, so following the pointer never re-renders the footer.
 */
function useSpotlight(textRef: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  const frame = React.useRef(0);
  const current = React.useRef<{ x: number; y: number } | null>(null);
  const target = React.useRef<{ x: number; y: number } | null>(null);

  const rest = React.useCallback(() => {
    const el = textRef.current;
    return el ? { x: el.offsetWidth / 2, y: el.offsetHeight } : { x: 0, y: 0 };
  }, [textRef]);

  const run = React.useCallback(() => {
    cancelAnimationFrame(frame.current);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const step = () => {
      const el = textRef.current;
      const to = target.current;
      if (!el || !to) return;
      const from = current.current ?? rest();
      const ease = still ? 1 : 0.14;
      const next = { x: from.x + (to.x - from.x) * ease, y: from.y + (to.y - from.y) * ease };
      current.current = next;
      el.style.setProperty("--wordmark-x", `${next.x.toFixed(1)}px`);
      el.style.setProperty("--wordmark-y", `${next.y.toFixed(1)}px`);
      if (Math.abs(to.x - next.x) + Math.abs(to.y - next.y) > 0.5) {
        frame.current = requestAnimationFrame(step);
      }
    };
    frame.current = requestAnimationFrame(step);
  }, [rest, textRef]);

  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const el = textRef.current;
    if (!enabled || !el || event.pointerType === "touch") return;
    const box = el.getBoundingClientRect();
    target.current = { x: event.clientX - box.left, y: event.clientY - box.top };
    run();
  };

  const onPointerLeave = () => {
    if (!current.current) return;
    target.current = rest();
    run();
  };

  return { onPointerMove, onPointerLeave };
}

/**
 * A page footer that signs off with the brand name set across its full width.
 * It reads that name, and the logo above it, from the app it is installed in.
 *
 * Link columns, social links, and a legal bar with a live status pill sit
 * above a wordmark that is measured to span the footer and is cropped by its
 * bottom edge. The letters are drawn faintly; a soft light in your primary
 * color rests under them and follows the pointer. The `glass` variant lifts
 * the content onto a frosted panel that overlaps the wordmark.
 *
 * Responsive through container queries, so it adapts to the width it is given
 * and not only to the viewport. Under reduced motion the light follows the
 * pointer without trailing.
 */
const WordmarkFooter = React.forwardRef<HTMLElement, WordmarkFooterProps>(
  (
    {
      className,
      style,
      wordmark,
      logo,
      tagline,
      action,
      columns = defaultWordmarkFooterColumns,
      socials,
      status,
      legal,
      legalLinks,
      variant = "plain",
      color = "var(--primary)",
      interactive = true,
      wordmarkClassName,
      linkComponent: Link = "a",
      onPointerMove,
      onPointerLeave,
      ...props
    },
    ref
  ) => {
    const appName = useAppName();
    // Empty on the server, where the app's name is not known yet.
    const letters = wordmark ?? appName;
    const { boxRef, textRef } = useFitWordmark(letters);
    const spotlight = useSpotlight(textRef, interactive);
    const glass = variant === "glass";

    const linkProps = (link: WordmarkFooterLink) => ({
      href: link.href,
      ...(link.external ? { target: "_blank", rel: "noreferrer noopener" } : null),
    });

    const StatusTag = status?.href ? Link : "span";

    return (
      <footer
        ref={ref}
        data-slot="wordmark-footer"
        data-variant={variant}
        className={cn(
          "@container relative isolate w-full overflow-hidden bg-background text-foreground",
          className
        )}
        style={{ "--wordmark-color": color, ...style } as React.CSSProperties}
        onPointerMove={(event) => {
          spotlight.onPointerMove(event);
          onPointerMove?.(event);
        }}
        onPointerLeave={(event) => {
          spotlight.onPointerLeave();
          onPointerLeave?.(event);
        }}
        {...props}
      >
        {/* A hairline that is brightest in the middle, in place of a flat border. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/25 to-transparent"
        />
        {/* Light rising from the bottom edge. The glass panel needs it to have something to frost. */}
        <div
          aria-hidden="true"
          className={cn(
            "-z-10 pointer-events-none absolute inset-x-0 bottom-0 h-3/4",
            glass ? "opacity-100" : "opacity-40"
          )}
          style={{
            background:
              "radial-gradient(60% 100% at 50% 100%, color-mix(in oklab, var(--wordmark-color) 22%, transparent), transparent)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 @2xl:px-8 @2xl:pt-16 pt-12">
          <div
            className={cn(
              glass &&
                "rounded-2xl border border-foreground/10 bg-background/55 @2xl:p-8 p-6 shadow-[0_20px_60px_-30px_rgb(0_0_0/0.45),inset_0_1px_0_0_color-mix(in_oklab,var(--foreground)_10%,transparent)] backdrop-blur-xl backdrop-saturate-150"
            )}
          >
            <div className="grid @3xl:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)] @3xl:gap-16 gap-10">
              <div className="flex flex-col items-start gap-4">
                <div className="font-semibold text-lg tracking-tight">
                  {logo ??
                    (wordmark || (
                      <span className="flex items-center gap-2.5">
                        <AppLogo className="size-7" />
                        <AppName fallback="Your app" />
                      </span>
                    ))}
                </div>
                {tagline ? (
                  <p className="max-w-xs text-pretty text-muted-foreground text-sm leading-relaxed">
                    {tagline}
                  </p>
                ) : null}
                {action}
                {socials?.length ? (
                  <ul className="-ml-2 flex flex-wrap items-center gap-1">
                    {socials.map((social) => (
                      <li key={social.label}>
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={social.label}
                          className={cn(
                            "grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground",
                            focusRing,
                            "rounded-full"
                          )}
                        >
                          <HugeiconsIcon icon={social.icon} strokeWidth={1.8} className="size-4" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {columns.length ? (
                <nav
                  aria-label="Footer"
                  className="grid @xl:grid-cols-[repeat(var(--wordmark-columns),minmax(0,1fr))] grid-cols-2 gap-x-6 gap-y-10"
                  style={{ "--wordmark-columns": columns.length } as React.CSSProperties}
                >
                  {columns.map((column) => (
                    <div key={column.title}>
                      <h3 className="font-medium text-foreground/60 text-xs uppercase tracking-[0.14em]">
                        {column.title}
                      </h3>
                      <ul className="mt-4 flex flex-col gap-2.5">
                        {column.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              {...linkProps(link)}
                              className={cn(
                                "group/link inline-flex items-center gap-1.5 text-muted-foreground text-sm transition-colors hover:text-foreground",
                                focusRing
                              )}
                            >
                              {link.label}
                              {link.badge ? (
                                <span className="rounded-full border border-foreground/15 px-1.5 py-0.5 font-medium text-[0.625rem] text-foreground/70 leading-none">
                                  {link.badge}
                                </span>
                              ) : null}
                              {link.external ? (
                                <HugeiconsIcon
                                  icon={ArrowUpRight01Icon}
                                  strokeWidth={2}
                                  className="-translate-x-1 size-3.5 opacity-0 transition-[opacity,transform] duration-200 group-hover/link:translate-x-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:opacity-100 motion-reduce:transition-none"
                                />
                              ) : null}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </nav>
              ) : null}
            </div>

            <div
              className={cn(
                "flex @2xl:flex-row flex-col @2xl:items-center @2xl:justify-between gap-4 border-foreground/10 border-t pt-6 text-muted-foreground text-xs",
                columns.length || tagline || action || socials?.length ? "mt-12" : "mt-6"
              )}
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span>
                  {legal ?? (
                    <>
                      © {new Date().getFullYear()} {wordmark || <AppName fallback="Your app" />}.
                      All rights reserved.
                    </>
                  )}
                </span>
                {legalLinks?.map((link) => (
                  <Link
                    key={link.label}
                    {...linkProps(link)}
                    className={cn("transition-colors hover:text-foreground", focusRing)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              {status ? (
                <StatusTag
                  {...(status.href ? { href: status.href } : null)}
                  className={cn(
                    "inline-flex w-fit items-center gap-2 rounded-full border border-foreground/10 bg-foreground/[0.03] px-3 py-1.5 text-foreground/80",
                    status.href &&
                      "transition-colors hover:bg-foreground/[0.07] hover:text-foreground",
                    status.href && focusRing,
                    "rounded-full"
                  )}
                >
                  <span className="relative flex size-2">
                    <span
                      className={cn(
                        "absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:animate-none",
                        statusTones[status.tone ?? "operational"]
                      )}
                    />
                    <span
                      className={cn(
                        "relative inline-flex size-2 rounded-full",
                        statusTones[status.tone ?? "operational"]
                      )}
                    />
                  </span>
                  {status.label}
                </StatusTag>
              ) : null}
            </div>
          </div>
        </div>

        {wordmark !== "" ? (
          <div
            ref={boxRef}
            aria-hidden="true"
            className="pointer-events-none relative w-full select-none"
          >
            <div
              ref={textRef}
              className={cn(
                "relative mx-auto w-fit whitespace-nowrap font-bold leading-[0.8] tracking-tighter",
                // The bottom edge of the footer crops the feet of the letters.
                glass ? "-mt-[0.36em] -mb-[0.13em]" : "-mb-[0.13em]",
                wordmarkClassName
              )}
              // Until it is measured, a size estimated from the letter count.
              style={{
                fontSize: `var(--wordmark-size, ${(150 / Math.max(letters.length || 6, 2)).toFixed(1)}cqw)`,
              }}
            >
              <span className="block bg-gradient-to-b px-[0.08em] pt-[0.14em] from-foreground/20 to-foreground/[0.04] bg-clip-text text-transparent">
                {letters || "\u00a0"}
              </span>
              <span
                className="absolute inset-0 block bg-clip-text px-[0.08em] pt-[0.14em] text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(to bottom, var(--wordmark-color), color-mix(in oklab, var(--wordmark-color) 45%, transparent))",
                  maskImage:
                    "radial-gradient(circle max(9rem, 20cqw) at var(--wordmark-x, 50%) var(--wordmark-y, 100%), #000, transparent)",
                  WebkitMaskImage:
                    "radial-gradient(circle max(9rem, 20cqw) at var(--wordmark-x, 50%) var(--wordmark-y, 100%), #000, transparent)",
                }}
              >
                {letters || "\u00a0"}
              </span>
            </div>
          </div>
        ) : null}
      </footer>
    );
  }
);
WordmarkFooter.displayName = "WordmarkFooter";

export { WordmarkFooter };
