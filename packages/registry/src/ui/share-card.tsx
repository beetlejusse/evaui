"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

const FORMATS = {
  wide: [1200, 630],
  square: [1080, 1080],
  portrait: [1080, 1350],
} as const;

export type ShareCardFormat = keyof typeof FORMATS;
export type ShareCardScene = "waves" | "dunes" | "orbit" | "plain";

export interface ShareCardProps
  extends Omit<React.ComponentPropsWithoutRef<"canvas">, "children" | "title" | "color"> {
  /** Whose card it is. */
  name: string;
  /** A second line below the name, such as a handle. */
  handle?: string;
  /** What the large figure counts. */
  caption: string;
  /** The large figure, already formatted. */
  value: string;
  /** Up to four small figures. */
  stats?: { label: string; value: string }[];
  /** Values for a small column chart. */
  series?: number[];
  /** Text in the bottom corner, such as your web address. */
  footer?: string;
  /** Size of the picture: a link preview, a square post, or a 4:5 post. */
  format?: ShareCardFormat;
  /** The dithered picture behind the text. */
  scene?: ShareCardScene;
  /** CSS color the picture is tinted with. */
  accent?: string;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/** Brightness at a point, from 0 to 1. `v` runs down; `ratio` (width / height) keeps circles round. */
const scenes: Record<ShareCardScene, (u: number, v: number, ratio: number) => number> = {
  plain: (u, v) => Math.max(0, 0.34 - Math.hypot(u - 0.85, v - 0.1) * 0.5),
  waves: (u, v) => {
    let light = Math.max(0, 0.1 - v * 0.2);
    for (let i = 0; i < 6; i++) {
      const crest =
        0.46 +
        i * 0.1 +
        0.07 * Math.sin(u * (5 + i) + i * 1.9) +
        0.025 * Math.sin(u * 17 + i * 2.7);
      const below = v - crest;
      if (below > 0) light = Math.max(0, 0.78 - below * 5.5) + 0.1;
    }
    return light;
  },
  dunes: (u, v, ratio) => {
    const sun = Math.hypot((u - 0.72) * ratio, v - 0.34);
    let light = sun < 0.17 ? 0.92 - v * 0.7 : Math.max(0, 0.32 - sun * 0.5);
    for (let i = 0; i < 4; i++) {
      const ridge = 0.6 + i * 0.11 + 0.08 * Math.sin(u * (3.2 + i * 0.8) + i * 2.2);
      if (v > ridge) {
        const slope = Math.cos(u * (3.2 + i * 0.8) + i * 2.2);
        light = Math.max(0.03, 0.3 + slope * 0.24 - (v - ridge) * 1.4);
      }
    }
    return light;
  },
  orbit: (u, v, ratio) => {
    const x = (u - 0.8) * ratio;
    const y = v - 0.52;
    const distance = Math.hypot(x, y);
    const ring = Math.hypot(x * 0.55 + y * 0.35, y * 1.9 - x * 0.45);
    if (distance < 0.3) return Math.max(0.05, 0.5 - x * 1.3 - y * 1.1);
    if (Math.abs(ring - 0.42) < 0.035) return 0.6;
    const star =
      Math.sin(Math.floor(u * ratio * 50) * 127.1 + Math.floor(v * 50) * 311.7) * 43758.5453;
    return star - Math.floor(star) > 0.988 ? 0.95 : 0.03;
  },
};

/** Shortens `text` until it fits, with an ellipsis. */
function fit(context: CanvasRenderingContext2D, text: string, width: number) {
  if (context.measureText(text).width <= width) return text;
  const characters = Array.from(text);
  while (characters.length > 1 && context.measureText(`${characters.join("")}…`).width > width) {
    characters.pop();
  }
  return `${characters.join("").trimEnd()}…`;
}

/**
 * A picture of someone's numbers, ready to post. It is drawn on a canvas in the
 * page's own font at full size, so `ref.current.toBlob()` gives you the PNG.
 *
 * The card is always dark: it leaves the site, so it does not follow the theme.
 */
const ShareCard = React.forwardRef<HTMLCanvasElement, ShareCardProps>(
  (
    {
      className,
      style,
      name,
      handle,
      caption,
      value,
      stats = [],
      series = [],
      footer,
      format = "wide",
      scene = "waves",
      accent = "var(--primary)",
      ...props
    },
    forwardedRef
  ) => {
    const ref = React.useRef<HTMLCanvasElement>(null);
    React.useImperativeHandle(forwardedRef, () => ref.current as HTMLCanvasElement);
    const [width, height] = FORMATS[format];

    React.useEffect(() => {
      const canvas = ref.current;
      const pen = canvas?.getContext("2d");
      if (!canvas || !pen) return;
      let frame = 0;

      const draw = () => {
        const css = getComputedStyle(canvas);
        const tint = css.color;
        const font = (size: number, weight = 400) => `${weight} ${size}px ${css.fontFamily}`;
        pen.globalAlpha = 1;
        pen.fillStyle = "#0a0a0c";
        pen.fillRect(0, 0, width, height);

        const cell = 5;
        for (let y = 0; y < height / cell; y++) {
          for (let x = 0; x < width / cell; x++) {
            const light = scenes[scene]((x * cell) / width, (y * cell) / height, width / height);
            const threshold = BAYER[(y % 4) * 4 + (x % 4)] ?? 0.5;
            if (light <= threshold * 0.55) continue;
            pen.fillStyle = light - 0.5 > threshold * 0.5 ? "#f5f5f7" : tint;
            pen.globalAlpha = light > threshold ? 0.95 : 0.45;
            pen.fillRect(x * cell, y * cell, cell - 1, cell - 1);
          }
        }

        const edge = 48;
        const pad = 48;
        pen.globalAlpha = 0.84;
        pen.fillStyle = "#0a0a0c";
        pen.beginPath();
        const panelHeight = height - edge * 2 - (footer ? 56 : 0);
        if (pen.roundRect) pen.roundRect(edge, edge, width - edge * 2, panelHeight, 28);
        else pen.rect(edge, edge, width - edge * 2, panelHeight);
        pen.fill();
        pen.globalAlpha = 0.16;
        pen.strokeStyle = "#ffffff";
        pen.lineWidth = 2;
        pen.stroke();
        pen.globalAlpha = 1;

        const left = edge + pad;
        const right = width - edge - pad;
        const inner = right - left;
        const stacked = format !== "wide";
        const column = stacked ? inner : inner * 0.52;

        pen.textBaseline = "alphabetic";
        pen.textAlign = "left";
        pen.fillStyle = "#f5f5f7";
        pen.font = font(36, 600);
        pen.fillText(fit(pen, name, inner), left, edge + pad + 32);
        pen.fillStyle = "#a1a1aa";
        pen.font = font(24);
        if (handle) pen.fillText(fit(pen, handle, inner), left, edge + pad + 68);

        const middle = stacked ? edge + 250 : edge + 196;
        pen.fillText(fit(pen, caption, column), left, middle);
        pen.fillStyle = "#f5f5f7";
        let size = stacked ? 190 : 140;
        pen.font = font(size, 600);
        const wide = pen.measureText(value).width;
        if (wide > column) size *= column / wide;
        pen.font = font(size, 600);
        pen.fillText(value, left, middle + 24 + (stacked ? 150 : 112));

        const bottom = edge + panelHeight - pad;
        const shown = stats.slice(0, 4);
        const share = column / Math.max(1, shown.length);
        shown.forEach((stat, index) => {
          const x = left + index * share;
          pen.fillStyle = "#f5f5f7";
          pen.font = font(30, 600);
          pen.fillText(fit(pen, stat.value, share - 16), x, bottom - 32);
          pen.fillStyle = "#a1a1aa";
          pen.font = font(20);
          pen.fillText(fit(pen, stat.label, share - 16), x, bottom);
        });

        const most = Math.max(0, ...series);
        if (most > 0) {
          const chartLeft = stacked ? left : left + inner * 0.58;
          const chartWidth = right - chartLeft;
          const base = stacked ? bottom - 110 : bottom;
          const tall = stacked ? Math.min(420, base - middle - 230) : base - middle + 24;
          const slot = chartWidth / series.length;
          series.forEach((amount, index) => {
            const bar = Math.max(4, (Math.max(0, amount) / most) * tall);
            pen.fillStyle = amount === most ? tint : "#71717a";
            pen.fillRect(chartLeft + index * slot, base - bar, Math.max(2, slot * 0.68), bar);
          });
        }

        if (footer) {
          pen.font = font(24, 500);
          const text = fit(pen, footer, width - edge * 2 - 40);
          const long = pen.measureText(text).width + 40;
          pen.fillStyle = "#0a0a0c";
          pen.beginPath();
          if (pen.roundRect) pen.roundRect(edge, height - edge - 40, long, 48, 24);
          else pen.rect(edge, height - edge - 40, long, 48);
          pen.fill();
          pen.fillStyle = "#f5f5f7";
          pen.fillText(text, edge + 20, height - edge - 8);
        }
      };

      const schedule = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      };
      schedule();
      void document.fonts?.ready.then(schedule);
      // The accent may come from a theme token.
      const theme = new MutationObserver(schedule);
      theme.observe(document.documentElement, { attributes: true });
      return () => {
        cancelAnimationFrame(frame);
        theme.disconnect();
      };
    });

    const summary = [
      `${name}${handle ? `, ${handle}` : ""}`,
      `${caption}: ${value}`,
      ...stats.slice(0, 4).map((stat) => `${stat.label}: ${stat.value}`),
    ].join(". ");

    return (
      <canvas
        ref={ref}
        role="img"
        aria-label={summary}
        data-slot="share-card"
        width={width}
        height={height}
        className={cn("block h-auto w-full rounded-xl border", className)}
        style={{ color: accent, ...style }}
        {...props}
      />
    );
  }
);
ShareCard.displayName = "ShareCard";

export { ShareCard };
