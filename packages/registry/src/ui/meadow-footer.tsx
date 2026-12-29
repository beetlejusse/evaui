"use client";

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";

export type MeadowFooterLink = {
  label: string;
  href: string;
  /** Opens in a new tab. */
  external?: boolean;
};

export type MeadowFooterSocial = {
  /** Read by screen readers; the link shows only the icon. */
  label: string;
  href: string;
  /** Any icon from @hugeicons/core-free-icons. */
  icon: IconSvgElement;
};

export interface MeadowFooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The brand at the top. Defaults to your app's icon and name. */
  brand?: React.ReactNode;
  /** A sentence under the brand. */
  tagline?: React.ReactNode;
  /** One row of links. */
  links?: MeadowFooterLink[];
  /** Icon links under the row of links. */
  socials?: MeadowFooterSocial[];
  /** Copyright line. Defaults to the year and your app's name. */
  legal?: React.ReactNode;
  /** CSS color of the flowers. */
  color?: string;
  /** Size of one pixel of the meadow, in CSS pixels. */
  pixel?: number;
  /** How many flowers grow, from 0 for none to 1 for one on every tall stem. */
  flowers?: number;
  /** How strong the wind is. */
  wind?: number;
  /** Let the pointer part the grass, and a click plant a flower. */
  interactive?: boolean;
  /** Hold the meadow still. */
  paused?: boolean;
  /** Classes for the band the meadow is drawn in, such as a height. */
  meadowClassName?: string;
  /** Rendered in place of `<a>`, such as the `Link` of your router. */
  linkComponent?: React.ElementType;
}

export const defaultMeadowFooterLinks: MeadowFooterLink[] = [
  { label: "About", href: "#about" },
  { label: "Journal", href: "#journal" },
  { label: "Pricing", href: "#pricing" },
  { label: "Help", href: "#help" },
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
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

type Blade = {
  x: number;
  height: number;
  alpha: number;
  /** How far it leans on its own, so no two stalks stand alike. */
  curve: number;
  /** When it starts to grow, as a share of the whole entrance. */
  delay: number;
  /** 0 for grass, 1 for a flower, 2 for a bud. */
  kind: 0 | 1 | 2;
  /** How far its flower has opened, from 0 to 1. */
  bloom: number;
  lean: number;
  velocity: number;
};

/** The four petals around a flower's heart. */
const PETALS = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
] as const;

/** How far the pointer parts the grass, in pixels of the meadow. */
const REACH = 13;

function Meadow({
  color,
  pixel,
  flowers,
  wind,
  paused,
  interactive,
}: {
  color: string;
  pixel: number;
  flowers: number;
  wind: number;
  paused: boolean;
  interactive: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const clock = React.useRef(0);
  const grown = React.useRef(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const box = canvas?.parentElement;
    if (!canvas || !context || !box) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const step = Math.max(2, Math.round(pixel));
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const pointer = { x: 0, y: 0, over: false };
    let blades: Blade[] = [];
    let columns = 0;
    let rows = 0;
    let image: ImageData | null = null;
    let grass = [0, 0, 0];
    let petal = [0, 0, 0];
    if (motion.matches) grown.current = 1;

    /** Any CSS color, as the three numbers the pixels are written with. */
    const read = (value: string) => {
      if (!probe) return [0, 0, 0];
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = value;
      probe.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
      return [r, g, b];
    };
    const readColors = () => {
      const style = getComputedStyle(canvas);
      grass = read(style.color);
      // Read from a property that resolves var() to a color the canvas accepts.
      petal = read(style.textDecorationColor);
    };

    /** The same meadow for the same width, so a resize does not reshuffle it. */
    const plant = () => {
      blades = [];
      for (let x = 0; x < columns; x++) {
        // Gaps between stalks keep them from closing into a wall.
        const count = hash(x * 3.7) < 0.5 ? 1 : hash(x * 9.1) < 0.16 ? 2 : 0;
        for (let n = 0; n < count; n++) {
          const seed = x * 13.37 + n * 71.3;
          // Grass grows in clumps: tall where the noise is high.
          const clump = noise(x * 0.045 + 5);
          const height = Math.round(
            rows * (0.08 + 0.6 * clump * hash(seed) ** 0.8 + 0.12 * hash(seed + 1))
          );
          const tall = height > rows * 0.36;
          const luck = hash(seed + 2);
          blades.push({
            x,
            height,
            alpha: 0.16 + 0.5 * hash(seed + 3) ** 1.6,
            curve: (hash(seed + 5) - 0.5) * 1.5,
            delay: hash(seed + 4) * 0.45,
            kind: tall && luck < flowers * 0.3 ? 1 : tall && luck < flowers * 0.45 ? 2 : 0,
            bloom: motion.matches ? 1 : 0,
            lean: 0,
            velocity: 0,
          });
        }
      }
    };

    const draw = () => {
      if (!image || columns === 0 || rows === 0) return;
      const time = clock.current;
      const data = image.data;
      data.fill(0);
      const put = (x: number, y: number, rgb: number[], alpha: number) => {
        if (x < 0 || x >= columns || y < 0 || y >= rows) return;
        const offset = (y * columns + x) * 4;
        // Where blades cross, the stronger one shows.
        if ((data[offset + 3] ?? 0) >= alpha) return;
        data[offset] = rgb[0] ?? 0;
        data[offset + 1] = rgb[1] ?? 0;
        data[offset + 2] = rgb[2] ?? 0;
        data[offset + 3] = alpha;
      };

      const heads: [number, number, Blade][] = [];
      for (const blade of blades) {
        const progress = Math.min(1, Math.max(0, (grown.current - blade.delay) / 0.55));
        const length = Math.round(blade.height * (1 - (1 - progress) ** 3));
        if (length < 1) continue;
        // A gust that travels across the meadow over a steady sway.
        const gust = 0.55 + 0.45 * noise(time * 0.22 - blade.x * 0.012);
        const sway =
          wind *
          gust *
          (0.6 * Math.sin(time * 1.3 + blade.x * 0.07) +
            0.4 * Math.sin(time * 0.5 + blade.x * 0.021 + 2));
        const bend = (blade.curve + sway * 0.9 + blade.lean * 2.4) * blade.height * 0.2;
        const alpha = Math.round(255 * (blade.kind ? Math.max(0.55, blade.alpha) : blade.alpha));
        let x = blade.x;
        let y = rows - 1;
        for (let i = 0; i < length; i++) {
          // Bends more toward the tip, like a stalk fixed at the root.
          x = Math.round(blade.x + bend * (i / blade.height) ** 2);
          y = rows - 1 - i;
          put(x, y, grass, alpha);
        }
        if (blade.kind && progress === 1) heads.push([x, y, blade]);
      }

      // Fine pixels would make a flower too small to read, so its parts double up.
      const size = step < 4 ? 2 : 1;
      const dot = (x: number, y: number, rgb: number[]) => {
        for (let dx = 0; dx < size; dx++) {
          for (let dy = 0; dy < size; dy++) {
            const offset = ((y + dy) * columns + x + dx) * 4;
            // Drawn over the stalk, so clear what is there first.
            if (x + dx >= 0 && x + dx < columns && y + dy >= 0 && y + dy < rows)
              data[offset + 3] = 0;
            put(x + dx, y + dy, rgb, 255);
          }
        }
      };
      for (const [x, y, blade] of heads) {
        const top = y - size;
        if (blade.kind === 2) {
          dot(x, top, petal);
          continue;
        }
        if (blade.bloom < 0.2) continue;
        const open = blade.bloom > 0.6;
        if (open) for (const [dx, dy] of PETALS) dot(x + dx * size, top + dy * size, petal);
        dot(x, top, open ? grass : petal);
      }
      context.putImageData(image, 0, 0);
    };

    const resize = new ResizeObserver(() => {
      // One canvas pixel for each square of the meadow, scaled up without smoothing.
      const nextColumns = Math.ceil(box.clientWidth / step);
      const nextRows = Math.ceil(box.clientHeight / step);
      if (nextColumns === 0 || nextRows === 0) return;
      const replant = nextColumns !== columns || nextRows !== rows;
      columns = nextColumns;
      rows = nextRows;
      canvas.width = columns;
      canvas.height = rows;
      canvas.style.width = `${columns * step}px`;
      canvas.style.height = `${rows * step}px`;
      image = context.createImageData(columns, rows);
      if (replant) plant();
      readColors();
      draw();
    });
    resize.observe(box);
    const theme = new MutationObserver(() => {
      readColors();
      draw();
    });
    theme.observe(document.documentElement, { attributes: true });

    let visible = false;
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 40) return;
      const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      clock.current += elapsed;
      grown.current = Math.min(1, grown.current + elapsed / 1.8);
      for (const blade of blades) {
        const distance = blade.x - pointer.x;
        const near =
          pointer.over && Math.abs(distance) < REACH && rows - pointer.y < blade.height + 6;
        // Grass leans away from the pointer and swings back when it has gone.
        const target = near ? Math.sign(distance || 1) * (1 - Math.abs(distance) / REACH) : 0;
        blade.velocity += (target - blade.lean) * 0.14 - blade.velocity * 0.32;
        blade.lean += blade.velocity;
        if (blade.kind === 1 && grown.current >= blade.delay + 0.55) {
          blade.bloom = Math.min(1, blade.bloom + elapsed / 0.5);
        }
      }
      draw();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (motion.matches) {
        grown.current = 1;
        for (const blade of blades) {
          blade.bloom = 1;
          blade.lean = 0;
          blade.velocity = 0;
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
    const place = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - bounds.left) / step;
      pointer.y = (event.clientY - bounds.top) / step;
      pointer.over = pointer.y > 0 && pointer.y <= rows;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") place(event);
    };
    const onLeave = () => {
      pointer.over = false;
    };
    const onDown = (event: PointerEvent) => {
      if (motion.matches || paused) return;
      const bounds = canvas.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / step;
      const y = (event.clientY - bounds.top) / step;
      if (y < 0 || y > rows) return;
      // The nearest stalk that is tall enough to carry a flower blooms.
      let chosen: Blade | undefined;
      for (const blade of blades) {
        if (blade.kind === 1 || blade.height < 6) continue;
        if (!chosen || Math.abs(blade.x - x) < Math.abs(chosen.x - x)) chosen = blade;
      }
      if (chosen && Math.abs(chosen.x - x) < 6) {
        chosen.kind = 1;
        chosen.bloom = 0;
        chosen.alpha = Math.max(chosen.alpha, 0.55);
      }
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
  }, [pixel, flowers, wind, paused, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute bottom-0 left-0 [image-rendering:pixelated]"
      style={{ textDecorationColor: color }}
    />
  );
}

/**
 * A short, centered page footer that ends in a meadow of pixels.
 *
 * Grass grows in from the bottom edge the first time the footer is seen, then
 * sways as gusts cross it. Flowers in your primary color open on the tallest
 * stalks. The pointer parts the grass, and a click plants one more flower.
 * Above it sit the brand, one row of links, social links, and the copyright
 * line.
 *
 * The meadow rests while off screen and stands fully grown and still under
 * reduced motion.
 */
const MeadowFooter = React.forwardRef<HTMLElement, MeadowFooterProps>(
  (
    {
      className,
      brand,
      tagline,
      links = defaultMeadowFooterLinks,
      socials,
      legal,
      color = "var(--primary)",
      pixel = 3,
      flowers = 0.5,
      wind = 1,
      interactive = true,
      paused = false,
      meadowClassName,
      linkComponent: Link = "a",
      ...props
    },
    ref
  ) => {
    return (
      <footer
        ref={ref}
        data-slot="meadow-footer"
        className={cn(
          "@container relative isolate w-full overflow-hidden border-t bg-background text-foreground",
          className
        )}
        {...props}
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-6 @2xl:pt-16 pt-12 text-center">
          <div className="font-semibold text-lg tracking-tight">
            {brand ?? (
              <span className="flex items-center gap-2.5">
                <AppLogo className="size-7" />
                <AppName fallback="Your app" />
              </span>
            )}
          </div>
          {tagline ? (
            <p className="mt-3 max-w-sm text-pretty text-muted-foreground text-sm leading-relaxed">
              {tagline}
            </p>
          ) : null}

          {links.length ? (
            <nav aria-label="Footer" className="mt-8">
              <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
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

          {socials?.length ? (
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-1">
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

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-muted-foreground text-xs">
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
            "pointer-events-none relative mt-2 @2xl:h-48 h-36 w-full overflow-hidden text-foreground",
            meadowClassName
          )}
        >
          <Meadow
            color={color}
            pixel={pixel}
            flowers={flowers}
            wind={wind}
            paused={paused}
            interactive={interactive}
          />
        </div>
      </footer>
    );
  }
);
MeadowFooter.displayName = "MeadowFooter";

export { MeadowFooter };
