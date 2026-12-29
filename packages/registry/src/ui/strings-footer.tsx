"use client";

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";

export type StringsFooterLink = {
  label: string;
  href: string;
  /** Opens in a new tab and shows an arrow. */
  external?: boolean;
};

export type StringsFooterColumn = {
  title: string;
  links: StringsFooterLink[];
};

export type StringsFooterSocial = {
  /** Read by screen readers; the link shows only the icon. */
  label: string;
  href: string;
  /** Any icon from @hugeicons/core-free-icons. */
  icon: IconSvgElement;
};

export interface StringsFooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The brand in the first column. Defaults to your app's icon and name. */
  brand?: React.ReactNode;
  /** A sentence under the brand. */
  tagline?: React.ReactNode;
  /** Link columns. */
  columns?: StringsFooterColumn[];
  /** Icon links under the brand. */
  socials?: StringsFooterSocial[];
  /** Copyright line. Defaults to the year and your app's name. */
  legal?: React.ReactNode;
  /** How many strings are strung across the footer. */
  strings?: number;
  /** CSS color a string takes while it rings. */
  accent?: string;
  /** Let a string ring by itself now and then, so the footer is never dead still. */
  ambient?: boolean;
  /** Let the pointer pluck a string by crossing it, and a tap pluck the nearest one. */
  interactive?: boolean;
  /** Hold the strings still. */
  paused?: boolean;
  /** Classes for the band the strings are strung in, such as a height. */
  stringsClassName?: string;
  /** Rendered in place of `<a>`, such as the `Link` of your router. */
  linkComponent?: React.ElementType;
}

export const defaultStringsFooterColumns: StringsFooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#docs" },
      { label: "Guides", href: "#guides" },
      { label: "GitHub", href: "https://github.com", external: true },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers" },
      { label: "Contact", href: "#contact" },
    ],
  },
];

const focusRing =
  "rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Points along one string. More would not show; fewer makes the curve angular. */
const POINTS = 72;

type Wire = {
  /** Where each point sits, as pixels above or below the string's rest line. */
  at: Float32Array;
  speed: Float32Array;
  /** How loudly it is ringing, from 0 to 1. */
  ring: number;
};

function Strings({
  count,
  accent,
  ambient,
  paused,
  interactive,
}: {
  count: number;
  accent: string;
  ambient: boolean;
  paused: boolean;
  interactive: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const total = Math.max(1, Math.round(count));
    const wires: Wire[] = Array.from({ length: total }, () => ({
      at: new Float32Array(POINTS),
      speed: new Float32Array(POINTS),
      ring: 0,
    }));
    let width = 0;
    let height = 0;

    /** The rest line of a string. They sit closer together toward the bottom. */
    const rest = (index: number) => height * (0.16 + 0.74 * ((index + 0.5) / total) ** 0.9);
    /** Thicker toward the bottom, like the low strings of an instrument. */
    const gauge = (index: number) => 1 + (index / Math.max(1, total - 1)) * 1.4;

    const pluck = (index: number, where: number, force: number) => {
      const wire = wires[index];
      if (!wire) return;
      const center = Math.min(POINTS - 2, Math.max(1, Math.round(where * (POINTS - 1))));
      const push = Math.max(-1, Math.min(1, force)) * Math.min(34, height * 0.2);
      // Pulled into a narrow hill around the finger, which then splits and runs both ways.
      for (let i = 1; i < POINTS - 1; i++) {
        const reach = Math.exp(-(((i - center) / 5) ** 2));
        wire.at[i] = (wire.at[i] ?? 0) + push * reach;
      }
    };

    const move = () => {
      for (let index = 0; index < total; index++) {
        const wire = wires[index];
        if (!wire) continue;
        // Low strings are slacker: their waves travel slower and last longer.
        const tension = 0.42 - 0.2 * (index / Math.max(1, total - 1));
        let energy = 0;
        for (let i = 1; i < POINTS - 1; i++) {
          const pull = (wire.at[i - 1] ?? 0) + (wire.at[i + 1] ?? 0) - 2 * (wire.at[i] ?? 0);
          wire.speed[i] = ((wire.speed[i] ?? 0) + pull * tension) * 0.992;
        }
        for (let i = 1; i < POINTS - 1; i++) {
          wire.at[i] = ((wire.at[i] ?? 0) + (wire.speed[i] ?? 0)) * 0.9985;
          energy += Math.abs(wire.at[i] ?? 0);
        }
        wire.ring = Math.min(1, energy / (POINTS * 4));
      }
    };

    const trace = (index: number) => {
      const wire = wires[index];
      const y = rest(index);
      const gap = width / (POINTS - 1);
      context.beginPath();
      context.moveTo(0, y);
      if (wire) {
        // Through the middle of each pair of points, so the line never kinks.
        for (let i = 1; i < POINTS - 1; i++) {
          const next = ((wire.at[i] ?? 0) + (wire.at[i + 1] ?? 0)) / 2;
          context.quadraticCurveTo(i * gap, y + (wire.at[i] ?? 0), (i + 0.5) * gap, y + next);
        }
      }
      context.lineTo(width, y);
    };

    const draw = () => {
      if (width === 0 || height === 0) return;
      const style = getComputedStyle(canvas);
      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      for (let index = 0; index < total; index++) {
        const ring = wires[index]?.ring ?? 0;
        trace(index);
        context.lineWidth = gauge(index);
        context.strokeStyle = style.color;
        context.globalAlpha = 0.28 + 0.3 * (index / Math.max(1, total - 1));
        context.stroke();
        if (ring > 0.01) {
          // Read from a property that resolves var() to a color the canvas accepts.
          context.strokeStyle = style.textDecorationColor;
          context.globalAlpha = Math.min(1, ring * 2.4);
          context.lineWidth = gauge(index) + ring * 1.2;
          // A soft halo, wider the louder the string rings.
          context.shadowColor = style.textDecorationColor;
          context.shadowBlur = 4 + ring * 14;
          context.stroke();
          context.shadowBlur = 0;
        }
      }
      context.globalAlpha = 1;
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    resize.observe(canvas);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true });

    let visible = false;
    let frame = 0;
    let idle = 1.2;
    let last = 0;
    let turn = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const elapsed = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (ambient) {
        idle -= elapsed;
        if (idle <= 0) {
          // A soft note on the next string along, somewhere new each time.
          turn = (turn + 2) % total;
          pluck(
            turn,
            0.15 + 0.7 * Math.abs(Math.sin(now * 0.0007 + turn)),
            turn % 2 ? 0.45 : -0.45
          );
          idle = 2.4 + 2 * Math.abs(Math.sin(now * 0.0013));
        }
      }
      move();
      move();
      draw();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (motion.matches) {
        for (const wire of wires) {
          wire.at.fill(0);
          wire.speed.fill(0);
          wire.ring = 0;
        }
        draw();
      } else if (visible && !paused) {
        frame = requestAnimationFrame(loop);
      }
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      update();
    });
    observer.observe(canvas);
    motion.addEventListener("change", update);

    const host = interactive ? canvas.closest("footer") : null;
    let before: { x: number; y: number } | null = null;
    const locate = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || motion.matches || paused) return;
      const now = locate(event);
      if (before) {
        for (let index = 0; index < total; index++) {
          const y = rest(index);
          // Crossing a string plucks it, harder the faster the pointer moves.
          if ((before.y - y) * (now.y - y) < 0) {
            const force = (now.y - before.y) / 28;
            pluck(index, now.x / width, Math.sign(force) * Math.max(0.35, Math.abs(force)));
          }
        }
      }
      before = now;
    };
    const onLeave = () => {
      before = null;
    };
    const onDown = (event: PointerEvent) => {
      if (motion.matches || paused) return;
      const now = locate(event);
      if (now.y < 0 || now.y > height) return;
      let nearest = 0;
      for (let index = 1; index < total; index++) {
        if (Math.abs(rest(index) - now.y) < Math.abs(rest(nearest) - now.y)) nearest = index;
      }
      pluck(nearest, now.x / width, now.y < rest(nearest) ? 1 : -1);
    };
    host?.addEventListener("pointermove", onMove);
    host?.addEventListener("pointerleave", onLeave);
    host?.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", update);
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerleave", onLeave);
      host?.removeEventListener("pointerdown", onDown);
    };
  }, [count, ambient, paused, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 size-full"
      style={{ textDecorationColor: accent }}
    />
  );
}

/**
 * A page footer strung like an instrument: a set of strings runs across its
 * full width, and the pointer plucks each one it crosses.
 *
 * A plucked string carries a real wave: the bump splits, runs to both ends,
 * reflects and dies away, and the string glows in your primary color while it
 * rings. Low strings are thicker and slower. Now and then a string rings by
 * itself. Above them sit a brand column, link columns and a legal bar.
 *
 * Responsive through container queries. The strings rest while off screen and
 * lie straight and still under reduced motion.
 */
const StringsFooter = React.forwardRef<HTMLElement, StringsFooterProps>(
  (
    {
      className,
      brand,
      tagline,
      columns = defaultStringsFooterColumns,
      socials,
      legal,
      strings = 6,
      accent = "var(--primary)",
      ambient = true,
      interactive = true,
      paused = false,
      stringsClassName,
      linkComponent: Link = "a",
      ...props
    },
    ref
  ) => (
    <footer
      ref={ref}
      data-slot="strings-footer"
      className={cn(
        "@container relative isolate w-full overflow-hidden border-t bg-background text-foreground",
        className
      )}
      {...props}
    >
      <div className="mx-auto w-full max-w-6xl px-6 @2xl:px-8 @2xl:pt-16 pt-12">
        <div className="grid @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @3xl:gap-16 gap-10">
          <div className="flex flex-col items-start gap-4">
            <div className="font-semibold text-lg tracking-tight">
              {brand ?? (
                <span className="flex items-center gap-2.5">
                  <AppLogo className="size-7" />
                  <AppName fallback="Your app" />
                </span>
              )}
            </div>
            {tagline ? (
              <p className="max-w-xs text-pretty text-muted-foreground text-sm leading-relaxed">
                {tagline}
              </p>
            ) : null}
            {socials?.length ? (
              <ul className="-ml-2.5 flex flex-wrap items-center gap-1">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={social.label}
                      className={cn(
                        "grid size-9 place-items-center text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground",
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
          </div>

          {columns.length ? (
            <nav
              aria-label="Footer"
              className="grid @xl:grid-cols-[repeat(var(--strings-columns),minmax(0,1fr))] grid-cols-2 gap-x-6 gap-y-10"
              style={{ "--strings-columns": columns.length } as React.CSSProperties}
            >
              {columns.map((column) => (
                <div key={column.title}>
                  <h3 className="font-medium text-sm">{column.title}</h3>
                  <ul className="mt-4 flex flex-col items-start gap-2.5">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          {...(link.external
                            ? { target: "_blank", rel: "noreferrer noopener" }
                            : null)}
                          className={cn(
                            "inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground",
                            focusRing
                          )}
                        >
                          {link.label}
                          {link.external ? (
                            <HugeiconsIcon
                              icon={ArrowUpRight01Icon}
                              strokeWidth={2}
                              aria-hidden="true"
                              className="size-3.5"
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

        <p className="mt-12 text-muted-foreground text-xs">
          {legal ?? (
            <>
              © {new Date().getFullYear()} <AppName fallback="Your app" />. All rights reserved.
            </>
          )}
        </p>
      </div>

      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative mt-4 @2xl:h-56 h-40 w-full select-none text-foreground",
          stringsClassName
        )}
      >
        <Strings
          count={strings}
          accent={accent}
          ambient={ambient}
          paused={paused}
          interactive={interactive}
        />
      </div>
    </footer>
  )
);
StringsFooter.displayName = "StringsFooter";

export { StringsFooter };
