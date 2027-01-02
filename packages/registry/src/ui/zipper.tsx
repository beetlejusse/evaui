"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ZipperProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "color"> {
  /** Painted on the closed fabric, such as a title. It is cut away as the zipper opens. */
  cover?: React.ReactNode;
  /** How far the zipper is open, from 0 to 100. Pair it with `onValueChange`. */
  value?: number;
  /** How far it is open at first, when uncontrolled. */
  defaultValue?: number;
  /** Called with the new position while the pull moves. */
  onValueChange?: (value: number) => void;
  /** Called with true when the zipper reaches fully open, and false when it reaches fully closed. */
  onOpenChange?: (open: boolean) => void;
  /** Direction the seam runs in. */
  orientation?: "horizontal" | "vertical";
  /**
   * Gauge of the teeth and the slider. For anything between, or a gauge that
   * changes with the screen, set `--zipper-scale` in a class.
   */
  size?: "sm" | "default" | "lg";
  /** CSS color of the fabric. */
  color?: string;
  /** CSS color of the teeth and the slider. */
  teeth?: string;
  /** Lock the pull where it is. */
  disabled?: boolean;
  /** Accessible name of the slider. */
  "aria-label"?: string;
}

const sizeClasses = {
  sm: "[--zipper-scale:0.8]",
  default: "[--zipper-scale:1]",
  lg: "[--zipper-scale:1.6]",
} as const;

/*
 * Sizes of the hardware, in units of `--zipper-scale` pixels. The seam is
 * drawn along x whatever the orientation: "along" runs from the open end to
 * the closed one, "across" is 0 on the seam and negative on the first side.
 */

/** From an end of the box to the middle of the slider at that end. */
const MARGIN = 26;
/** From one tooth to the next, which sits on the other side. */
const PITCH = 4.3;
/** The cloth starts this far from the line where the teeth meet. */
const CLOTH = 7;
/** Width of the woven tape between the teeth and the hem. */
const TAPE = 13;
/** How far the fabric parts at the open end, as a share of the size across. */
const SPREAD = 1.25;
/** Points along each edge of the opening. */
const SAMPLES = 56;

type Point = readonly [along: number, across: number];
type Rgb = readonly [number, number, number];
/** A shade of a color: -1 is its deepest shadow, 1 its brightest highlight. */
type Shade = readonly [offset: number, value: number];

const clamp = (value: number) => (Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0);

const stateOf = (value: number) => (value <= 0 ? "closed" : value >= 100 ? "open" : "partial");

const valueText = (value: number) =>
  value <= 0 ? "Closed" : value >= 100 ? "Open" : `${Math.round(value)}% open`;

/**
 * Half the opening, as a share of the size across, at `t` of the way from the
 * slider (0) to the start of the seam (1). A plain V while the zipper is
 * nearly shut, and a full belly once there is slack in the fabric.
 */
function partedAt(t: number, zip: number) {
  const slack = Math.min(1, zip * 1.25);
  return SPREAD * zip * (t <= 1 ? t * (1 + slack * (1 - t)) : 1 + (1 - slack) * (t - 1));
}

/** The fabric before the first measurement, for the server and the first paint. */
function firstShape(zip: number, vertical: boolean) {
  if (zip <= 0) return undefined;
  const at = (t: number, sign: "+" | "-") => {
    const along = `calc((1 - ${t.toFixed(3)}) * (${MARGIN}px * var(--zipper-scale) + ${zip.toFixed(4)} * (100% - ${MARGIN * 2}px * var(--zipper-scale))))`;
    const across = `calc(50% ${sign} ${(partedAt(t, zip) * 100).toFixed(2)}%)`;
    return vertical ? `${across} ${along}` : `${along} ${across}`;
  };
  const ts = Array.from({ length: 25 }, (_, index) => index / 24);
  return `polygon(${[
    "0% 0%",
    vertical ? "0% 100%" : "100% 0%",
    "100% 100%",
    vertical ? "100% 0%" : "0% 100%",
    ...[...ts].reverse().map((t) => at(t, "+")),
    ...ts.map((t) => at(t, "-")),
  ].join(", ")})`;
}

/** The same small irregularity for the same tooth, every time. */
function noise(seed: number) {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return ((h >>> 0) / 0xffffffff) * 2 - 1;
}

function tone([r, g, b]: Rgb, value: number, alpha = 1) {
  const amount = Math.min(1, Math.abs(value));
  const mix = (channel: number) =>
    Math.round(
      value >= 0
        ? channel + (255 - channel) * amount * 0.96
        : channel * (1 - amount) + channel * 0.1 * amount
    );
  return `rgb(${mix(r)} ${mix(g)} ${mix(b)} / ${alpha})`;
}

function ramp(gradient: CanvasGradient, color: Rgb, shades: readonly Shade[]) {
  for (const [offset, value] of shades) gradient.addColorStop(offset, tone(color, value));
  return gradient;
}

/** A gradient that runs from the lit side of a shape of this radius to the other. */
function towardLight(ctx: CanvasRenderingContext2D, light: Point, radius: number, x = 0, y = 0) {
  return ctx.createLinearGradient(
    x + light[0] * radius,
    y + light[1] * radius,
    x - light[0] * radius,
    y - light[1] * radius
  );
}

interface Sprite {
  image: HTMLCanvasElement;
  /** Half its width and height, in units. */
  half: number;
}

/** Draws once, at the size of the screen's own pixels, to be stamped many times. */
function sprite(half: number, scale: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const image = document.createElement("canvas");
  image.width = image.height = Math.max(1, Math.ceil(half * 2 * scale));
  const ctx = image.getContext("2d");
  if (ctx) {
    ctx.scale(scale, scale);
    ctx.translate(half, half);
    draw(ctx);
  }
  return { image, half } satisfies Sprite;
}

/** The soft shadow of a shape, without the shape. */
function shadowOf(half: number, scale: number, path: Path2D, blur: number, alpha: number) {
  return sprite(half, scale, (ctx) => {
    // The shape is drawn out of sight and only its shadow lands in the picture.
    const away = half * 4;
    ctx.shadowColor = `rgb(0 0 0 / ${alpha})`;
    ctx.shadowBlur = blur * scale;
    ctx.shadowOffsetX = away * scale;
    ctx.translate(-away, 0);
    ctx.fill(path, "evenodd");
  });
}

/** One tooth, clamped to the tape at one end and rounded at the other. */
function drawTooth(ctx: CanvasRenderingContext2D, metal: Rgb, side: -1 | 1, light: Point) {
  // Drawn hanging from the first side; the other side is turned over.
  const facing = (-side * light[1] + 1) / 2;
  const away = [-0.75, -0.35, 0.3, 0.08, -0.34, 0.02, 0.72, 0.94, 0.05, -0.85];
  const toward = [-0.8, -0.45, 0.16, 0.04, -0.36, -0.05, 0.3, 0.9, 1, 0.4];
  const offsets = [0, 0.1, 0.22, 0.34, 0.5, 0.62, 0.72, 0.82, 0.9, 1];
  ctx.scale(1, -side);
  const path = new Path2D();
  path.roundRect(-2.15, -11, 4.3, 5.4, [1.6, 1.6, 0.8, 0.8]);
  path.roundRect(-1.85, -7.5, 3.7, 11.9, [0.4, 0.4, 1.8, 1.8]);

  // The wall under the face, on the side away from the light.
  ctx.save();
  ctx.translate(-light[0] * 1.1, side * light[1] * 0.9);
  ctx.fillStyle = tone(metal, -0.86);
  ctx.fill(path);
  ctx.restore();

  ctx.fillStyle = ramp(
    ctx.createLinearGradient(0, -11, 0, 4.4),
    metal,
    offsets.map((offset, index) => {
      const a = away[index] ?? 0;
      return [offset, a + ((toward[index] ?? 0) - a) * facing] as const;
    })
  );
  ctx.fill(path);

  // Light catches one long edge; the other turns away.
  ctx.save();
  ctx.clip(path);
  const lit = light[0] < 0 ? -1 : 1;
  ctx.fillStyle = "rgb(255 255 255 / 0.5)";
  ctx.fillRect(lit < 0 ? -1.85 : 1.35, -6.5, 0.5, 10);
  ctx.fillStyle = "rgb(0 0 0 / 0.42)";
  ctx.fillRect(lit < 0 ? 0.95 : -1.85, -11, 0.9, 16);
  // The dimple the next tooth's bump sits in.
  ctx.fillStyle = "rgb(0 0 0 / 0.3)";
  ctx.beginPath();
  ctx.ellipse(0, -2.4, 0.95, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function sliderPath(inset = 0) {
  const path = new Path2D();
  const i = inset;
  path.moveTo(-18 + i, -8);
  path.quadraticCurveTo(-18 + i, -15.5 + i, -10, -15.5 + i);
  path.bezierCurveTo(-1, -15.5 + i, 4, -11.8 + i, 12, -11.2 + i);
  path.quadraticCurveTo(17 - i, -10.8 + i, 17 - i, -6.5);
  path.lineTo(17 - i, 6.5);
  path.quadraticCurveTo(17 - i, 10.8 - i, 12, 11.2 - i);
  path.bezierCurveTo(4, 11.8 - i, -1, 15.5 - i, -10, 15.5 - i);
  path.quadraticCurveTo(-18 + i, 15.5 - i, -18 + i, 8);
  path.quadraticCurveTo(-15.2 + i, 0, -18 + i, -8);
  path.closePath();
  return path;
}

/** Polished metal: a bright sky, a dark horizon, and light coming back off the ground. */
const polished: readonly Shade[] = [
  [0, 0.95],
  [0.14, 0.62],
  [0.32, 0.18],
  [0.45, -0.12],
  [0.52, -0.5],
  [0.56, -0.34],
  [0.62, 0.3],
  [0.78, 0.08],
  [0.9, -0.3],
  [1, -0.6],
];

function drawSlider(ctx: CanvasRenderingContext2D, metal: Rgb, light: Point) {
  const body = sliderPath();
  for (let depth = 2.6; depth > 0; depth -= 0.4) {
    ctx.save();
    ctx.translate(-light[0] * depth, -light[1] * depth);
    ctx.fillStyle = tone(metal, -0.9 + (2.6 - depth) * 0.1);
    ctx.fill(body);
    ctx.restore();
  }
  ctx.fillStyle = ramp(towardLight(ctx, light, 17), metal, polished);
  ctx.fill(body);

  // The bevel around the face: lit where it turns up, dark where it turns down.
  ctx.save();
  ctx.clip(body);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgb(255 255 255 / 0.75)";
  ctx.translate(-light[0] * 0.8, -light[1] * 0.8);
  ctx.stroke(body);
  ctx.translate(light[0] * 1.6, light[1] * 1.6);
  ctx.strokeStyle = "rgb(0 0 0 / 0.5)";
  ctx.stroke(body);
  ctx.restore();

  // The raised plate the bridge stands on.
  const plate = sliderPath(3.4);
  ctx.save();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = "rgb(0 0 0 / 0.4)";
  ctx.stroke(plate);
  ctx.fillStyle = ramp(towardLight(ctx, light, 14), metal, [
    [0, 0.5],
    [0.25, 0.66],
    [0.5, 0.2],
    [0.75, -0.08],
    [1, -0.34],
  ]);
  ctx.fill(plate);
  ctx.clip(plate);
  ctx.translate(-light[0] * 0.5, -light[1] * 0.5);
  ctx.strokeStyle = "rgb(255 255 255 / 0.6)";
  ctx.lineWidth = 0.8;
  ctx.stroke(plate);
  // Fine lines left by the polishing wheel.
  ctx.lineWidth = 0.16;
  for (let line = 0; line < 46; line++) {
    ctx.strokeStyle = noise(line * 7) > 0 ? "rgb(255 255 255 / 0.16)" : "rgb(0 0 0 / 0.1)";
    const y = noise(line) * 13;
    ctx.beginPath();
    ctx.moveTo(-18, y);
    ctx.lineTo(17, y + noise(line * 3) * 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

/** A round patch of a color that fades to nothing. */
function glow(ctx: CanvasRenderingContext2D, radius: number, color: string, alpha: number) {
  const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  for (const [offset, share] of [
    [0, 1],
    [0.25, 0.78],
    [0.5, 0.36],
    [0.75, 0.09],
    [1, 0],
  ] as const)
    soft.addColorStop(offset, `rgb(${color} / ${alpha * share})`);
  ctx.fillStyle = soft;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
}

/** The bridge over the slider that holds the pull. */
function drawBridge(ctx: CanvasRenderingContext2D, metal: Rgb, light: Point) {
  const path = new Path2D();
  path.roundRect(-10.5, -3.3, 21.5, 6.6, 3.2);
  ctx.save();
  ctx.shadowColor = "rgb(0 0 0 / 0.6)";
  ctx.shadowBlur = 3 * ctx.getTransform().a;
  ctx.shadowOffsetX = -light[0] * 1.8 * ctx.getTransform().a;
  ctx.shadowOffsetY = -light[1] * 1.8 * ctx.getTransform().a;
  ctx.fillStyle = tone(metal, -0.5);
  ctx.fill(path);
  ctx.restore();
  ctx.fillStyle = ramp(towardLight(ctx, light, 4), metal, [
    [0, 0.35],
    [0.2, 0.98],
    [0.42, 0.42],
    [0.62, -0.18],
    [0.8, -0.5],
    [1, -0.1],
  ]);
  ctx.fill(path);
  // It arches: the ends fall away from the light in the middle.
  const arch = ctx.createLinearGradient(-10.5, 0, 11, 0);
  arch.addColorStop(0, "rgb(0 0 0 / 0.6)");
  arch.addColorStop(0.24, "rgb(0 0 0 / 0)");
  arch.addColorStop(0.42, "rgb(255 255 255 / 0.35)");
  arch.addColorStop(0.6, "rgb(0 0 0 / 0)");
  arch.addColorStop(1, "rgb(0 0 0 / 0.65)");
  ctx.fillStyle = arch;
  ctx.fill(path);
}

/** The pull, hanging down from its pivot. */
function pullPath() {
  const path = new Path2D();
  path.moveTo(-6.4, -2.6);
  path.quadraticCurveTo(-6.4, -6.4, -2.6, -6.4);
  path.lineTo(2.6, -6.4);
  path.quadraticCurveTo(6.4, -6.4, 6.4, -2.6);
  path.lineTo(6.4, 5);
  path.bezierCurveTo(6.4, 9.5, 4.9, 10.5, 5.2, 14);
  path.lineTo(7.4, 38);
  path.bezierCurveTo(7.9, 48.5, -7.9, 48.5, -7.4, 38);
  path.lineTo(-5.2, 14);
  path.bezierCurveTo(-4.9, 10.5, -6.4, 9.5, -6.4, 5);
  path.closePath();
  // The eye the bridge runs through, and the hole at the bottom.
  path.roundRect(-3.7, -3.8, 7.4, 8.4, 2.2);
  path.roundRect(-2.7, 32, 5.4, 9.4, 2.7);
  return path;
}

function drawPull(ctx: CanvasRenderingContext2D, metal: Rgb, light: Point) {
  const path = pullPath();
  for (let depth = 1.8; depth > 0; depth -= 0.3) {
    ctx.save();
    ctx.translate(-light[0] * depth, -light[1] * depth);
    ctx.fillStyle = tone(metal, -0.88 + (1.8 - depth) * 0.12);
    ctx.fill(path, "evenodd");
    ctx.restore();
  }
  ctx.fillStyle = ramp(ctx.createLinearGradient(-9, -8, 11, 46), metal, [
    [0, 0.8],
    [0.16, 0.3],
    [0.27, -0.24],
    [0.31, -0.42],
    [0.35, 0.36],
    [0.52, 0.74],
    [0.66, 0.24],
    [0.78, -0.1],
    [0.84, 0.28],
    [1, -0.4],
  ]);
  ctx.fill(path, "evenodd");
  ctx.save();
  ctx.clip(path, "evenodd");
  ctx.lineWidth = 1.5;
  ctx.translate(-light[0] * 0.6, -light[1] * 0.6);
  ctx.strokeStyle = "rgb(255 255 255 / 0.8)";
  ctx.stroke(path);
  ctx.translate(light[0] * 1.2, light[1] * 1.2);
  ctx.strokeStyle = "rgb(0 0 0 / 0.45)";
  ctx.stroke(path);
  ctx.restore();
  // Ridges for the thumb.
  for (let ridge = 0; ridge < 5; ridge++) {
    const y = 16 + ridge * 3;
    const half = 3.3 + ridge * 0.22;
    ctx.lineCap = "round";
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = "rgb(0 0 0 / 0.42)";
    ctx.beginPath();
    ctx.moveTo(-half, y);
    ctx.lineTo(half, y);
    ctx.stroke();
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = "rgb(255 255 255 / 0.7)";
    ctx.beginPath();
    ctx.moveTo(-half, y + 0.95);
    ctx.lineTo(half, y + 0.95);
    ctx.stroke();
  }
}

/** From the seam to the folded edge of the fabric, and on to the stitches. */
const HEM = CLOTH + TAPE;
const STITCH = HEM + 6.5;

/**
 * One tooth's length of everything beside the teeth: the cord they are clamped
 * to, the woven tape, and the hem. Stamped along the seam it bends with it.
 */
function drawSlice(
  ctx: CanvasRenderingContext2D,
  fabric: Rgb,
  side: -1 | 1,
  light: Point,
  stitched: boolean
) {
  // Which way this flap leans once it is free: toward the light, or away.
  const lean = -side * light[1];
  const long = PITCH * 2;
  // Wider than its share, so that a bend never opens a gap between two.
  const x = -long * 0.62;
  const width = long * 1.24;
  const band = (from: number, to: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, from, width, to - from);
  };
  ctx.scale(1, side);

  band(CLOTH, HEM + 0.6, tone(fabric, -0.34));
  // The weave: ribs across the tape, four to a tooth.
  for (let rib = 0; rib < 5; rib++) {
    const at = x + rib * (long / 4);
    ctx.fillStyle = "rgb(0 0 0 / 0.3)";
    ctx.fillRect(at, CLOTH, long * 0.1, TAPE);
    ctx.fillStyle = "rgb(255 255 255 / 0.13)";
    ctx.fillRect(at + long * 0.12, CLOTH, long * 0.06, TAPE);
  }
  band(CLOTH + 5.2, CLOTH + 6, "rgb(0 0 0 / 0.26)");
  band(CLOTH + 6, CLOTH + 6.6, "rgb(255 255 255 / 0.13)");
  // The hem stands above the tape and shades it.
  const shade = ctx.createLinearGradient(0, HEM, 0, HEM - 7);
  shade.addColorStop(0, `rgb(0 0 0 / ${lean < 0 ? 0.62 : 0.34})`);
  shade.addColorStop(1, "rgb(0 0 0 / 0)");
  ctx.fillStyle = shade;
  ctx.fillRect(x, HEM - 7, width, 7);
  // The folded edge of the fabric, round enough to catch the light.
  const fold = ctx.createLinearGradient(0, HEM - 0.2, 0, HEM + 2);
  fold.addColorStop(0, tone(fabric, lean < 0 ? -0.3 : 0.1));
  fold.addColorStop(0.45, tone(fabric, lean < 0 ? 0.1 : 0.34));
  fold.addColorStop(1, tone(fabric, 0, 0));
  ctx.fillStyle = fold;
  ctx.fillRect(x, HEM - 0.2, width, 2.2);

  // The cord, wound with thread.
  const cord = ctx.createLinearGradient(0, CLOTH - 1, 0, CLOTH + 2.4);
  cord.addColorStop(0, tone(fabric, -0.8));
  cord.addColorStop(0.45, tone(fabric, -0.2));
  cord.addColorStop(1, tone(fabric, -0.75));
  ctx.fillStyle = cord;
  ctx.fillRect(x, CLOTH - 1, width, 3.4);
  ctx.strokeStyle = "rgb(0 0 0 / 0.4)";
  ctx.lineWidth = 0.4;
  for (let turn = 0; turn < 6; turn++) {
    const at = x + turn * (long / 5);
    ctx.beginPath();
    ctx.moveTo(at, CLOTH - 1);
    ctx.lineTo(at + 1, CLOTH + 2.4);
    ctx.stroke();
  }

  if (!stitched) return;
  // A stitch lies in the dent it pulls into the cloth.
  const thread = (offset: number, wide: number, reach: number, color: string) => {
    ctx.lineCap = "round";
    ctx.lineWidth = wide;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(-reach, STITCH + offset);
    ctx.lineTo(reach, STITCH + offset);
    ctx.stroke();
  };
  const down = lean < 0 ? -1 : 1;
  thread(0.5 * down, 3, 2.7, "rgb(0 0 0 / 0.14)");
  thread(0.8 * down, 1.8, 2.5, "rgb(0 0 0 / 0.3)");
  thread(0, 1.5, 2.3, tone(fabric, 0.4));
  thread(-0.35 * down, 0.5, 2.1, tone(fabric, 0.8));
}

interface Art {
  key: string;
  metal: Rgb;
  fabric: Rgb;
  /** Toward the light, in the seam's own directions. */
  light: Point;
  /** Teeth of the first and the second side, each with its silhouette for shading. */
  teeth: readonly { face: Sprite; dark: Sprite; bright: Sprite }[];
  slider: Sprite;
  sliderShadow: Sprite;
  bridge: Sprite;
  pull: Sprite;
  pullShadow: Sprite;
  /** For each side: the slice with its stitch, and without. */
  slices: readonly (readonly [Sprite, Sprite])[];
  /** Soft light and shade where the fabric rolls back, for each side. */
  rolls: readonly Sprite[];
  /** A soft dent in the fabric beside its own rise. */
  gather: Sprite;
}

function makeArt(
  key: string,
  metal: Rgb,
  fabric: Rgb,
  scale: number,
  light: Point,
  worldLight: Point
): Art {
  const silhouette = (side: -1 | 1, fill: string) =>
    sprite(14, scale, (ctx) => {
      drawTooth(ctx, metal, side, light);
      ctx.globalCompositeOperation = "source-in";
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    });
  return {
    key,
    metal,
    fabric,
    light,
    teeth: ([-1, 1] as const).map((side) => ({
      face: sprite(14, scale, (ctx) => drawTooth(ctx, metal, side, light)),
      dark: silhouette(side, tone(metal, -0.95)),
      bright: silhouette(side, "white"),
    })),
    slider: sprite(24, scale, (ctx) => drawSlider(ctx, metal, light)),
    sliderShadow: shadowOf(40, scale, sliderPath(), 10, 0.62),
    bridge: sprite(18, scale, (ctx) => drawBridge(ctx, metal, light)),
    pull: sprite(52, scale, (ctx) => drawPull(ctx, metal, worldLight)),
    pullShadow: shadowOf(62, scale, pullPath(), 5, 0.55),
    slices: ([-1, 1] as const).map(
      (side) =>
        [
          sprite(30, scale, (ctx) => drawSlice(ctx, fabric, side, light, true)),
          sprite(30, scale, (ctx) => drawSlice(ctx, fabric, side, light, false)),
        ] as const
    ),
    rolls: ([-1, 1] as const).map((side) =>
      sprite(48, 2, (ctx) => {
        const lean = -side * light[1];
        glow(ctx, 48, lean < 0 ? "0 0 0" : "255 255 255", lean < 0 ? 0.13 : 0.09);
      })
    ),
    gather: sprite(16, 4, (ctx) => {
      for (const [x, color] of [
        [-4.5, "0 0 0"],
        [4.5, "255 255 255"],
      ] as const) {
        ctx.save();
        ctx.translate(x, 0);
        ctx.scale(0.55, 1.3);
        glow(ctx, 11, color, 0.2);
        ctx.restore();
      }
    }),
  };
}

/** One side of the zipper as a line, from its fixed end to where it leaves the box. */
interface Edge {
  points: Point[];
  /** Unit vector from each point into the fabric. */
  normals: Point[];
  /** Distance along the line to each point. */
  lengths: number[];
}

function edgeOf(
  side: -1 | 1,
  slider: number,
  zip: number,
  length: number,
  breadth: number,
  u: number
) {
  const run = Math.max(1, slider - MARGIN * u);
  const points: Point[] = [
    [length + 4 * u, 0],
    [slider, 0],
  ];
  const reach = slider + 14 * u;
  for (let index = 1; index <= SAMPLES; index++) {
    // Closer together near the slider, where the line bends most.
    const behind = reach * (index / SAMPLES) ** 1.4;
    const eased = 1 - Math.exp(-behind / (34 * u));
    const mouth = 3.6 * u * (1 - Math.exp(-((behind / (13 * u)) ** 2)));
    points.push([slider - behind, side * (partedAt(behind / run, zip) * breadth * eased + mouth)]);
  }
  const normals = points.map((_, index): Point => {
    const [ax, ay] = points[Math.max(0, index - 1)] as Point;
    const [bx, by] = points[Math.min(points.length - 1, index + 1)] as Point;
    const size = Math.hypot(bx - ax, by - ay) || 1;
    return [(side * (by - ay)) / size, (-side * (bx - ax)) / size];
  });
  const lengths = [0];
  for (let index = 1; index < points.length; index++) {
    const [ax, ay] = points[index - 1] as Point;
    const [bx, by] = points[index] as Point;
    lengths.push((lengths[index - 1] as number) + Math.hypot(bx - ax, by - ay));
  }
  return { points, normals, lengths } satisfies Edge;
}

/** Visits the line at even steps, with the angle the cloth is turned to there. */
function walk(
  { points, normals, lengths }: Edge,
  step: number,
  visit: (x: number, y: number, turn: number, index: number) => void,
  stride = 1,
  start = 1
) {
  const side = (normals[0] as Point)[1] < 0 ? -1 : 1;
  const end = lengths.at(-1) as number;
  let at = 1;
  for (let index = start; index * step < end; index += stride) {
    const distance = index * step;
    while (at < lengths.length - 1 && (lengths[at] as number) < distance) at++;
    const before = lengths[at - 1] as number;
    const part = (distance - before) / ((lengths[at] as number) - before || 1);
    const between = ([ax, ay]: Point, [bx, by]: Point) =>
      [ax + (bx - ax) * part, ay + (by - ay) * part] as const;
    const [x, y] = between(points[at - 1] as Point, points[at] as Point);
    const [nx, ny] = between(normals[at - 1] as Point, normals[at] as Point);
    visit(x, y, Math.atan2(nx, side * ny) * -side, index);
  }
}

interface Scene {
  length: number;
  breadth: number;
  /** Pixels per unit of hardware. */
  u: number;
  ratio: number;
  vertical: boolean;
}

/** Corners of the opening, from the open end to the slider and back. */
function openingOf(edges: readonly [Edge, Edge], slider: number, u: number) {
  const trace = ({ points, normals }: Edge) =>
    points.slice(1).map(([x, y], index): Point => {
      const [nx, ny] = normals[index + 1] as Point;
      const offset = CLOTH * u * (1 - Math.exp(-(slider - x) / (6 * u)));
      return [x + nx * offset, y + ny * offset];
    });
  return [...trace(edges[1]).reverse(), ...trace(edges[0])];
}

function render(
  ctx: CanvasRenderingContext2D,
  shade: CanvasRenderingContext2D,
  art: Art,
  { length, breadth, u, ratio, vertical }: Scene,
  zip: number,
  slider: number,
  edges: readonly [Edge, Edge],
  opening: Point[],
  swing: number
) {
  const { light, fabric, metal, gather } = art;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  // Into the seam's own directions.
  if (vertical) {
    ctx.translate(breadth / 2, 0);
    ctx.rotate(Math.PI / 2);
  } else ctx.translate(0, breadth / 2);

  const stamp = (image: Sprite, x: number, y: number, angle = 0) => {
    const size = image.half * 2 * u;
    if (!angle) {
      ctx.drawImage(image.image, x - size / 2, y - size / 2, size, size);
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(image.image, -size / 2, -size / 2, size, size);
    ctx.restore();
  };

  const offstage = (x: number, y: number) => x < -30 * u || Math.abs(y) > breadth / 2 + 30 * u;

  const drop = (distance: number): Point => [-light[0] * distance * u, -light[1] * distance * u];

  // The fabric stands above what is under it, and shades it from the light.
  if (zip > 0) {
    const hole = new Path2D();
    for (const [index, [x, y]] of opening.entries())
      if (index) hole.lineTo(x, y);
      else hole.moveTo(x, y);
    hole.closePath();
    // The two flaps. Past the open end there is no cloth, so no shadow comes from there.
    const cloth = new Path2D();
    const past = -400 * u;
    cloth.moveTo(past, (opening[0] as Point)[1]);
    for (const [x, y] of opening) cloth.lineTo(x, y);
    cloth.lineTo(past, (opening.at(-1) as Point)[1]);
    cloth.closePath();
    cloth.rect(past / 2, -breadth, length - past, breadth * 2);
    // Something this soft needs few pixels: a quarter of the size costs a sixteenth.
    const small = shade.canvas;
    const coarse = 0.25;
    const across = vertical ? breadth : length;
    const down = vertical ? length : breadth;
    small.width = Math.ceil(across * coarse);
    small.height = Math.ceil(down * coarse);
    shade.setTransform(coarse, 0, 0, coarse, 0, 0);
    if (vertical) {
      shade.translate(breadth / 2, 0);
      shade.rotate(Math.PI / 2);
    } else shade.translate(0, breadth / 2);
    for (const [blur, distance, alpha] of [
      [34, 11, 0.5],
      [9, 4, 0.42],
    ] as const) {
      // Shadows ignore the drawing's own scale and rotation.
      const [dx, dy] = drop(distance);
      shade.shadowBlur = blur * u * coarse;
      shade.shadowOffsetX = (vertical ? -dy : dx) * coarse;
      shade.shadowOffsetY = (vertical ? dx : dy) * coarse;
      shade.shadowColor = `rgb(0 0 0 / ${alpha})`;
      shade.fill(cloth, "evenodd");
    }
    ctx.save();
    ctx.clip(hole);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.drawImage(small, 0, 0, across, down);
    ctx.restore();
  }

  for (const [row, edge] of edges.entries()) {
    const side = row ? 1 : -1;
    // How far a point beside the seam ends up from the middle of the box.
    const reach = (y: number, turn: number, offset: number) =>
      Math.abs(y) + Math.cos(turn) * offset * u;

    walk(edge, 24 * u, (x, y, turn, index) => {
      if (x > slider || x < -40 * u || Math.abs(y) > breadth) return;
      const away = Math.min(1, (slider - x) / (60 * u));
      ctx.globalAlpha = away;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(turn);
      stamp(art.rolls[row] as Sprite, 0, side * (HEM + 14) * u, noise(index));
      ctx.restore();
    });
    // Sewing gathers the cloth a little all the way along.
    walk(edge, 27 * u, (x, y, turn, index) => {
      if (offstage(x, y) || reach(y, turn, STITCH) < STITCH * u) return;
      const size = 1 + noise(index * 13 + side) * 0.35;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(turn);
      ctx.translate(0, side * (HEM + 15) * u);
      ctx.rotate(noise(index * 5 + side) * 0.3);
      ctx.scale(u, u);
      ctx.globalAlpha = 0.5 + noise(index * 3 + side) * 0.35;
      ctx.drawImage(gather.image, -13, -20 * size, 26, 40 * size);
      ctx.restore();
    });
    ctx.globalAlpha = 1;

    // The free part first, so the part that is still shut lies over it at the bend.
    const slices = art.slices[row] as Art["slices"][number];
    for (const free of [true, false])
      walk(
        edge,
        PITCH * u,
        (x, y, turn) => {
          if (x < slider !== free || offstage(x, y)) return;
          const clear = reach(y, turn, STITCH) >= (STITCH - 0.2) * u;
          stamp(slices[clear ? 0 : 1], x, y, turn);
        },
        2,
        1 + row
      );
  }

  const stopAt = length - 7.6 * u;
  // Behind the teeth that are locked together there is only dark.
  ctx.fillStyle = tone(metal, -0.97);
  ctx.fillRect(slider - 6 * u, -9 * u, stopAt - slider + 6 * u, 18 * u);
  ctx.fillStyle = tone(fabric, -0.42);
  ctx.fillRect(stopAt, -9 * u, 12 * u, 18 * u);

  // Upright where the zipper is shut, square to the cloth where it is open.
  for (const [row, edge] of edges.entries()) {
    const side = row ? 1 : -1;
    const { face, dark, bright } = art.teeth[row] as Art["teeth"][number];
    walk(
      edge,
      PITCH * u,
      (x, y, turn, index) => {
        if (offstage(x, y) || x > stopAt) return;
        const angle = turn + noise(index) * 0.018;
        stamp(face, x, y, angle);
        // No two teeth meet the light at the same angle, and a turned one loses it.
        const shade =
          noise(index * 31) * 0.13 +
          Math.sin(x / (46 * u)) * 0.1 -
          Math.min(0.2, Math.abs(turn) * 0.24) * (turn * light[0] * -side > 0 ? -0.5 : 1);
        ctx.globalAlpha = Math.min(0.6, Math.abs(shade));
        stamp(shade < 0 ? dark : bright, x, y, angle);
        ctx.globalAlpha = 1;
      },
      2,
      1 + row
    );
  }

  // The stop at the closed end.
  ctx.save();
  ctx.translate(stopAt, 0);
  ctx.scale(u, u);
  const stop = new Path2D();
  stop.roundRect(-2.8, -10, 6.4, 20, 1.8);
  ctx.translate(-light[0] * 1.2, -light[1] * 1.2);
  ctx.fillStyle = tone(metal, -0.86);
  ctx.fill(stop);
  ctx.translate(light[0] * 1.2, light[1] * 1.2);
  ctx.fillStyle = ramp(towardLight(ctx, light, 10), metal, polished);
  ctx.fill(stop);
  ctx.restore();

  const [sx, sy] = drop(5);
  stamp(art.sliderShadow, slider + sx, sy);
  stamp(art.slider, slider, 0);
  const hang = swing + (vertical ? -Math.PI / 2 : 0);
  const [px, py] = drop(4.5);
  stamp(art.pullShadow, slider + px, py, hang);
  stamp(art.pull, slider, 0, hang);
  stamp(art.bridge, slider, 0);
}

const texture = (width: number, height: number, filter: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">${filter}</filter><rect width="100%" height="100%" filter="url(#f)"/></svg>`
  )}`;

/** Every channel becomes the red one, stretched around the middle grey. */
const grey = (contrast: number, alpha: string) => {
  const row = `${contrast} 0 0 0 ${((1 - contrast) / 2).toFixed(3)} `;
  return `<feColorMatrix values="${row.repeat(3)}${alpha}"/>`;
};

/** Cloth lying on something: broad, shallow creases lit from the top left. */
const creases = texture(
  900,
  600,
  `<feTurbulence type="fractalNoise" baseFrequency=".0035 .008" numOctaves="2" seed="11" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0"/><feGaussianBlur stdDeviation="5"/><feDiffuseLighting surfaceScale="34" diffuseConstant=".61" lighting-color="#fff"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feGaussianBlur stdDeviation="7"/>${grey(0.72, "0 0 0 0 1")}`
);

/** The unevenness of the yarn. */
const yarn = texture(
  180,
  180,
  `<feTurbulence type="fractalNoise" baseFrequency=".55 .8" numOctaves="2" seed="4" stitchTiles="stitch"/>${grey(1.05, "0 0 0 0 1")}`
);

const twill =
  "repeating-linear-gradient(118deg, rgb(255 255 255 / 0.09) 0 1px, rgb(0 0 0 / 0.1) 1px 2px, transparent 2px 3px)";

const cloth = (images: readonly [yarn: string, creases: string]) =>
  [twill, ...images.map((image) => `url("${image}")`)].join(", ");

let baked: Promise<string> | undefined;

/**
 * The cloth as plain pictures. A browser works an SVG filter out again each
 * time the cloth is cut, which is far too slow to do while it is dragged.
 * Done once, and shared by every zipper on the page.
 */
function bakeCloth() {
  const bake = async (source: string, width: number, height: number, scale: number) => {
    const image = new Image(width, height);
    image.src = source;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.92);
  };
  baked ??= Promise.all([bake(yarn, 180, 180, 2), bake(creases, 900, 600, 0.5)]).then(cloth);
  return baked;
}

/** The light every shadow agrees on: high, and a little to the left. */
const LIGHT = [-0.45, -0.893] as const;
/** Stiffness and damping of the pull as it swings from the bridge. */
const SWING = 210;
const REST = 6;

/**
 * A cover that unzips to show what is underneath.
 *
 * A metal zipper runs through the middle of the component, with teeth that
 * lock into each other, woven tape, and a pull that swings from its slider.
 * Dragging the pull parts the fabric behind it in a tapered opening, and the
 * pull stays where it is let go. The `children` are underneath; `cover` is
 * painted on the fabric.
 *
 * A real range input holds the position, so it works with touch and screen
 * readers and moves with the arrow keys (2%), Shift or Page Up and Down (10%),
 * Home, and End. Keys glide; a drag follows the hand. Only the pull takes the
 * pointer: the fabric blocks whatever it still covers, and links and buttons
 * in the part that shows can be used at any position. The children are always
 * readable by assistive technology, so do not hide anything secret under it.
 *
 * The hardware is drawn on a canvas from the two colors, which may be CSS
 * variables and follow the theme. Moving the pull never re-renders, and
 * nothing is drawn while it rests. Mirrored in right-to-left layouts. Under
 * reduced motion the keys jump without a glide and the pull does not swing.
 */
const Zipper = React.forwardRef<HTMLDivElement, ZipperProps>(
  (
    {
      className,
      style,
      children,
      cover,
      value: valueProp,
      defaultValue = 0,
      onValueChange,
      onOpenChange,
      orientation = "horizontal",
      size = "default",
      color = "var(--primary)",
      teeth = "oklch(0.8 0.01 250)",
      disabled = false,
      "aria-label": ariaLabel = "Unzip",
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const stageRef = React.useRef<HTMLDivElement>(null);
    const coverRef = React.useRef<HTMLDivElement>(null);
    const pullRef = React.useRef<HTMLDivElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    const vertical = orientation === "vertical";
    const controlled = valueProp !== undefined;
    // What React renders, once. After that the element is written to directly.
    const [initial] = React.useState(() => clamp(valueProp ?? defaultValue));

    const target = React.useRef(initial);
    const shown = React.useRef(initial);
    const callbacks = React.useRef({ onValueChange, onOpenChange });
    callbacks.current = { onValueChange, onOpenChange };

    const [weave, setWeave] = React.useState(() => cloth([yarn, creases]));
    React.useEffect(() => {
      let current = true;
      const start = () => {
        bakeCloth().then(
          (image) => current && setWeave(image),
          // Without it the cloth looks the same, only slower to cut.
          () => {}
        );
      };
      // Nobody waits for this, so the page may finish loading first.
      const idle = "requestIdleCallback" in window;
      const wait = idle
        ? window.requestIdleCallback(start, { timeout: 3000 })
        : window.setTimeout(start, 400);
      return () => {
        current = false;
        if (idle) window.cancelIdleCallback(wait);
        else window.clearTimeout(wait);
      };
    }, []);

    const scene = React.useRef<Scene | null>(null);
    const art = React.useRef<Art | null>(null);
    /** Where the soft shadow under the fabric is worked out. */
    const shadeRef = React.useRef<CanvasRenderingContext2D | null>(null);
    const motion = React.useRef({ frame: 0, last: 0, slider: 0, speed: 0, angle: 0, spin: 0 });
    /** Set while the pull is held: where the hand took it, and where it was. */
    const held = React.useRef<{ id: number; at: number; from: number } | null>(null);

    const paint = React.useCallback(() => {
      const zip = shown.current / 100;
      // On the pull alone: further up, everything inside would be styled again each frame.
      pullRef.current?.style.setProperty("--zip", zip.toFixed(4));
      const view = scene.current;
      const pieces = art.current;
      const ctx = canvasRef.current?.getContext("2d");
      const fabric = coverRef.current;
      if (!view || !pieces || !ctx || !fabric) return;
      const { length, breadth, u } = view;
      const slider = MARGIN * u + zip * (length - MARGIN * 2 * u);
      const edges = [
        edgeOf(-1, slider, zip, length, breadth, u),
        edgeOf(1, slider, zip, length, breadth, u),
      ] as const;
      const opening = openingOf(edges, slider, u);
      const corner = ([along, across]: Point) => {
        const [x, y] = view.vertical
          ? [breadth / 2 - across, along]
          : [along, breadth / 2 + across];
        return `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      };
      // Just past the cover, or its last row of pixels would keep a hairline of
      // cloth. The two outlines run in opposite directions, which cuts the hole.
      const past = 4;
      const half = breadth / 2 + past;
      fabric.style.clipPath = `polygon(${[
        [-past, -half] as const,
        [length + past, -half] as const,
        [length + past, half] as const,
        [-past, half] as const,
        [-past, -half] as const,
        ...opening,
        opening[0] as Point,
      ]
        .map(corner)
        .join(", ")})`;
      shadeRef.current ??= document.createElement("canvas").getContext("2d");
      if (!shadeRef.current) return;
      render(
        ctx,
        shadeRef.current,
        pieces,
        view,
        zip,
        slider,
        edges,
        opening,
        motion.current.angle
      );
    }, []);

    /** Runs while anything moves, and stops with it. */
    const wake = React.useCallback(() => {
      const state = motion.current;
      if (state.frame) return;
      state.last = 0;
      const step = (now: number) => {
        state.frame = 0;
        const view = scene.current;
        const dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 1 / 60;
        state.last = now;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const left = target.current - shown.current;
        if (held.current || still || Math.abs(left) < 0.05) shown.current = target.current;
        else shown.current += left * (1 - Math.exp(-dt / 0.07));

        if (still || !view) {
          state.angle = 0;
          state.spin = 0;
        } else {
          const travel = view.length - MARGIN * 2 * view.u;
          const slider = (shown.current / 100) * travel;
          const speed = (slider - state.slider) / dt;
          state.slider = slider;
          state.speed += (speed - state.speed) * (1 - Math.exp(-dt / 0.04));
          // The hand leads and the pull points after it. Down is where it hangs.
          const pace = state.speed / (520 * Math.sqrt(view.u));
          const lean = view.vertical ? 0 : Math.atan2(-pace, 1);
          for (let rest = dt; rest > 0; rest -= 0.004) {
            const slice = Math.min(rest, 0.004);
            const kick = view.vertical ? 0 : (lean - state.angle) * SWING;
            const fall = view.vertical ? -Math.sin(state.angle) * SWING : 0;
            state.spin += (kick + fall - state.spin * REST) * slice;
            state.angle += state.spin * slice;
          }
        }
        paint();
        const moving =
          shown.current !== target.current ||
          Math.abs(state.angle) > 0.004 ||
          Math.abs(state.spin) > 0.05 ||
          Math.abs(state.speed) > 1;
        if (moving && !still) state.frame = requestAnimationFrame(step);
        else {
          state.angle = 0;
          state.spin = 0;
          state.speed = 0;
        }
      };
      state.frame = requestAnimationFrame(step);
    }, [paint]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: colors and size are read from the element, so a new one has to be read again
    React.useEffect(() => {
      const root = rootRef.current;
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (!root || !stage || !canvas) return;

      const readColors = () => {
        const swatch = document.createElement("canvas");
        swatch.width = swatch.height = 1;
        const ink = swatch.getContext("2d", { willReadFrequently: true });
        const probe = document.createElement("span");
        probe.style.display = "none";
        root.appendChild(probe);
        const read = (value: string): Rgb => {
          probe.style.color = value;
          if (!ink) return [128, 128, 128];
          ink.fillStyle = getComputedStyle(probe).color;
          ink.fillRect(0, 0, 1, 1);
          const [r = 0, g = 0, b = 0] = ink.getImageData(0, 0, 1, 1).data;
          return [r, g, b];
        };
        const colors = [read("var(--zipper-metal)"), read("var(--zipper-fabric)")] as const;
        probe.remove();
        return colors;
      };

      const refresh = () => {
        const width = stage.offsetWidth;
        const height = stage.offsetHeight;
        if (!width || !height) return;
        const style = getComputedStyle(root);
        const u = Number.parseFloat(style.getPropertyValue("--zipper-scale")) || 1;
        const ratio = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        scene.current = {
          length: vertical ? height : width,
          breadth: vertical ? width : height,
          u,
          ratio,
          vertical,
        };
        const [metal, fabric] = readColors();
        const mirrored = !vertical && style.direction === "rtl";
        const key = [metal, fabric, u, ratio, vertical, mirrored].join();
        if (art.current?.key !== key) {
          // The stage is mirrored as a whole, so the light starts on the other side.
          const world: Point = [mirrored ? -LIGHT[0] : LIGHT[0], LIGHT[1]];
          const light: Point = vertical ? [world[1], -world[0]] : world;
          art.current = makeArt(key, metal, fabric, u * ratio, light, world);
        }
        paint();
        root.dataset.ready = "";
      };

      refresh();
      const sizes = new ResizeObserver(refresh);
      sizes.observe(stage);
      const themes = new MutationObserver(refresh);
      themes.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
      return () => {
        sizes.disconnect();
        themes.disconnect();
        cancelAnimationFrame(motion.current.frame);
        motion.current.frame = 0;
      };
    }, [vertical, paint, color, teeth, size]);

    const moveTo = React.useCallback(
      (next: number) => {
        const root = rootRef.current;
        const input = inputRef.current;
        const before = stateOf(target.current);
        const after = stateOf(next);
        target.current = next;
        if (input) {
          input.value = String(next);
          input.setAttribute("aria-valuetext", valueText(next));
        }
        if (root) root.dataset.state = after;
        if (after !== before && after !== "partial")
          callbacks.current.onOpenChange?.(after === "open");
        wake();
      },
      [wake]
    );

    // A new `value` from the parent.
    React.useEffect(() => {
      if (valueProp === undefined) return;
      const next = clamp(valueProp);
      if (next !== target.current) moveTo(next);
    }, [valueProp, moveTo]);

    /** A change made by the person using it. */
    const commit = (next: number) => {
      const input = inputRef.current;
      if (disabled || next === target.current) {
        if (input) input.value = String(target.current);
        return;
      }
      callbacks.current.onValueChange?.(next);
      // Controlled: hold the old position until the parent answers.
      if (controlled) {
        if (input) input.value = String(target.current);
      } else moveTo(next);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      // Browsers disagree on vertical and right-to-left ranges, so every key
      // is handled here. The pull goes the way the arrow points.
      const more = vertical
        ? ["ArrowDown", "ArrowRight", "PageDown"]
        : [rtl ? "ArrowLeft" : "ArrowRight", "ArrowUp", "PageUp"];
      const less = vertical
        ? ["ArrowUp", "ArrowLeft", "PageUp"]
        : [rtl ? "ArrowRight" : "ArrowLeft", "ArrowDown", "PageDown"];
      const step = event.key.startsWith("Page") || event.shiftKey ? 10 : 2;
      let next: number;
      if (more.includes(event.key)) next = target.current + step;
      else if (less.includes(event.key)) next = target.current - step;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = 100;
      else return;
      event.preventDefault();
      held.current = null;
      if (rootRef.current) rootRef.current.dataset.keys = "";
      commit(clamp(next));
    };

    const release = (event: React.PointerEvent<HTMLDivElement>) => {
      if (held.current?.id !== event.pointerId) return;
      held.current = null;
      delete event.currentTarget.dataset.held;
      wake();
    };

    return (
      <div
        ref={rootRef}
        data-slot="zipper"
        data-orientation={orientation}
        data-state={stateOf(initial)}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "group/zipper relative isolate grid overflow-hidden rounded-xl border bg-card text-card-foreground",
          sizeClasses[size],
          className
        )}
        style={
          {
            "--zipper-fabric": color,
            "--zipper-metal": teeth,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        <div data-slot="zipper-content" className="min-w-0 [grid-area:1/1]">
          {children}
        </div>

        <div
          ref={stageRef}
          className={cn(
            "pointer-events-none absolute inset-0 z-10 [container-type:size]",
            !vertical && "rtl:-scale-x-100"
          )}
        >
          <div
            ref={coverRef}
            data-slot="zipper-cover"
            className="pointer-events-auto absolute inset-0 text-primary-foreground"
            style={{ clipPath: firstShape(initial / 100, vertical) }}
          >
            {/* A layer of its own, so that moving the cut does not paint the cloth again. */}
            <div className="absolute inset-0 will-change-transform">
              {/* The cloth. */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-(--zipper-fabric)"
                style={{
                  backgroundImage: weave,
                  // The creases are one picture, larger than the cloth, so they never repeat.
                  backgroundSize: "auto, 180px 180px, max(118%, 900px) max(118%, 600px)",
                  backgroundPosition: "0 0, 0 0, 50% 50%",
                  backgroundBlendMode: "soft-light, soft-light, hard-light",
                }}
              />
              {/* A plain seam until the first drawing takes its place. */}
              <div
                aria-hidden="true"
                className={cn(
                  "absolute bg-black/70 group-data-[ready]/zipper:hidden",
                  vertical
                    ? "-translate-x-1/2 bottom-0 left-1/2 w-[calc(16px*var(--zipper-scale))]"
                    : "-translate-y-1/2 top-1/2 right-0 h-[calc(16px*var(--zipper-scale))]"
                )}
                style={{
                  [vertical ? "top" : "left"]:
                    `calc(${MARGIN}px * var(--zipper-scale) + ${(initial / 100).toFixed(4)} * (100% - ${MARGIN * 2}px * var(--zipper-scale)))`,
                  backgroundImage: `repeating-linear-gradient(${vertical ? 180 : 90}deg, var(--zipper-metal) 0 3px, transparent 3px 4.3px)`,
                }}
              />
              <div
                className={cn("relative size-full", !vertical && "rtl:-scale-x-100")}
                data-slot="zipper-cover-content"
              >
                {cover}
              </div>
            </div>
          </div>

          {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex cannot take focus */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            data-slot="zipper-hardware"
            className="absolute inset-0 size-full"
          />

          {/* What the hand takes hold of: the slider and the length of its pull. */}
          <div
            ref={pullRef}
            aria-hidden="true"
            data-slot="zipper-pull"
            className={cn(
              "absolute",
              vertical
                ? "-translate-x-1/2 left-1/2 h-[calc(76px*var(--zipper-scale))] w-[max(44px,calc(40px*var(--zipper-scale)))] touch-pan-x"
                : "h-[calc(72px*var(--zipper-scale))] w-[max(44px,calc(48px*var(--zipper-scale)))] touch-pan-y [translate:-50%]",
              !disabled && "pointer-events-auto cursor-grab data-held:cursor-grabbing"
            )}
            style={
              {
                "--zip": (initial / 100).toFixed(4),
                [vertical ? "top" : "left"]:
                  `calc(${vertical ? 4 : MARGIN}px * var(--zipper-scale) + var(--zip) * (100% - ${MARGIN * 2}px * var(--zipper-scale)))`,
                [vertical ? "left" : "top"]: vertical
                  ? undefined
                  : "calc(50% - 22px * var(--zipper-scale))",
              } as React.CSSProperties
            }
            onPointerDown={(event) => {
              if (disabled || event.button !== 0 || held.current) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              event.currentTarget.dataset.held = "";
              delete rootRef.current?.dataset.keys;
              held.current = {
                id: event.pointerId,
                at: vertical ? event.clientY : event.clientX,
                from: target.current,
              };
              // The arrow keys carry on from where the hand leaves it.
              inputRef.current?.focus({ preventScroll: true });
              event.preventDefault();
            }}
            onPointerMove={(event) => {
              const grip = held.current;
              const view = scene.current;
              if (!grip || grip.id !== event.pointerId || !view) return;
              const moved = (vertical ? event.clientY : event.clientX) - grip.at;
              const mirrored =
                !vertical && getComputedStyle(event.currentTarget).direction === "rtl";
              const travel = Math.max(1, view.length - MARGIN * 2 * view.u);
              commit(clamp(grip.from + ((mirrored ? -moved : moved) / travel) * 100));
            }}
            onPointerUp={release}
            onPointerCancel={release}
            onLostPointerCapture={release}
          >
            <span
              className={cn(
                "absolute rounded-[calc(12px*var(--zipper-scale))] ring-ring ring-offset-2 ring-offset-background group-data-[keys]/zipper:ring-2",
                vertical
                  ? "-translate-x-1/2 top-[calc(2px*var(--zipper-scale))] left-1/2 h-[calc(40px*var(--zipper-scale))] w-[calc(36px*var(--zipper-scale))]"
                  : "-translate-x-1/2 top-[calc(4px*var(--zipper-scale))] left-1/2 h-[calc(36px*var(--zipper-scale))] w-[calc(40px*var(--zipper-scale))]"
              )}
            />
          </div>
        </div>

        <input
          ref={inputRef}
          type="range"
          min={0}
          max={100}
          step="any"
          defaultValue={initial}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-valuetext={valueText(initial)}
          aria-orientation={orientation}
          data-slot="zipper-input"
          // The hand moves the pull; this holds the value for keys and assistive technology.
          className="pointer-events-none absolute inset-0 z-20 m-0 size-full opacity-0"
          onChange={(event) => commit(clamp(Number(event.target.value)))}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            // Taking hold of the pull focuses this too, and needs no ring.
            if (!held.current && rootRef.current) rootRef.current.dataset.keys = "";
          }}
          onBlur={() => {
            delete rootRef.current?.dataset.keys;
          }}
        />
      </div>
    );
  }
);
Zipper.displayName = "Zipper";

export { Zipper };
