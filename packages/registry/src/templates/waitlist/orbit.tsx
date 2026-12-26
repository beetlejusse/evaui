"use client";

import * as React from "react";

import { ACROSS, LIGHT, Planet, RADIUS, TOWARD } from "@/components/waitlist/planet";
import { cn } from "@/lib/utils";

const TAU = Math.PI * 2;
const LETTERS = 320;
const SPECKS = 900;
/** Every orbit is an ellipse with the planet at one focus. */
const ECCENTRICITY = 0.16;
/** Where on the ring the letters pass closest, in radians from its right end toward the viewer. */
const PERIGEE = 2.5;
/** Seconds one revolution takes at the middle of the ring. */
const PERIOD = 110;
/** Distance of the camera. Smaller exaggerates the depth. */
const CAMERA = 3.4;
/** Seconds the ring takes to gather, and a new letter to reach it. */
const GATHER = 2.2;
const FLIGHT = 2;

interface Body {
  /** Half of the ellipse's long side. */
  axis: number;
  /** Where on its orbit it starts, 0 to 1. */
  start: number;
  /** Height above the ring's plane. */
  lift: number;
  size: number;
  yaw: number;
  pitch: number;
  roll: number;
  /** Offsets the sway, so no two letters move alike. */
  phase: number;
}

type Rgb = [number, number, number];

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

interface Palette {
  /** Every envelope the ring needs, already drawn. See `drawSprites`. */
  sprites: HTMLCanvasElement;
  dust: string;
}

/** A small seeded generator: the same ring on every visit. */
function randomizer(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scatter(count: number, seed: number): Body[] {
  const random = randomizer(seed);
  const around = () => random() * 2 - 1;
  return Array.from({ length: count }, (_, i) => ({
    // Two draws averaged: dense in the middle of the ring, thin at its edges.
    axis: 0.58 + ((random() + random()) / 2) * 0.28,
    // Spread evenly, then nudged, so the ring has no gaps.
    start: (i + random() * 2) / count,
    lift: around() * around() * 0.045,
    size: 0.015 + random() ** 5 * 0.045,
    yaw: around() * 0.8,
    pitch: around() * 0.55,
    roll: around() * 0.6,
    phase: random() * TAU,
  }));
}

const mix = (a: Rgb, b: Rgb, k: number): Rgb => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];
const css = ([r, g, b]: Rgb) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;

/** Steps between full shade and full light. */
const SHADES = 24;
/** One envelope in the sheet, and the empty border that keeps its neighbors out. */
const SPRITE = { width: 128, height: 86, gap: 6 };
const CELL = { width: SPRITE.width + SPRITE.gap * 2, height: SPRITE.height + SPRITE.gap * 2 };

/**
 * Draws the envelope once per shade: white letters in the first row, yours in
 * the second. The ring then only places copies, which is many times faster
 * than drawing hundreds of outlines on every frame.
 */
function drawSprites(rows: ((light: number) => { body: Rgb; flap: Rgb; fold: Rgb; edge: Rgb })[]) {
  const sheet = document.createElement("canvas");
  sheet.width = CELL.width * SHADES;
  sheet.height = CELL.height * rows.length;
  const context = sheet.getContext("2d");
  if (!context) return sheet;
  const { width, height, gap } = SPRITE;
  context.lineJoin = "round";
  context.lineCap = "round";
  for (const [row, colors] of rows.entries()) {
    for (let shade = 0; shade < SHADES; shade++) {
      const { body, flap, fold, edge } = colors(shade / (SHADES - 1));
      context.setTransform(1, 0, 0, 1, shade * CELL.width + gap, row * CELL.height + gap);
      context.beginPath();
      context.roundRect(0, 0, width, height, 9);
      context.fillStyle = css(body);
      context.fill();
      context.save();
      context.clip();
      // The side folds, then the flap over them.
      context.lineWidth = 2.5;
      context.strokeStyle = css(mix(body, fold, 0.45));
      context.beginPath();
      context.moveTo(0, height);
      context.lineTo(width * 0.38, height * 0.5);
      context.moveTo(width, height);
      context.lineTo(width * 0.62, height * 0.5);
      context.stroke();
      context.beginPath();
      context.moveTo(-4, -4);
      context.lineTo(width * 0.46, height * 0.56);
      context.quadraticCurveTo(width / 2, height * 0.62, width * 0.54, height * 0.56);
      context.lineTo(width + 4, -4);
      context.closePath();
      context.fillStyle = css(flap);
      context.fill();
      context.lineWidth = 4;
      context.strokeStyle = css(fold);
      context.stroke();
      context.restore();
      context.beginPath();
      context.roundRect(0, 0, width, height, 9);
      context.lineWidth = 4;
      context.strokeStyle = css(edge);
      context.stroke();
    }
  }
  return sheet;
}

const easeOut = (k: number) => 1 - (1 - k) ** 4;
const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);

/** Position after a number of seconds. Letters speed up near the planet and drift far from it. */
function locate({ axis, start, lift }: Body, time: number, spread: number) {
  // Kepler's third law: the wider the orbit, the longer it takes.
  const mean = ((start + time / (PERIOD * (axis / 0.71) ** 1.5)) % 1) * TAU;
  // His equation has no closed form; a few Newton steps settle it.
  let angle = mean;
  for (let i = 0; i < 4; i++) {
    angle -= (angle - ECCENTRICITY * Math.sin(angle) - mean) / (1 - ECCENTRICITY * Math.cos(angle));
  }
  const x = axis * spread * (Math.cos(angle) - ECCENTRICITY);
  const y = axis * spread * Math.sqrt(1 - ECCENTRICITY ** 2) * Math.sin(angle);
  const u = x * Math.cos(PERIGEE) - y * Math.sin(PERIGEE);
  const v = x * Math.sin(PERIGEE) + y * Math.cos(PERIGEE);
  return {
    x: u * ACROSS[0] + v * TOWARD[0],
    y: u * ACROSS[1] + v * TOWARD[1] + lift,
    z: u * ACROSS[2] + v * TOWARD[2],
  };
}

type Point = ReturnType<typeof locate>;

/** What is closer to the camera looks larger. */
const depth = (z: number) => CAMERA / (CAMERA - z);

/** How much light reaches a point: next to none behind the planet. */
function sunlight({ x, y, z }: Point) {
  const along = x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2];
  if (along > 0) return 1;
  const off = Math.hypot(x - along * LIGHT[0], y - along * LIGHT[1], z - along * LIGHT[2]);
  return Math.min(1, Math.max(0.1, (off - RADIUS * 0.9) / (RADIUS * 0.2)));
}

export interface OrbitProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  paused?: boolean;
  /**
   * Adds one more letter to the ring, in your primary color. It takes off from
   * this point of the window.
   */
  launch?: { x: number; y: number } | null;
}

/**
 * A planet with a ring of letters, each on its own elliptical orbit. It fills
 * a square: give it a width. Under reduced motion it is a still picture.
 */
export function Orbit({ paused = false, launch = null, className, ...props }: OrbitProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const live = React.useRef({ paused, launch });
  const wakeRef = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    live.current = { paused, launch };
    wakeRef.current();
  }, [paused, launch]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const letters = scatter(LETTERS, 11);
    const specks = scatter(SPECKS, 5);
    const yours: Body = {
      ...(letters[0] as Body),
      axis: 0.72,
      start: 0.07,
      lift: 0.02,
      size: 0.075,
    };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let palette: Palette | null = null;
    let half = 0;
    let ratio = 1;
    let frame = 0;
    let last = 0;
    let time = 0;
    let age = 0;
    let visible = true;
    /** Seconds since your letter left, and where from in scene units. */
    let flight: { age: number; x: number; y: number } | null = null;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const readPalette = () => {
      const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      if (!probe) return;
      const read = (name: string): Rgb => {
        canvas.style.color = `var(${name})`;
        probe.fillStyle = getComputedStyle(canvas).color;
        probe.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
        return [r, g, b];
      };
      const ink = read("--foreground");
      const ground = read("--background");
      const primary = read("--primary");
      const isDark = ground[0] + ground[1] + ground[2] < 384;
      const paper = isDark ? ink : read("--card");
      // Shaded paper picks up the color of the planet beside it.
      const shade = mix(ground, primary, isDark ? 0.3 : 0.4);
      const outline = isDark ? null : mix(mix(ground, ink, 0.4), primary, 0.35);
      palette = {
        sprites: drawSprites([
          (light) => {
            const body = mix(shade, paper, light);
            return {
              body,
              flap: mix(body, paper, 0.25),
              fold: outline ? mix(body, outline, 0.6) : mix(body, shade, 0.45),
              // Where paper and page are the same white, the letter needs an edge.
              edge: outline ?? body,
            };
          },
          (light) => {
            const body = mix(mix(primary, BLACK, 0.4), primary, light);
            return {
              body,
              flap: mix(body, WHITE, 0.22),
              fold: mix(body, BLACK, 0.3),
              edge: body,
            };
          },
        ]),
        dust: css(outline ?? paper),
      };
      canvas.style.color = "";
    };

    /** Places one envelope, turned a little away from the viewer. */
    const drawLetter = (sprites: HTMLCanvasElement, body: Body, at: Point, row: number) => {
      const sway = time * 0.5 + body.phase;
      const yaw = body.yaw + Math.sin(sway) * 0.35;
      const pitch = body.pitch + Math.cos(sway * 0.8) * 0.25;
      const roll = body.roll + Math.sin(sway * 0.6) * 0.15;
      const [sy, cy, sp, cp, sr, cr] = [
        Math.sin(yaw),
        Math.cos(yaw),
        Math.sin(pitch),
        Math.cos(pitch),
        Math.sin(roll),
        Math.cos(roll),
      ];
      const facing = Math.max(0, sy * LIGHT[0] + sp * cy * LIGHT[1] + cy * cp * LIGHT[2]);
      const light = Math.min(1, sunlight(at) * (0.5 + 0.8 * facing));

      const scale = depth(at.z) * half * ratio;
      const size = (body.size * scale) / SPRITE.width;
      // The letter's own right and down, as they appear on screen.
      context.setTransform(
        (cr * cy - sr * sp * sy) * size,
        (sr * cy + cr * sp * sy) * size,
        -sr * cp * size,
        cr * cp * size,
        half * ratio + at.x * scale,
        half * ratio - at.y * scale
      );
      context.drawImage(
        sprites,
        Math.round(light * (SHADES - 1)) * CELL.width,
        row * CELL.height,
        CELL.width,
        CELL.height,
        -CELL.width / 2,
        -CELL.height / 2,
        CELL.width,
        CELL.height
      );
    };

    const draw = (now: number) => {
      frame = 0;
      if (!palette) return;
      const { sprites, dust } = palette;
      const still = reducedMotion.matches;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const moving = !live.current.paused && !still && !document.hidden;
      if (moving) time += dt;
      age = still ? GATHER : Math.min(GATHER, age + dt);

      if (live.current.launch && !flight) {
        const box = canvas.getBoundingClientRect();
        flight = {
          age: still ? FLIGHT : 0,
          x: ((live.current.launch.x - box.left) / box.width) * 2 - 1,
          y: 1 - ((live.current.launch.y - box.top) / box.height) * 2,
        };
      } else if (!live.current.launch) flight = null;
      if (flight) flight.age = Math.min(FLIGHT, flight.age + dt);

      if (still) Object.assign(pointer, { x: 0, y: 0, tx: 0, ty: 0 });
      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));

      const gathered = easeOut(age / GATHER);
      const spread = 1.35 - 0.35 * gathered;
      /** The pointer leans the ring a little; what is closer moves more. */
      const lean = (at: Point): Point => ({
        x: at.x + pointer.x * at.z * 0.05,
        y: at.y + pointer.y * at.z * 0.05,
        z: at.z,
      });

      const dots = specks.map((body) => lean(locate(body, time, spread)));
      const flock = letters.map((body) => ({
        body,
        at: lean(locate(body, time, spread)),
        row: 0,
      }));
      if (flight) {
        flock.push({ body: yours, at: lean(locate(yours, time, 1)), row: 1 });
      }
      if (flight && flight.age < FLIGHT) {
        const own = flock[flock.length - 1];
        const k = easeInOut(flight.age / FLIGHT);
        if (own) {
          own.at.x = flight.x + (own.at.x - flight.x) * k;
          own.at.y = flight.y + (own.at.y - flight.y) * k - Math.sin(k * Math.PI) * 0.1;
          // In front of everything until it settles.
          own.at.z = 0.9 + (own.at.z - 0.9) * k;
        }
      }
      flock.sort((a, b) => a.at.z - b.at.z);

      const paint = (behind: boolean) => {
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.fillStyle = dust;
        for (const [i, at] of dots.entries()) {
          if (at.z < 0 !== behind) continue;
          const scale = depth(at.z);
          const size = 0.6 + ((i * 7) % 5) * 0.22;
          context.globalAlpha = gathered * sunlight(at) * (behind ? 0.4 : 0.7);
          context.fillRect(half + at.x * scale * half, half - at.y * scale * half, size, size);
        }
        for (const { body, at, row } of flock) {
          if (at.z < 0 !== behind) continue;
          // Far letters sink into the haze.
          context.globalAlpha = gathered * Math.min(1, 0.82 + at.z * 0.5);
          drawLetter(sprites, body, at, row);
        }
        context.globalAlpha = 1;
      };

      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, half * 2, half * 2);
      paint(true);
      // The planet hides what is behind it: cut its disc out of the far side.
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.globalCompositeOperation = "destination-out";
      context.beginPath();
      context.arc(half, half, RADIUS * half, 0, TAU);
      context.fill();
      context.globalCompositeOperation = "source-over";
      paint(false);

      const arriving = age < GATHER || (flight !== null && flight.age < FLIGHT);
      if (visible && (moving || arriving)) frame = requestAnimationFrame(draw);
      else last = 0;
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(draw);
    };
    wakeRef.current = wake;

    const resizes = new ResizeObserver(() => {
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      half = canvas.clientWidth / 2;
      canvas.width = Math.round(half * 2 * ratio);
      canvas.height = canvas.width;
      // Small copies of a large picture need the smoother filter.
      context.imageSmoothingQuality = "medium";
      wake();
    });
    const sightings = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
      wake();
    });
    const retheme = () => {
      readPalette();
      wake();
    };
    const themes = new MutationObserver(retheme);
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = 1 - (event.clientY / window.innerHeight) * 2;
    };

    readPalette();
    resizes.observe(canvas);
    sightings.observe(canvas);
    themes.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    scheme.addEventListener("change", retheme);
    reducedMotion.addEventListener("change", wake);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      wakeRef.current = () => {};
      resizes.disconnect();
      sightings.disconnect();
      themes.disconnect();
      scheme.removeEventListener("change", retheme);
      reducedMotion.removeEventListener("change", wake);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none isolate aspect-square", className)}
      {...props}
    >
      <Planet paused={paused} />
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
