"use client";

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";

export type DitherFooterLink = {
  label: string;
  href: string;
  /** Opens in a new tab and shows an arrow. */
  external?: boolean;
};

export type DitherFooterColumn = {
  title: string;
  links: DitherFooterLink[];
};

export type DitherFooterSocial = {
  /** Read by screen readers; the link shows only the icon. */
  label: string;
  href: string;
  /** Any icon from @hugeicons/core-free-icons. */
  icon: IconSvgElement;
};

export interface DitherFooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** A closing line set large at the top, such as a call to action. */
  headline?: React.ReactNode;
  /** A slot beside the headline, such as a button. */
  action?: React.ReactNode;
  /** The brand above the links. Defaults to your app's icon and name. */
  brand?: React.ReactNode;
  /** A sentence under the brand. */
  tagline?: React.ReactNode;
  /** Link columns. */
  columns?: DitherFooterColumn[];
  /** Icon links under the brand. */
  socials?: DitherFooterSocial[];
  /** Copyright line. Defaults to the year and your app's name. */
  legal?: React.ReactNode;
  /** CSS color of the water. */
  color?: string;
  /** Size of one pixel of the water, in CSS pixels. */
  pixel?: number;
  /** How fast the water moves. */
  speed?: number;
  /** Let the pointer send ripples across the water. */
  interactive?: boolean;
  /** Hold the water still. */
  paused?: boolean;
  /** Classes for the band the water is drawn in, such as a height. */
  tideClassName?: string;
  /** Rendered in place of `<a>`, such as the `Link` of your router. */
  linkComponent?: React.ElementType;
}

export const defaultDitherFooterColumns: DitherFooterColumn[] = [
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

/** An 8×8 ordered-dither matrix: the order in which a cell's 64 pixels turn on. */
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
  39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];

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

type Ripple = { x: number; y: number; born: number; strength: number };

/** How long a ripple lasts, in seconds. */
const RIPPLE_LIFE = 2.6;

function Tide({
  color,
  pixel,
  speed,
  paused,
  interactive,
}: {
  color: string;
  pixel: number;
  speed: number;
  paused: boolean;
  interactive: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const clock = React.useRef(0);
  const risen = React.useRef(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const box = canvas?.parentElement;
    if (!canvas || !context || !box) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const step = Math.max(2, Math.round(pixel));
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const ripples: Ripple[] = [];
    let columns = 0;
    let rows = 0;
    let image: ImageData | null = null;
    let ink = [0, 0, 0];
    if (motion.matches) risen.current = 1;

    /** Any CSS color, as the three numbers the pixels are written with. */
    const readInk = () => {
      if (!probe) return;
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = getComputedStyle(canvas).color;
      probe.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
      ink = [r, g, b];
    };

    const draw = () => {
      if (!image || columns === 0 || rows === 0) return;
      const time = clock.current;
      const rise = 1 - (1 - risen.current) ** 3;
      const data = image.data;
      const [r = 0, g = 0, b = 0] = ink;
      while (ripples[0] && time - ripples[0].born > RIPPLE_LIFE) ripples.shift();

      for (let x = 0; x < columns; x++) {
        const at = x * step;
        // Two swells: a tall faint one behind, and a lower solid one in front.
        const back =
          rise *
          (0.5 + 0.34 * noise(at * 0.005 - time * 0.07) + 0.06 * Math.sin(at * 0.021 + time * 0.5));
        const front =
          rise *
          (0.26 +
            0.24 * noise(at * 0.008 + time * 0.12 + 40) +
            0.05 * Math.sin(at * 0.034 - time * 0.8));
        for (let y = 0; y < rows; y++) {
          const level = (rows - 1 - y) / rows;
          let light = 0;
          if (level < back) light = 0.1 + 0.36 * (1 - level / back);
          if (level < front) {
            light = Math.max(light, 0.36 + 0.64 * (1 - level / front) ** 0.9);
            // A line of foam where the front swell breaks.
            if (front - level < 1.5 / rows) light = 0.86;
          }
          if (light > 0) {
            for (const ripple of ripples) {
              const age = time - ripple.born;
              const distance = Math.hypot(x - ripple.x, (y - ripple.y) * 1.7);
              const ring = Math.exp(-(((distance - age * 26) / 2.4) ** 2));
              light += ring * ripple.strength * (1 - age / RIPPLE_LIFE);
            }
          }
          const on = light > ((BAYER[(y & 7) * 8 + (x & 7)] ?? 0) + 0.5) / 64;
          const offset = (y * columns + x) * 4;
          data[offset] = r;
          data[offset + 1] = g;
          data[offset + 2] = b;
          data[offset + 3] = on ? 255 : 0;
        }
      }
      context.putImageData(image, 0, 0);
    };

    const resize = new ResizeObserver(() => {
      // One canvas pixel for each square of water, scaled up without smoothing.
      columns = Math.ceil(box.clientWidth / step);
      rows = Math.ceil(box.clientHeight / step);
      if (columns === 0 || rows === 0) return;
      canvas.width = columns;
      canvas.height = rows;
      canvas.style.width = `${columns * step}px`;
      canvas.style.height = `${rows * step}px`;
      image = context.createImageData(columns, rows);
      readInk();
      draw();
    });
    resize.observe(box);
    const theme = new MutationObserver(() => {
      readInk();
      draw();
    });
    theme.observe(document.documentElement, { attributes: true });

    let visible = false;
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 50) return;
      const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      clock.current += elapsed * speed;
      risen.current = Math.min(1, risen.current + elapsed / 1.6);
      draw();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (motion.matches) {
        risen.current = 1;
        ripples.length = 0;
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
    const lastDrop = { x: -1000, y: -1000 };
    const drop = (event: PointerEvent, strength: number, spacing: number) => {
      if (motion.matches || paused) return;
      const bounds = canvas.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / step;
      const y = (event.clientY - bounds.top) / step;
      if (y < 0 || y > rows || x < 0 || x > columns) return;
      if (Math.hypot(x - lastDrop.x, y - lastDrop.y) < spacing) return;
      lastDrop.x = x;
      lastDrop.y = y;
      ripples.push({ x, y, born: clock.current, strength });
      if (ripples.length > 10) ripples.shift();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") drop(event, 0.5, 9);
    };
    const onDown = (event: PointerEvent) => drop(event, 0.9, 0);
    host?.addEventListener("pointermove", onMove);
    host?.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", update);
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerdown", onDown);
    };
  }, [pixel, speed, paused, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute bottom-0 left-0 [image-rendering:pixelated]"
      style={{ color }}
    />
  );
}

/**
 * A page footer that ends in water drawn with ordered dithering: every pixel
 * is either your primary color or nothing, and the pattern does the shading.
 *
 * Two swells roll past each other, with a line of foam where the front one
 * breaks. The water rises into place the first time the footer is seen, and
 * the pointer sends rings across it. Above it sit a closing headline with a
 * slot for a button, a brand column, link columns, and a legal bar.
 *
 * Responsive through container queries. The water rests while off screen and
 * stands still under reduced motion.
 */
const DitherFooter = React.forwardRef<HTMLElement, DitherFooterProps>(
  (
    {
      className,
      headline,
      action,
      brand,
      tagline,
      columns = defaultDitherFooterColumns,
      socials,
      legal,
      color = "var(--primary)",
      pixel = 4,
      speed = 1,
      interactive = true,
      paused = false,
      tideClassName,
      linkComponent: Link = "a",
      ...props
    },
    ref
  ) => {
    return (
      <footer
        ref={ref}
        data-slot="dither-footer"
        className={cn(
          "@container relative isolate w-full overflow-hidden border-t bg-background text-foreground",
          className
        )}
        {...props}
      >
        <div className="mx-auto w-full max-w-6xl px-6 @2xl:px-8 @2xl:pt-16 pt-12">
          {headline || action ? (
            <div className="mb-12 flex @2xl:flex-row flex-col @2xl:items-end @2xl:justify-between gap-6 border-b pb-12">
              {headline ? (
                <p className="max-w-2xl text-balance font-semibold @2xl:text-5xl text-3xl leading-[1.1] tracking-[-0.02em]">
                  {headline}
                </p>
              ) : null}
              {action ? <div className="shrink-0">{action}</div> : null}
            </div>
          ) : null}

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
                          "rounded-md"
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
                className="grid @xl:grid-cols-[repeat(var(--dither-columns),minmax(0,1fr))] grid-cols-2 gap-x-6 gap-y-10"
                style={{ "--dither-columns": columns.length } as React.CSSProperties}
              >
                {columns.map((column) => (
                  <div key={column.title}>
                    <h3 className="flex items-center gap-2 font-medium text-sm">
                      {/* A square of the water's color, like one of its pixels. */}
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0"
                        style={{ background: color }}
                      />
                      {column.title}
                    </h3>
                    <ul className="mt-4 flex flex-col items-start gap-2.5">
                      {column.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            {...(link.external
                              ? { target: "_blank", rel: "noreferrer noopener" }
                              : null)}
                            className={cn(
                              "group/link inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground",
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

          <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-muted-foreground text-xs">
            <span>
              {legal ?? (
                <>
                  © {new Date().getFullYear()} <AppName fallback="Your app" />. All rights reserved.
                </>
              )}
            </span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none relative mt-2 @2xl:h-60 h-44 w-full overflow-hidden",
            tideClassName
          )}
        >
          <Tide
            color={color}
            pixel={pixel}
            speed={speed}
            paused={paused}
            interactive={interactive}
          />
        </div>
      </footer>
    );
  }
);
DitherFooter.displayName = "DitherFooter";

export { DitherFooter };
