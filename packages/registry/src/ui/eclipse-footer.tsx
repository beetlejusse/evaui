"use client";

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";

export type EclipseFooterLink = {
  label: string;
  href: string;
  /** Opens in a new tab. */
  external?: boolean;
};

export type EclipseFooterSocial = {
  /** Read by screen readers; the link shows only the icon. */
  label: string;
  href: string;
  /** Any icon from @hugeicons/core-free-icons. */
  icon: IconSvgElement;
};

export interface EclipseFooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The brand at the start of the bar. Defaults to your app's icon and name. */
  brand?: React.ReactNode;
  /** A closing line set large above the horizon. */
  headline?: React.ReactNode;
  /** A slot under the headline, such as a button. */
  action?: React.ReactNode;
  /** The links in the bar. */
  links?: EclipseFooterLink[];
  /** Icon links on the planet, beside the copyright line. */
  socials?: EclipseFooterSocial[];
  /** Copyright line. Defaults to the year and your app's name. */
  legal?: React.ReactNode;
  /** CSS color of the light behind the planet. */
  color?: string;
  /** How many stars are in the sky. */
  stars?: number;
  /** Let the light follow the pointer along the rim. */
  interactive?: boolean;
  /** Hold the light where it is. */
  paused?: boolean;
  /** Classes for the band the planet rises in, such as a height. */
  skyClassName?: string;
  /** Rendered in place of `<a>`, such as the `Link` of your router. */
  linkComponent?: React.ElementType;
}

export const defaultEclipseFooterLinks: EclipseFooterLink[] = [
  { label: "Product", href: "#product" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
  { label: "Changelog", href: "#changelog" },
  { label: "Contact", href: "#contact" },
];

const focusRing =
  "rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The planet is this many times as wide as the footer, so only its crown shows. */
const SPAN = 1.6;
/** How far down the band the top of the planet sits, from 0 to 1. */
const CROWN = 0.4;

/**
 * Moves the light along the planet's rim: toward the pointer while it is over
 * the footer, and slowly from side to side otherwise. Writes CSS variables on
 * the band, so following the pointer never re-renders the footer.
 */
function useRimLight(paused: boolean, interactive: boolean) {
  const skyRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const sky = skyRef.current;
    if (!sky) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let at = 0.5;
    let aim: number | null = null;

    const place = () => {
      if (width === 0) return;
      const radius = (width * SPAN) / 2;
      const top = height * CROWN;
      const x = at * width;
      // Where the rim is at that point across: the planet is a circle.
      const y = top + radius - Math.sqrt(Math.max(0, radius ** 2 - (x - width / 2) ** 2));
      sky.style.setProperty("--eclipse-x", `${x.toFixed(1)}px`);
      sky.style.setProperty("--eclipse-y", `${y.toFixed(1)}px`);
      // The same point as the planet itself measures it, for the lit part of its rim.
      sky.style.setProperty("--eclipse-rim-x", `${(x - width / 2 + radius).toFixed(1)}px`);
      sky.style.setProperty("--eclipse-rim-y", `${(y - top).toFixed(1)}px`);
    };

    const resize = new ResizeObserver(() => {
      width = sky.clientWidth;
      height = sky.clientHeight;
      place();
    });
    resize.observe(sky);

    let visible = false;
    let frame = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const target = aim ?? 0.5 + 0.3 * Math.sin(now * 0.00028);
      at += (target - at) * (aim === null ? 0.02 : 0.09);
      place();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (motion.matches) {
        at = 0.5;
        place();
      } else if (visible && !paused) {
        frame = requestAnimationFrame(loop);
      }
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      update();
    });
    observer.observe(sky);
    motion.addEventListener("change", update);

    const host = interactive ? sky.closest("footer") : null;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = sky.getBoundingClientRect();
      aim = Math.min(0.92, Math.max(0.08, (event.clientX - box.left) / box.width));
    };
    const onLeave = () => {
      aim = null;
    };
    host?.addEventListener("pointermove", onMove);
    host?.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", update);
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerleave", onLeave);
    };
  }, [paused, interactive]);

  return skyRef;
}

/** Stars as the shadows of one dot: no elements to lay out and nothing to draw each frame. */
const sky = (count: number, seed: number) =>
  Array.from({ length: count }, (_, index) => {
    const n = index * 7.3 + seed;
    const alpha = Math.round(25 + 55 * hash(n + 2));
    return `${(hash(n) * 100).toFixed(2)}cqw ${(hash(n + 1) * 9).toFixed(2)}rem 0 ${hash(n + 3) < 0.25 ? 0.5 : 0}px color-mix(in oklab, currentColor ${alpha}%, transparent)`;
  }).join(", ");

/**
 * A page footer that ends at the edge of a planet, with a light behind it.
 *
 * Only the crown of the planet shows above the bottom edge. The light sits
 * behind its rim, glows into a sky of stars, and travels along the rim: toward
 * the pointer while it is over the footer, and slowly from side to side
 * otherwise. Above it sit a bar with the brand and one row of links, and a
 * closing headline. The copyright line and social links rest on the planet.
 *
 * Drawn with CSS alone. The light rests while off screen and stays in the
 * middle under reduced motion.
 */
const EclipseFooter = React.forwardRef<HTMLElement, EclipseFooterProps>(
  (
    {
      className,
      style,
      brand,
      headline,
      action,
      links = defaultEclipseFooterLinks,
      socials,
      legal,
      color = "var(--primary)",
      stars = 48,
      interactive = true,
      paused = false,
      skyClassName,
      linkComponent: Link = "a",
      ...props
    },
    ref
  ) => {
    const skyRef = useRimLight(paused, interactive);
    const planet =
      "-translate-x-1/2 absolute top-(--eclipse-top) left-1/2 aspect-square w-[160cqw] rounded-full";

    return (
      <footer
        ref={ref}
        data-slot="eclipse-footer"
        className={cn(
          "@container relative isolate w-full overflow-hidden border-t bg-background text-foreground",
          className
        )}
        style={{ "--eclipse-color": color, ...style } as React.CSSProperties}
        {...props}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-5 px-6 @2xl:px-8 pt-8">
          <div className="font-semibold text-lg tracking-tight">
            {brand ?? (
              <span className="flex items-center gap-2.5">
                <AppLogo className="size-7" />
                <AppName fallback="Your app" />
              </span>
            )}
          </div>
          {links.length ? (
            <nav aria-label="Footer">
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      {...(link.external ? { target: "_blank", rel: "noreferrer noopener" } : null)}
                      className={cn(
                        "text-muted-foreground text-sm transition-colors hover:text-foreground",
                        focusRing
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        {headline || action ? (
          <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-6 @2xl:pt-24 pt-16 text-center">
            {headline ? (
              <p className="text-balance font-semibold @2xl:text-5xl text-3xl leading-[1.1] tracking-[-0.02em]">
                {headline}
              </p>
            ) : null}
            {action}
          </div>
        ) : null}

        <div
          ref={skyRef}
          className={cn(
            "relative @2xl:h-80 h-64 w-full [--eclipse-top:40%]",
            // The headline stands in the sky, so the band tucks up under it.
            headline || action ? "@2xl:-mt-16 -mt-10" : "mt-4",
            skyClassName
          )}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
            <span
              className="absolute top-0 left-0 size-px rounded-full text-foreground"
              style={{ boxShadow: sky(Math.ceil(stars / 2), 1) }}
            />
            <span
              className="absolute top-0 left-0 size-px animate-pulse rounded-full text-foreground [animation-duration:5s] motion-reduce:animate-none"
              style={{
                boxShadow: sky(Math.floor(stars / 2), 400),
                animationPlayState: paused ? "paused" : undefined,
              }}
            />
            {/* The light itself: wide and soft, with a small hot core, centered on the rim. */}
            <span
              className="-translate-x-1/2 -translate-y-1/2 absolute top-(--eclipse-y,40%) left-(--eclipse-x,50%) aspect-[2/1] w-[min(70cqw,52rem)] rounded-[50%] opacity-70 blur-2xl"
              style={{
                background:
                  "radial-gradient(closest-side, color-mix(in oklab, var(--eclipse-color) 85%, transparent), transparent)",
              }}
            />
            <span
              className="-translate-x-1/2 -translate-y-1/2 absolute top-(--eclipse-y,40%) left-(--eclipse-x,50%) aspect-[3/1] w-[min(26cqw,20rem)] rounded-[50%] blur-xl"
              style={{
                background:
                  "radial-gradient(closest-side, color-mix(in oklab, var(--eclipse-color) 60%, white), transparent)",
              }}
            />
            <span className={cn(planet, "bg-background")} />
            {/* A hairline all the way round, and a bright one where the light is. */}
            <span className={cn(planet, "border border-foreground/10")} />
            <span
              className={cn(planet, "border-2")}
              style={{
                borderColor: "color-mix(in oklab, var(--eclipse-color) 55%, white)",
                maskImage:
                  "radial-gradient(circle min(22cqw, 17rem) at var(--eclipse-rim-x, 50%) var(--eclipse-rim-y, 0%), #000, transparent)",
                WebkitMaskImage:
                  "radial-gradient(circle min(22cqw, 17rem) at var(--eclipse-rim-x, 50%) var(--eclipse-rim-y, 0%), #000, transparent)",
              }}
            />
          </div>

          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-6 pb-6 text-muted-foreground text-xs">
            {socials?.length ? (
              <ul className="flex flex-wrap items-center justify-center gap-1">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={social.label}
                      className={cn(
                        "grid size-9 place-items-center transition-colors hover:bg-foreground/5 hover:text-foreground",
                        focusRing,
                        "rounded-full"
                      )}
                    >
                      <HugeiconsIcon
                        icon={social.icon}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="size-4"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <span>
              {legal ?? (
                <>
                  © {new Date().getFullYear()} <AppName fallback="Your app" />. All rights reserved.
                </>
              )}
            </span>
          </div>
        </div>
      </footer>
    );
  }
);
EclipseFooter.displayName = "EclipseFooter";

export { EclipseFooter };
