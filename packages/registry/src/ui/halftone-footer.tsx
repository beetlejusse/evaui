"use client";

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName, useAppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";

export type HalftoneFooterLink = {
  label: string;
  href: string;
  /** Opens in a new tab and shows an arrow. */
  external?: boolean;
};

export type HalftoneFooterColumn = {
  title: string;
  links: HalftoneFooterLink[];
};

export interface HalftoneFooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The word printed in dots across the bottom. Defaults to your app's name. */
  wordmark?: string;
  /** The brand in the first column. Defaults to your app's icon and name. */
  brand?: React.ReactNode;
  /** A sentence under the brand. */
  tagline?: React.ReactNode;
  /** Link columns. */
  columns?: HalftoneFooterColumn[];
  /** Copyright line. Defaults to the year and your app's name. */
  legal?: React.ReactNode;
  /** Small links beside the copyright line, such as Privacy and Terms. */
  legalLinks?: HalftoneFooterLink[];
  /** CSS color of the dots under the pointer. */
  accent?: string;
  /** Distance between two dots, in pixels. */
  dot?: number;
  /** How fast the shimmer crosses the word. */
  speed?: number;
  /** Let the dots swell and take the accent color under the pointer. */
  interactive?: boolean;
  /** Hold the dots still. */
  paused?: boolean;
  /** Classes for the band the word is printed in, such as a height or a font. */
  wordmarkClassName?: string;
  /** Rendered in place of `<a>`, such as the `Link` of your router. */
  linkComponent?: React.ElementType;
}

export const defaultHalftoneFooterColumns: HalftoneFooterColumn[] = [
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

/** How far the pointer's lens reaches, in pixels. */
const LENS = 130;

function Halftone({
  word,
  accent,
  dot,
  speed,
  paused,
  interactive,
}: {
  word: string;
  accent: string;
  dot: number;
  speed: number;
  paused: boolean;
  interactive: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const clock = React.useRef(0);
  const printed = React.useRef(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stencil = document.createElement("canvas");
    const pen = stencil.getContext("2d", { willReadFrequently: true });
    const pointer = { x: 0, y: 0, lens: 0, target: 0 };
    const step = Math.max(4, dot);
    let width = 0;
    let height = 0;
    let columns = 0;
    let rows = 0;
    /** How much of each dot's cell the word covers, from 0 to 1. */
    let cover = new Float32Array(0);
    if (motion.matches) printed.current = 1;

    /** Sets the word at one pixel for each dot and reads back how much ink lands on it. */
    const stamp = () => {
      columns = Math.ceil(width / step);
      rows = Math.ceil(height / step);
      cover = new Float32Array(columns * rows);
      if (!pen || !word || columns === 0 || rows === 0) return;
      stencil.width = columns;
      stencil.height = rows;
      const style = getComputedStyle(canvas);
      const font = (size: number) => `${style.fontWeight} ${size}px ${style.fontFamily}`;
      // Tracking set in CSS, which a canvas only follows when told to.
      const spacing =
        Number.parseFloat(style.letterSpacing) / Number.parseFloat(style.fontSize) || 0;
      if ("letterSpacing" in pen) pen.letterSpacing = `${spacing * 100}px`;
      pen.font = font(100);
      const measured = pen.measureText(word);
      const wide = measured.width || 1;
      const tall =
        (measured.actualBoundingBoxAscent || 72) + (measured.actualBoundingBoxDescent || 0);
      // As large as fits both ways, with a little air at the sides.
      const size = Math.min((columns * 0.97 * 100) / wide, (rows * 0.9 * 100) / tall);
      pen.clearRect(0, 0, columns, rows);
      pen.font = font(size);
      if ("letterSpacing" in pen) pen.letterSpacing = `${spacing * size}px`;
      pen.textAlign = "center";
      pen.textBaseline = "alphabetic";
      pen.fillStyle = "#000";
      const ascent = ((measured.actualBoundingBoxAscent || 72) * size) / 100;
      const descent = ((measured.actualBoundingBoxDescent || 0) * size) / 100;
      pen.fillText(word, columns / 2, (rows + ascent - descent) / 2);
      const data = pen.getImageData(0, 0, columns, rows).data;
      for (let i = 0; i < cover.length; i++) cover[i] = (data[i * 4 + 3] ?? 0) / 255;
    };

    const draw = () => {
      if (width === 0 || height === 0) return;
      const time = clock.current;
      const style = getComputedStyle(canvas);
      const ink = new Path2D();
      const grid = new Path2D();
      const lit = new Path2D();
      // The word prints from left to right the first time it is seen.
      const edge = printed.current * (columns + 12);

      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const x = column * step + step / 2;
          const y = row * step + step / 2;
          const amount = cover[row * columns + column] ?? 0;
          const near =
            pointer.lens * Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / LENS);
          if (amount < 0.04) {
            // The screen the word is printed on: a faint dot in every empty cell.
            const r = 0.6 + near * 1.4;
            (near > 0.25 ? lit : grid).moveTo(x + r, y);
            (near > 0.25 ? lit : grid).arc(x, y, r, 0, 6.2832);
            continue;
          }
          const arrived = Math.min(1, Math.max(0, (edge - column) / 12));
          if (arrived === 0) continue;
          // A band of larger dots that travels across the word.
          const shimmer = 0.78 + 0.22 * Math.sin(column * 0.09 + row * 0.05 - time * 1.4);
          const r = Math.min(
            step * 0.62,
            step * 0.5 * amount * shimmer * arrived * (1 + near * 0.5)
          );
          const path = near > 0.12 ? lit : ink;
          path.moveTo(x + r, y);
          path.arc(x, y, r, 0, 6.2832);
        }
      }

      context.clearRect(0, 0, width, height);
      context.fillStyle = style.color;
      context.globalAlpha = 0.16;
      context.fill(grid);
      context.globalAlpha = 1;
      context.fill(ink);
      // Read from a property that resolves var() to a color the canvas accepts.
      context.fillStyle = style.textDecorationColor;
      context.fill(lit);
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      stamp();
      draw();
    });
    resize.observe(canvas);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true });
    // A web font that arrives late changes the shape of the word.
    document.fonts?.ready
      .then(() => {
        stamp();
        draw();
      })
      .catch(() => {});

    let visible = false;
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 33) return;
      const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      clock.current += elapsed * speed;
      printed.current = Math.min(1, printed.current + elapsed / 1.5);
      pointer.lens += (pointer.target - pointer.lens) * 0.16;
      draw();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (motion.matches) {
        printed.current = 1;
        pointer.lens = 0;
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
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.target = pointer.y > -LENS ? 1 : 0;
    };
    const onLeave = () => {
      pointer.target = 0;
    };
    host?.addEventListener("pointermove", onMove);
    host?.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", update);
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerleave", onLeave);
    };
  }, [word, dot, speed, paused, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 size-full"
      style={{ textDecorationColor: accent }}
    />
  );
}

/**
 * A page footer that prints your app's name across its full width in halftone
 * dots, the way a newspaper prints a photograph.
 *
 * The word is measured to fill the band and set on a faint screen of dots. It
 * prints from left to right the first time the footer is seen, a shimmer of
 * larger dots keeps crossing it, and the pointer carries a lens that swells
 * the dots and turns them your primary color. Above it sit a brand column,
 * link columns and a legal bar.
 *
 * Responsive through container queries. The dots rest while off screen and
 * stand still under reduced motion.
 */
const HalftoneFooter = React.forwardRef<HTMLElement, HalftoneFooterProps>(
  (
    {
      className,
      wordmark,
      brand,
      tagline,
      columns = defaultHalftoneFooterColumns,
      legal,
      legalLinks,
      accent = "var(--primary)",
      dot = 7,
      speed = 1,
      interactive = true,
      paused = false,
      wordmarkClassName,
      linkComponent: Link = "a",
      ...props
    },
    ref
  ) => {
    const appName = useAppName();
    const word = wordmark ?? appName;

    const linkProps = (link: HalftoneFooterLink) => ({
      href: link.href,
      ...(link.external ? { target: "_blank", rel: "noreferrer noopener" } : null),
    });

    return (
      <footer
        ref={ref}
        data-slot="halftone-footer"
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
            </div>

            {columns.length ? (
              <nav
                aria-label="Footer"
                className="grid @xl:grid-cols-[repeat(var(--halftone-columns),minmax(0,1fr))] grid-cols-2 gap-x-6 gap-y-10"
                style={{ "--halftone-columns": columns.length } as React.CSSProperties}
              >
                {columns.map((column) => (
                  <div key={column.title}>
                    <h3 className="font-medium text-sm">{column.title}</h3>
                    <ul className="mt-4 flex flex-col items-start gap-2.5">
                      {column.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            {...linkProps(link)}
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

          <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-6 text-muted-foreground text-xs">
            <span>
              {legal ?? (
                <>
                  © {new Date().getFullYear()} <AppName fallback="Your app" />. All rights reserved.
                </>
              )}
            </span>
            {legalLinks?.length ? (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {legalLinks.map((link) => (
                  <Link
                    key={link.label}
                    {...linkProps(link)}
                    className={cn("transition-colors hover:text-foreground", focusRing)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {word !== "" || wordmark === undefined ? (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none relative mt-8 h-[24cqw] max-h-80 min-h-28 w-full select-none font-bold text-foreground tracking-tighter",
              wordmarkClassName
            )}
          >
            <Halftone
              word={word}
              accent={accent}
              dot={dot}
              speed={speed}
              paused={paused}
              interactive={interactive}
            />
          </div>
        ) : null}
      </footer>
    );
  }
);
HalftoneFooter.displayName = "HalftoneFooter";

export { HalftoneFooter };
