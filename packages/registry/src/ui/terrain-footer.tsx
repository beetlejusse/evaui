"use client";

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName, useAppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";

export type TerrainFooterLink = {
  label: string;
  href: string;
  /** Opens in a new tab and shows an arrow. */
  external?: boolean;
};

export type TerrainFooterColumn = {
  title: string;
  links: TerrainFooterLink[];
};

export interface TerrainFooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The brand in the first column. Defaults to your app's icon and name. */
  brand?: React.ReactNode;
  /** A sentence under the brand. */
  tagline?: React.ReactNode;
  /** Link columns. Each one is numbered in the order given. */
  columns?: TerrainFooterColumn[];
  /** Copyright line. Defaults to the year and your app's name. */
  legal?: React.ReactNode;
  /** Small links beside the copyright line, such as Privacy and Terms. */
  legalLinks?: TerrainFooterLink[];
  /** The characters the hills are drawn with. Defaults to your app's name. */
  letters?: string;
  /** CSS color of the characters the pointer lights up. */
  accent?: string;
  /** Size of the characters in pixels. */
  size?: number;
  /** How fast the hills drift. */
  speed?: number;
  /** Let the hills rise and light up under the pointer. */
  interactive?: boolean;
  /** Hold the hills still. */
  paused?: boolean;
  /** Classes for the band the hills are drawn in, such as a height. */
  terrainClassName?: string;
  /** Rendered in place of `<a>`, such as the `Link` of your router. */
  linkComponent?: React.ElementType;
}

export const defaultTerrainFooterColumns: TerrainFooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#changelog" },
      { label: "Roadmap", href: "#roadmap" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Documentation", href: "#docs" },
      { label: "API reference", href: "#api" },
      { label: "Status", href: "#status" },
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

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Smooth noise along one axis, from 0 to 1. */
const noise = (x: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
};

/** Noise folded at its middle, which turns its slopes into sharp summits. */
const fold = (x: number) => 1 - Math.abs(2 * noise(x) - 1);

/** A ridge line from 0 to 1: pointed summits with smaller ones on their flanks. */
const peak = (x: number) =>
  (fold(x) * 0.62 + fold(x * 2.3 + 19.3) * 0.27 + fold(x * 5.9 + 47.9) * 0.11) ** 1.2;

/** Three ranges, far to near. The near one is the lowest, brightest and fastest. */
const ranges = [
  { frequency: 0.021, drift: 0.022, height: 0.92, alpha: 0.24, seed: 3.1, lift: 0.14 },
  { frequency: 0.033, drift: 0.05, height: 0.66, alpha: 0.48, seed: 57.4, lift: 0.22 },
  { frequency: 0.052, drift: 0.1, height: 0.42, alpha: 0.92, seed: 113.9, lift: 0.32 },
];

/** How far the pointer's light reaches, in pixels. */
const REACH = 150;

function Terrain({
  letters,
  size,
  speed,
  paused,
  interactive,
  accent,
}: {
  letters: string;
  accent: string;
  size: number;
  speed: number;
  paused: boolean;
  interactive: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const clock = React.useRef(0);
  const grown = React.useRef(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const glyphs = Array.from(letters.replace(/\s+/g, "").toUpperCase() || "·");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, swell: 0, target: 0 };
    const lineHeight = size * 1.2;
    let width = 0;
    let height = 0;
    let cell = size * 0.6;
    if (motion.matches) grown.current = 1;

    const draw = () => {
      if (width === 0 || height === 0) return;
      const time = clock.current;
      const style = getComputedStyle(canvas);
      const rise = 1 - (1 - grown.current) ** 3;
      const columns = Math.ceil(width / cell);
      const rows = Math.ceil(height / lineHeight);
      const lit: [string, number, number, number][] = [];
      context.clearRect(0, 0, width, height);
      context.font = `${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      context.textBaseline = "top";
      context.fillStyle = style.color;

      for (let column = 0; column < columns; column++) {
        const x = column * cell;
        const swell = pointer.swell * Math.exp(-(((x - pointer.x) / (cell * 11)) ** 2));
        const tops = ranges.map(
          (range) =>
            rows *
            rise *
            (range.height * peak(column * range.frequency + time * range.drift + range.seed) +
              swell * range.lift)
        );
        const top = Math.max(...tops);
        for (let row = 0; row < top; row++) {
          // The nearest range that reaches this row hides the ones behind it.
          let index = ranges.length - 1;
          while (index > 0 && (tops[index] ?? 0) <= row) index--;
          const range = ranges[index];
          if (!range) continue;
          const depth = (tops[index] ?? 0) - row;
          const crest = depth < 1.15;
          // Solid along the crest, thinning out toward the foot.
          const fill = crest ? 1 : 0.78 * Math.exp(-depth / 2.8);
          const grain = hash(column * 31.7 + row * 57.3 + index * 91.1);
          if (grain > fill) continue;
          const glyph = glyphs[(column + row * 2 + index) % glyphs.length];
          if (!glyph) continue;
          const y = height - (row + 1) * lineHeight;
          const alpha = range.alpha * (crest ? 1 : 0.5 + 0.5 * hash(grain * 977));
          const glow =
            pointer.swell * Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / REACH);
          if (glow > 0.12) {
            lit.push([glyph, x, y, Math.min(1, alpha + glow * 0.7)]);
          } else {
            context.globalAlpha = alpha;
            context.fillText(glyph, x, y);
          }
        }
      }

      // Read from a property that resolves var() to a color the canvas accepts.
      context.fillStyle = style.textDecorationColor;
      for (const [glyph, x, y, alpha] of lit) {
        context.globalAlpha = alpha;
        context.fillText(glyph, x, y);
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
      context.font = `${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      cell = context.measureText("M").width || size * 0.6;
      draw();
    });
    resize.observe(canvas);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true });

    let visible = false;
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 66) return;
      const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      clock.current += elapsed * speed;
      grown.current = Math.min(1, grown.current + elapsed / 1.4);
      pointer.swell += (pointer.target - pointer.swell) * 0.14;
      draw();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (motion.matches) {
        grown.current = 1;
        pointer.swell = 0;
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
      // Only while the pointer is over the hills or just above them.
      pointer.target = pointer.y > -REACH ? 1 : 0;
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
  }, [letters, size, speed, paused, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 size-full"
      style={{ textDecorationColor: accent }}
    />
  );
}

/**
 * A page footer that ends in a mountain range drawn with the letters of your
 * app's name.
 *
 * Three ranges drift past each other at different speeds, rise into place the
 * first time the footer is seen, and swell and light up in your primary color
 * under the pointer. Above them sit a brand column, numbered link columns set
 * in monospace and a legal bar.
 *
 * Responsive through container queries. The hills rest while off screen and
 * stand still under reduced motion.
 */
const TerrainFooter = React.forwardRef<HTMLElement, TerrainFooterProps>(
  (
    {
      className,
      style,
      brand,
      tagline,
      columns = defaultTerrainFooterColumns,
      legal,
      legalLinks,
      letters,
      accent = "var(--primary)",
      size = 11,
      speed = 1,
      interactive = true,
      paused = false,
      terrainClassName,
      linkComponent: Link = "a",
      ...props
    },
    ref
  ) => {
    const appName = useAppName();
    const linkProps = (link: TerrainFooterLink) => ({
      href: link.href,
      ...(link.external ? { target: "_blank", rel: "noreferrer noopener" } : null),
    });

    return (
      <footer
        ref={ref}
        data-slot="terrain-footer"
        className={cn(
          "@container relative isolate w-full overflow-hidden border-t bg-background text-foreground",
          className
        )}
        style={style}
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
                className="grid @xl:grid-cols-[repeat(var(--terrain-columns),minmax(0,1fr))] grid-cols-2 gap-x-6 gap-y-10"
                style={{ "--terrain-columns": columns.length } as React.CSSProperties}
              >
                {columns.map((column, index) => (
                  <div key={column.title}>
                    <h3 className="flex items-baseline gap-2 font-mono text-muted-foreground text-xs uppercase tracking-[0.08em]">
                      <span aria-hidden="true" className="text-foreground/35 tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {column.title}
                    </h3>
                    <ul className="mt-4 flex flex-col items-start gap-2.5">
                      {column.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            {...linkProps(link)}
                            className={cn(
                              "group/link inline-flex items-center gap-1 text-foreground/80 text-sm transition-colors hover:text-foreground",
                              focusRing
                            )}
                          >
                            {link.label}
                            {link.external ? (
                              <HugeiconsIcon
                                icon={ArrowUpRight01Icon}
                                strokeWidth={2}
                                aria-hidden="true"
                                className="size-3.5 text-muted-foreground transition-colors group-hover/link:text-foreground"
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

          <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 font-mono text-muted-foreground text-xs">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>
                {legal ?? (
                  <>
                    © {new Date().getFullYear()} <AppName fallback="Your app" />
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
          </div>
        </div>

        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none relative mt-2 @2xl:h-64 h-48 w-full select-none text-foreground",
            terrainClassName
          )}
        >
          <Terrain
            accent={accent}
            letters={letters ?? appName}
            size={size}
            speed={speed}
            paused={paused}
            interactive={interactive}
          />
        </div>
      </footer>
    );
  }
);
TerrainFooter.displayName = "TerrainFooter";

export { TerrainFooter };
