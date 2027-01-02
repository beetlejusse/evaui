"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** The part of the day a time falls in. Follows `sunrise` and `sunset`. */
export type DayArcPhase = "night" | "dawn" | "morning" | "midday" | "afternoon" | "golden" | "dusk";

export interface DayArcProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "children"> {
  /** The time, in minutes since midnight (0 to 1439). Pair it with `onValueChange`. */
  value?: number;
  /** The time at first, when uncontrolled. */
  defaultValue?: number;
  /** Called with the new time whenever it changes, on every step of a drag. */
  onValueChange?: (value: number) => void;
  /** Called once when a drag ends or a key is pressed. */
  onValueCommit?: (value: number) => void;
  /** Minutes between the times that can be picked. */
  step?: number;
  /** Earliest time that can be picked, in minutes since midnight. */
  min?: number;
  /** Latest time that can be picked, in minutes since midnight. */
  max?: number;
  /** When the sun crosses the left horizon, in minutes since midnight. */
  sunrise?: number;
  /** When the sun crosses the right horizon, in minutes since midnight. */
  sunset?: number;
  /** Clock of the built-in readout. */
  hourCycle?: 12 | 24;
  /** Replaces the built-in time format in the readout, the horizon labels and the slider's value text. */
  formatValue?: (value: number) => string;
  /** Names of the parts of the day, for translation. */
  phaseLabels?: Partial<Record<DayArcPhase, string>>;
  /** Prevent interaction and exclude the value from form submission. */
  disabled?: boolean;
  /** Field name. Renders a hidden input that submits the time as `HH:MM`. */
  name?: string;
}

const DAY = 1440;

/** The scene is drawn on a 200 by 120 grid; the arcs are two half ellipses. */
const VIEW_W = 200;
const VIEW_H = 120;
const CENTER_X = 100;
const HORIZON_Y = 84;
const RADIUS_X = 76;
const RADIUS_DAY = 68;
const RADIUS_NIGHT = 24;
/** How high the moon climbs. Its reflection, which is the handle at night, follows `RADIUS_NIGHT`. */
const RADIUS_MOON = 56;

type Lch = readonly [lightness: number, chroma: number, hue: number];

/**
 * The sky at points of the cycle. The position runs from 0 at sunrise, through
 * 1 at sunset, to 2 at the next sunrise, so the colors follow the horizon
 * crossings and not the clock.
 */
const SKY: readonly (readonly [at: number, top: Lch, bottom: Lch])[] = [
  [0, [0.36, 0.09, 265], [0.74, 0.14, 55]],
  [0.12, [0.4, 0.11, 255], [0.72, 0.08, 70]],
  [0.24, [0.39, 0.12, 255], [0.72, 0.02, 75]],
  [0.26, [0.39, 0.12, 255], [0.72, 0.02, 235]],
  [0.5, [0.38, 0.13, 255], [0.7, 0.09, 235]],
  [0.74, [0.39, 0.12, 255], [0.72, 0.02, 235]],
  [0.76, [0.39, 0.12, 255], [0.72, 0.02, 75]],
  [0.88, [0.4, 0.11, 255], [0.72, 0.08, 70]],
  [1, [0.36, 0.09, 265], [0.74, 0.14, 50]],
  [1.1, [0.24, 0.08, 275], [0.5, 0.13, 25]],
  [1.3, [0.15, 0.04, 268], [0.27, 0.06, 262]],
  [1.7, [0.15, 0.04, 268], [0.27, 0.06, 262]],
  [1.9, [0.24, 0.08, 275], [0.5, 0.13, 25]],
  [2, [0.36, 0.09, 265], [0.74, 0.14, 55]],
];

/** Where the stars sit, in percent of the sky above the horizon. */
const STARS: readonly (readonly [x: number, y: number, size: number])[] = [
  [7, 22, 2],
  [15, 58, 1],
  [22, 12, 1],
  [31, 38, 2],
  [39, 9, 1],
  [47, 27, 1],
  [56, 13, 2],
  [63, 44, 1],
  [70, 20, 1],
  [78, 8, 2],
  [84, 49, 1],
  [91, 26, 1],
  [95, 66, 2],
  [4, 74, 1],
];

const defaultPhaseLabels: Record<DayArcPhase, string> = {
  night: "night",
  dawn: "dawn",
  morning: "morning",
  midday: "midday",
  afternoon: "afternoon",
  golden: "golden hour",
  dusk: "dusk",
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function wrap(minutes: number) {
  return ((minutes % DAY) + DAY) % DAY;
}

function mix(from: Lch, to: Lch, amount: number): Lch {
  // Hues turn the short way around the wheel.
  const turn = ((to[2] - from[2] + 540) % 360) - 180;
  return [
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + turn * amount,
  ];
}

function skyAt(position: number) {
  let index = 1;
  while (index < SKY.length - 1 && (SKY[index]?.[0] ?? 2) < position) index += 1;
  const from = SKY[index - 1] ?? SKY[0];
  const to = SKY[index] ?? from;
  if (!from || !to) return { top: [0.5, 0, 0] as Lch, bottom: [0.5, 0, 0] as Lch };
  const amount = to[0] === from[0] ? 0 : clamp((position - from[0]) / (to[0] - from[0]), 0, 1);
  return { top: mix(from[1], to[1], amount), bottom: mix(from[2], to[2], amount) };
}

function oklch([lightness, chroma, hue]: Lch) {
  return `oklch(${lightness.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`;
}

function phaseAt(position: number): DayArcPhase {
  if (position < 0.07 || position >= 1.93) return "dawn";
  if (position < 0.42) return "morning";
  if (position < 0.58) return "midday";
  if (position < 0.88) return "afternoon";
  if (position < 1) return "golden";
  if (position < 1.12) return "dusk";
  return "night";
}

function clock(minutes: number, hourCycle: 12 | 24) {
  const hours = Math.floor(minutes / 60);
  const rest = String(Math.round(minutes % 60)).padStart(2, "0");
  if (hourCycle === 24) return { time: `${String(hours).padStart(2, "0")}:${rest}`, period: "" };
  return {
    time: `${hours % 12 === 0 ? 12 : hours % 12}:${rest}`,
    period: hours < 12 ? "AM" : "PM",
  };
}

/** Where things are at a point of the cycle, as shares of the scene's width and height. */
function placeOf(position: number) {
  const sine = Math.sin(position * Math.PI);
  return {
    x: (CENTER_X - RADIUS_X * Math.cos(position * Math.PI)) / VIEW_W,
    /** The handle: the sun, or at night the moon's reflection. */
    y: (HORIZON_Y - sine * (sine >= 0 ? RADIUS_DAY : RADIUS_NIGHT)) / VIEW_H,
    /** The moon itself. */
    moon: (HORIZON_Y - Math.max(0, -sine) * RADIUS_MOON) / VIEW_H,
    /** Height of the sun, from -1 at midnight to 1 at noon. */
    high: sine,
  };
}

/** The whole scene, worked out for each pixel. */
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec2 sun;
uniform vec3 moon;
uniform float handle;
uniform float high;
uniform float time;

// Everything is measured in widths of the scene, up from the horizon.

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0, part = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += part * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
    part *= 0.5;
  }
  return sum;
}

// A color for each height of the sun: night, dusk, on the horizon, golden, day.
vec3 hour(vec3 night, vec3 dusk, vec3 edge, vec3 gold, vec3 day) {
  vec3 c = mix(night, dusk, smoothstep(-0.45, -0.14, high));
  c = mix(c, edge, smoothstep(-0.16, 0.0, high));
  c = mix(c, gold, smoothstep(0.0, 0.3, high));
  return mix(c, day, smoothstep(0.25, 0.65, high));
}

float low() { return smoothstep(0.55, 0.0, abs(high - 0.02)); }

vec3 air(vec2 q) {
  float h = clamp(q.y / 0.42, 0.0, 1.0);
  vec3 top = hour(vec3(0.0008, 0.002, 0.009), vec3(0.016, 0.026, 0.095), vec3(0.03, 0.06, 0.18), vec3(0.025, 0.095, 0.29), vec3(0.006, 0.07, 0.27));
  vec3 mid = hour(vec3(0.0025, 0.0065, 0.024), vec3(0.085, 0.055, 0.17), vec3(0.2, 0.12, 0.21), vec3(0.08, 0.135, 0.28), vec3(0.014, 0.135, 0.4));
  vec3 base = hour(vec3(0.009, 0.02, 0.05), vec3(0.55, 0.15, 0.1), vec3(1.05, 0.34, 0.07), vec3(0.82, 0.5, 0.25), vec3(0.42, 0.63, 0.78));
  vec3 c = mix(base, mid, smoothstep(-0.06, 0.3, h));
  c = mix(c, top, smoothstep(0.3, 1.0, h));
  // The side away from a low sun is cooler and darker.
  float away = smoothstep(0.1, 0.95, abs(q.x - sun.x));
  c = mix(c, c * vec3(0.55, 0.72, 1.05), away * low());
  // Light scattered around the sun, and around the moon.
  float d = length((q - sun) * vec2(1.0, 1.35));
  vec3 warm = mix(vec3(1.0, 0.3, 0.05), vec3(0.62, 0.86, 1.0), smoothstep(0.0, 0.6, high));
  float up = smoothstep(-0.34, 0.02, high);
  c += warm * up * (mix(0.5, 0.26, smoothstep(0.1, 0.6, high)) * exp(-d * 7.0) + 0.5 * exp(-d * 19.0));
  c += vec3(0.1, 0.16, 0.3) * moon.z * (0.2 * exp(-length(q - moon.xy) * 8.0) + 0.7 * exp(-length(q - moon.xy) * 34.0));
  return c;
}

vec4 clouds(vec2 q) {
  // A flat layer overhead, so the clouds crowd together toward the horizon.
  float far = 1.0 / (q.y + 0.085);
  vec2 p = vec2((q.x - 0.5) * far * 1.05 + time * 0.006, far * 0.62 + 3.0);
  float n = fbm(p * vec2(1.0, 1.7));
  float wisp = fbm(p * vec2(0.7, 4.2) + 11.0);
  // Thin out behind the time, so it can always be read.
  float calm = exp(-dot((q - vec2(0.5, 0.13)) * vec2(2.5, 5.6), (q - vec2(0.5, 0.13)) * vec2(2.5, 5.6)));
  float cover = smoothstep(0.47, 0.78, n + calm * -0.34) + 0.35 * smoothstep(0.5, 0.85, wisp - calm * 0.36);
  cover *= smoothstep(0.0, 0.05, q.y) * smoothstep(0.56, 0.3, q.y);
  vec2 to = normalize((high > -0.2 ? sun : moon.xy) - q + 0.0001);
  float thick = fbm((p + to * vec2(0.22, -0.16)) * vec2(1.0, 1.7));
  float lit = clamp(0.62 + (n - thick) * 2.6, 0.0, 1.0);
  vec3 dark = hour(vec3(0.003, 0.006, 0.016), vec3(0.06, 0.04, 0.1), vec3(0.19, 0.1, 0.17), vec3(0.3, 0.29, 0.36), vec3(0.36, 0.46, 0.6));
  vec3 bright = hour(vec3(0.014, 0.022, 0.045), vec3(0.42, 0.14, 0.17), vec3(1.0, 0.42, 0.2), vec3(1.0, 0.82, 0.62), vec3(0.95, 0.97, 1.0));
  vec3 c = mix(dark, bright, lit);
  // Edges in front of the light glow.
  c += bright * exp(-length(q - sun) * 9.0) * 0.5 * smoothstep(-0.1, 0.05, high);
  c += vec3(0.3, 0.36, 0.48) * moon.z * exp(-length(q - moon.xy) * 13.0) * 0.5;
  return vec4(c, clamp(cover, 0.0, 1.0) * 0.82);
}

vec3 stars(vec2 q) {
  float dark = smoothstep(-0.16, -0.5, high);
  if (dark <= 0.0) return vec3(0.0);
  vec3 c = vec3(0.0);
  for (int k = 0; k < 2; k++) {
    float scale = k == 0 ? 46.0 : 95.0;
    vec2 g = q * scale, cell = floor(g);
    float seed = hash(cell + float(k) * 17.0);
    vec2 at = vec2(hash(cell + 3.1), hash(cell + 8.7)) * 0.7 + 0.15;
    float size1 = mix(0.035, 0.11, pow(hash(cell + 5.5), 5.0)) * (k == 0 ? 1.0 : 1.2);
    float spot = smoothstep(size1, size1 * 0.2, length(fract(g) - at));
    float blink = 0.75 + 0.25 * sin(time * (1.0 + seed * 2.5) + seed * 40.0);
    c += spot * blink * step(k == 0 ? 0.78 : 0.7, seed) * mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.86, 0.7), hash(cell + 1.9));
  }
  // The milky way, a faint band across.
  float band = exp(-pow((q.y - 0.1 - (q.x - 0.2) * 0.42) * 8.0, 2.0));
  c += vec3(0.05, 0.06, 0.1) * band * fbm(q * 13.0) * 0.55;
  return c * dark * smoothstep(0.0, 0.14, q.y) * (1.0 - moon.z * 0.7 * exp(-length(q - moon.xy) * 7.0));
}

vec3 moonface(vec2 p) {
  float z = sqrt(max(0.0, 1.0 - dot(p, p)));
  float seas = smoothstep(0.42, 0.68, fbm(p * 1.7 + 4.2));
  float pits = fbm(p * 7.0 + 9.0);
  vec3 c = mix(vec3(0.98, 0.95, 0.87), vec3(0.5, 0.51, 0.55), seas * 0.75) * (0.78 + pits * 0.42);
  // Not quite full.
  float day = smoothstep(-0.1, 0.45, dot(normalize(vec3(p, z)), normalize(vec3(-0.62, 0.3, 0.72))));
  return c * mix(0.035, 1.0, day);
}

vec3 heavens(vec2 q, float px) {
  vec3 c = air(q) + stars(q);
  float d = length(q - moon.xy) / 0.043;
  float face = smoothstep(1.0, 1.0 - px / 0.043 * 1.5, d) * moon.z;
  c = mix(c, moonface((q - moon.xy) / 0.043) * 1.25 + air(q) * 0.25, face);
  // The disc of the sun, a little squashed and much redder near the horizon.
  float red = smoothstep(0.42, 0.0, high);
  vec2 s = (q - sun) * vec2(1.0, 1.0 + red * 0.09);
  float e = length(s) / mix(0.037, 0.046, red);
  float disc = smoothstep(mix(1.16, 1.02, red), mix(0.62, 1.0 - px / 0.04 * 2.0, red), e);
  float limb = sqrt(max(0.0, 1.0 - min(e * e, 1.0)));
  vec3 body = mix(vec3(3.2, 3.0, 2.5), mix(vec3(1.9, 0.34, 0.02), vec3(2.8, 1.15, 0.2), clamp(limb * 0.75 + s.y * 7.0, 0.0, 1.0)), red);
  c = mix(c, body, disc);
  vec4 cloud = clouds(q);
  // Thin cloud only veils what shines through it.
  c = mix(c, cloud.rgb, cloud.a * (1.0 - 0.9 * disc) * (1.0 - 0.6 * face));
  // The glare of a high sun.
  c += vec3(0.94, 0.97, 1.0) * 0.34 * (1.0 - red) * exp(-max(0.0, e - 1.0) * 1.35) * smoothstep(0.0, 0.1, high);
  return c;
}

float ridge(float x, float seed, float rough) {
  return fbm(vec2(x * rough + seed, seed * 1.7));
}

vec3 hills(vec2 q, vec3 c, float px) {
  vec3 haze = air(vec2(q.x, 0.015));
  vec3 ink = hour(vec3(0.001, 0.002, 0.006), vec3(0.03, 0.022, 0.05), vec3(0.08, 0.05, 0.085), vec3(0.06, 0.09, 0.11), vec3(0.035, 0.08, 0.1));
  for (int k = 0; k < 3; k++) {
    float f = float(k);
    // The water is left open where the sun rises and sets.
    float place = smoothstep(0.24 - f * 0.01, 0.42, q.x) * smoothstep(0.79 - f * 0.09, 0.56 - f * 0.1, q.x);
    float top = place * (0.085 - f * 0.021) * (0.22 + 1.1 * pow(ridge(q.x, 3.0 + f * 9.0, 7.0 + f * 5.0), 1.5)) - 0.006;
    float m = smoothstep(top + px, top - px, q.y);
    float relief = ridge(q.x + q.y * 1.4, 20.0 + f, 46.0) - 0.45;
    float side = clamp((sun.x - q.x) * 1.5, -0.5, 0.5);
    vec3 rock = ink * (1.0 + relief * 1.1) + air(vec2(q.x, 0.2)) * (0.05 + 0.1 * max(0.0, relief + side * 0.3));
    c = mix(c, mix(rock, haze, (0.66 - f * 0.24) * (1.0 - q.y * 4.0)), m);
  }
  return c;
}

vec3 sea(vec2 q, float px) {
  float d = -q.y;
  float far = 1.0 / (d + 0.012);
  // Long swells close by, a fine weave further out.
  vec2 p = vec2((q.x - 0.5) * far * 1.5, far * 2.1);
  float t = time * 0.55;
  float a = fbm(p * vec2(0.9, 1.0) + vec2(t * 0.35, t)) - 0.47;
  float b = fbm(p * vec2(2.3, 2.9) - vec2(t * 0.5, -t * 1.2)) - 0.47;
  float wave = a + b * 0.6;
  float fade = smoothstep(0.0, 0.03, d);
  vec2 m = vec2(q.x + (b * 0.02 + a * 0.012) * (0.3 + d * 6.0), d * 1.5 + wave * (0.02 + d * 0.55) * fade + 0.004);
  m.y = max(m.y, 0.001);
  vec3 sky = air(m);
  vec4 cloud = clouds(vec2(m.x, m.y + 0.03));
  sky = mix(sky, cloud.rgb, cloud.a * 0.6);
  sky = hills(vec2(m.x, d * 0.85 + wave * 0.014), sky, 0.006);
  // Seen at a slant the water is a mirror; near by you look into it.
  float mirror = mix(0.9, 0.34, smoothstep(0.0, 0.2, d)) + wave * 0.5 * fade;
  vec3 deep = hour(vec3(0.001, 0.003, 0.009), vec3(0.022, 0.022, 0.06), vec3(0.04, 0.045, 0.09), vec3(0.018, 0.07, 0.12), vec3(0.008, 0.075, 0.14));
  vec3 c = mix(deep, sky, clamp(mirror, 0.05, 1.0));
  c += deep * max(0.0, wave) * 1.6;

  // The road of light under the sun, broken up by the waves.
  float glint = smoothstep(0.1, 0.5, wave + 0.16 * (1.0 - fade));
  float red = smoothstep(0.42, 0.0, high);
  float reach = (0.02 + d * mix(0.9, 0.42, red)) * (1.0 + wave * 0.6);
  float road = exp(-pow((q.x + b * 0.03 - sun.x) / reach, 2.0));
  vec3 gold = mix(vec3(1.0, 0.96, 0.85), vec3(1.5, 0.52, 0.12), red);
  float shine = smoothstep(-0.04, 0.03, high) * mix(0.42, 1.0, red);
  c += gold * road * shine * (0.16 + 1.7 * glint);

  // The same for the moon, and its face on the water: the handle at night.
  float way = exp(-pow((q.x + b * 0.025 - moon.x) / (0.014 + d * 0.2), 2.0));
  c += vec3(0.62, 0.7, 0.82) * moon.z * way * (0.03 + 0.75 * glint);
  float spread = 1.0 + 0.1 * wave;
  vec2 o = (q - vec2(moon.x, handle)) * vec2(1.0, 1.12);
  o.x += (b * 0.03 + 0.0035 * sin(q.y * 520.0 + time * 2.2)) * 0.8;
  float e = length(o) / (0.041 * spread);
  float lit = moon.z;
  c += vec3(0.5, 0.58, 0.72) * lit * 0.3 * exp(-max(0.0, e - 0.8) * 1.8);
  float face = smoothstep(1.06, 0.84, e) * lit;
  c = mix(c, vec3(0.93, 0.94, 0.92) * (0.86 + wave * 0.5) * mix(1.0, 0.8, smoothstep(0.45, 0.6, fbm(o * 40.0 + 4.2))), face * 0.94);
  return c;
}

void main() {
  vec2 q = vec2(gl_FragCoord.x, gl_FragCoord.y - size.y * 0.3) / size.x;
  float px = 1.0 / size.x;
  vec3 c;
  if (q.y >= 0.0) c = hills(q, heavens(q, px), px);
  else c = sea(q, px);
  // A touch of shade behind the time, as far as the eye forgives it.
  vec2 r = (q - vec2(0.5, 0.112)) * vec2(3.0, 8.6);
  c *= 1.0 - 0.49 * exp(-dot(r, r)) * smoothstep(-0.5, 0.1, high);
  // Haze where the sea meets the sky.
  c = mix(c, air(vec2(q.x, 0.004)), 0.38 * exp(-abs(q.y) * 130.0));
  // A lens: a little darker into the corners, and highlights that roll off.
  vec2 v = gl_FragCoord.xy / size - 0.5;
  c *= 1.0 - dot(v, v) * 0.42;
  c = mix(c, 1.0 - exp(-c * 1.15), smoothstep(0.35, 1.0, max(c.r, max(c.g, c.b))));
  c = max(mix(vec3(dot(c, vec3(0.21, 0.72, 0.07))), c, 1.16), 0.0);
  c = pow(max(c, 0.0), vec3(1.0 / 2.2));
  // A grain too fine to see, which keeps the night sky from banding.
  c += (hash(gl_FragCoord.xy + fract(time)) - 0.5) / 128.0;
  gl_FragColor = vec4(c, 1.0);
}
`;

const VERTEX = "attribute vec2 at;void main(){gl_Position=vec4(at,0.0,1.0);}";

/** Compiles the scene. Null where there is no WebGL. */
function makePainter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  // One triangle that covers the canvas.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const spot = (name: string) => gl.getUniformLocation(program, name);
  const [size, sun, moon, handle, high, time] = [
    spot("size"),
    spot("sun"),
    spot("moon"),
    spot("handle"),
    spot("high"),
    spot("time"),
  ];

  return (position: number, seconds: number) => {
    const { width, height } = canvas;
    const tall = height / width;
    const place = placeOf(position);
    const up = (share: number) => (HORIZON_Y / VIEW_H - share) * tall;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(size, width, height);
    // After sunset the sun goes on down, behind the sea.
    const sunk = place.high < 0 ? 1.7 : 1;
    gl.uniform2f(sun, place.x, ((place.high * sunk * RADIUS_DAY) / VIEW_H) * tall);
    // The moon gathers its light as the last of the day goes.
    gl.uniform3f(moon, place.x, up(place.moon), clamp((-place.high - 0.05) / 0.2, 0, 1));
    gl.uniform1f(handle, up(place.y));
    gl.uniform1f(high, place.high);
    gl.uniform1f(time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Wider than this the scene is drawn smaller and scaled up: it is soft anyway. */
const WIDEST = 1100;
/** Milliseconds between frames while only the water and the clouds move. */
const IDLE_FRAME = 32;

/** Moves the handle along the arc and keeps the scene drawn, while it can be seen. */
function createScene(root: HTMLElement, canvas: HTMLCanvasElement, carrier: HTMLElement) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paint: ReturnType<typeof makePainter> = null;
  let at: number | null = null;
  let goal = 0;
  let direct = false;
  let visible = false;
  let stale = true;
  let frame = 0;
  let last = 0;
  let drawn = 0;
  let seconds = 40;

  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const tick = (now: number) => {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    // The short way round: past midnight is not a day back.
    const left = at === null ? 0 : ((goal - at + 3) % 2) - 1;
    const moving = at !== null && Math.abs(left) > 0.0004;
    if (at === null || direct || calm.matches || !visible || !moving) at = goal;
    else at = (at + left * (1 - Math.exp(-dt / 0.085)) + 2) % 2;
    if (moving || stale) {
      const place = placeOf(at);
      carrier.style.setProperty("--day-arc-x", (place.x * 100).toFixed(3));
      carrier.style.setProperty("--day-arc-y", (place.y * 100).toFixed(3));
    }
    const live = visible && paint && !calm.matches;
    if (live) seconds += dt;
    if (visible && paint && (moving || stale || now - drawn >= IDLE_FRAME)) {
      paint(at, seconds);
      drawn = now;
      if (!("live" in root.dataset)) root.dataset.live = "";
    }
    stale = false;
    if (live || at !== goal) wake();
    else last = 0;
  };
  const refresh = () => {
    stale = true;
    wake();
  };

  const fit = () => {
    const wide = root.offsetWidth;
    const tall = root.offsetHeight;
    if (!wide || !tall) return;
    const width = Math.round(Math.min(wide * Math.min(window.devicePixelRatio || 1, 2), WIDEST));
    const height = Math.round((width * tall) / wide);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    refresh();
  };
  const sizes = new ResizeObserver(fit);
  sizes.observe(root);
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    // Compiled when it is first seen, so a scene far down the page costs nothing.
    if (visible && !paint && !canvas.dataset.lost) paint = makePainter(canvas);
    refresh();
  });
  sight.observe(root);

  const lose = (event: Event) => {
    event.preventDefault();
    paint = null;
    canvas.dataset.lost = "";
    delete root.dataset.live;
  };
  const restore = () => {
    delete canvas.dataset.lost;
    if (visible) paint = makePainter(canvas);
    refresh();
  };
  canvas.addEventListener("webglcontextlost", lose);
  canvas.addEventListener("webglcontextrestored", restore);
  calm.addEventListener("change", refresh);

  return {
    /** `held` while a hand moves it: then it goes there at once. */
    moveTo(position: number, held: boolean) {
      goal = position % 2;
      direct = held;
      refresh();
    },
    destroy() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      canvas.removeEventListener("webglcontextlost", lose);
      canvas.removeEventListener("webglcontextrestored", restore);
      calm.removeEventListener("change", refresh);
    },
  };
}

type Scene = ReturnType<typeof createScene>;

function useControllableState<T>(
  prop: T | undefined,
  defaultProp: T,
  onChange?: (value: T) => void
) {
  const [state, setState] = React.useState(defaultProp);
  const controlled = prop !== undefined;
  const value = controlled ? prop : state;
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setState(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [value, setValue] as const;
}

const horizonLabelClasses =
  "pointer-events-none absolute top-[calc(70%+0.5rem)] rounded-full bg-black/60 px-2 py-1 font-medium text-[0.6875rem] tabular-nums leading-none transition-opacity duration-150 ease-out";

/**
 * A time-of-day picker drawn as the path of the sun over the sea.
 *
 * The sun rises out of the water on the left at `sunrise`, climbs the arc, and
 * sinks back into it on the right at `sunset`. At night the moon stands in the
 * sky and its reflection travels the water below, so every minute of the day
 * has its own place and a drag never jumps. The sky, the clouds, the hills and
 * the sea take their light from wherever the sun or the moon is. The scene
 * keeps its own colors in both themes.
 *
 * It is one WebGL canvas with nothing to download. It rests while it is out of
 * sight, and holds still under reduced motion. Without WebGL there is a plain
 * sky, and everything else works the same.
 *
 * The sun is a real slider: Tab reaches it, the arrow keys move one `step`
 * (Left and Right swap in RTL), Shift with an arrow or Page Up and Down move
 * an hour, and Home and End jump to `min` and `max`. With the full day
 * available the arrows wrap past midnight. It is announced like "7:30 PM,
 * dusk"; name it with `aria-label` or `aria-labelledby`. While dragged the
 * sun stays under the pointer, then settles onto the nearest step; under
 * reduced motion it snaps there.
 */
const DayArc = React.forwardRef<HTMLDivElement, DayArcProps>(
  (
    {
      className,
      style,
      value: valueProp,
      defaultValue = 720,
      onValueChange,
      onValueCommit,
      step: stepProp = 15,
      min: minProp = 0,
      max: maxProp = DAY - 1,
      sunrise: sunriseProp = 360,
      sunset: sunsetProp = 1080,
      hourCycle = 12,
      formatValue,
      phaseLabels,
      disabled = false,
      name,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const thumbRef = React.useRef<HTMLDivElement>(null);
    const carrierRef = React.useRef<HTMLDivElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);

    const step = Number.isFinite(stepProp) && stepProp > 0 ? stepProp : 15;
    const min = clamp(Number.isFinite(minProp) ? minProp : 0, 0, DAY - 1);
    const max = clamp(Number.isFinite(maxProp) ? maxProp : DAY - 1, min, DAY - 1);
    const sunrise = clamp(Number.isFinite(sunriseProp) ? sunriseProp : 360, 0, DAY - 2);
    const sunset = clamp(Number.isFinite(sunsetProp) ? sunsetProp : 1080, sunrise + 1, DAY - 1);
    const dayLength = sunset - sunrise;
    const nightLength = DAY - dayLength;
    /** The whole day can be picked, so the keys wrap past midnight. */
    const cyclic = min <= 0 && max >= DAY - step;

    const [rawValue, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
    const value = clamp(Number.isFinite(rawValue) ? Math.round(rawValue) : 720, min, max);
    const latest = React.useRef(value);
    latest.current = value;

    /** Where the pointer holds the sun mid-drag, between steps. */
    const [held, setHeld] = React.useState<number | null>(null);
    const grip = React.useRef({ x: 0, y: 0, moon: false });
    const dragging = held !== null;
    const shown = held ?? value;
    // How far through the night the body is, or -1 by day. Just after it sets
    // and just before it rises it passes over a horizon label, which steps aside.
    const night =
      shown >= sunrise && shown <= sunset
        ? -1
        : ((shown - sunset + DAY) % DAY) / (DAY - (sunset - sunrise));

    const positionOf = (minutes: number) =>
      minutes >= sunrise && minutes <= sunset
        ? (minutes - sunrise) / dayLength
        : 1 + wrap(minutes - sunset) / nightLength;

    const position = positionOf(shown);
    const isDay = position <= 1;
    const sky = skyAt(position);
    const stars = clamp((0.34 - sky.top[0]) / 0.16, 0, 1);

    // The scene glides to a new time along the arc. From here on it is moved by
    // hand, so React only ever writes where it started.
    const [start] = React.useState(() => placeOf(position));
    const scene = React.useRef<Scene | null>(null);
    React.useEffect(() => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      const carrier = carrierRef.current;
      if (!root || !canvas || !carrier) return;
      const made = createScene(root, canvas, carrier);
      scene.current = made;
      return () => {
        made.destroy();
        scene.current = null;
      };
    }, []);
    React.useEffect(() => {
      scene.current?.moveTo(position, dragging);
    }, [position, dragging]);

    const phase = phaseAt(positionOf(value));
    const phaseLabel = phaseLabels?.[phase] ?? defaultPhaseLabels[phase];
    const format = (minutes: number) => {
      if (formatValue) return formatValue(minutes);
      const { time, period } = clock(minutes, hourCycle);
      return period ? `${time} ${period}` : time;
    };
    const readout = clock(value, hourCycle);

    const commit = (next: number) => {
      if (next === latest.current) return;
      latest.current = next;
      setValue(next);
    };

    /** The time under a point of the screen, anywhere between two steps. */
    const timeAt = (clientX: number, clientY: number) => {
      const root = rootRef.current;
      if (!root) return latest.current;
      const box = root.getBoundingClientRect();
      if (!box.width || !box.height) return latest.current;
      let dx = ((clientX - box.left) / box.width) * VIEW_W - CENTER_X;
      if (getComputedStyle(root).direction === "rtl") dx = -dx;
      const dy = HORIZON_Y - ((clientY - box.top) / box.height) * VIEW_H;
      // Held by the moon itself, the hand stays in the night sky.
      const at = grip.current.moon
        ? 1 + Math.atan2(Math.max(0, dy) / RADIUS_MOON, dx / RADIUS_X) / Math.PI
        : dy >= 0
          ? Math.atan2(dy / RADIUS_DAY, -dx / RADIUS_X) / Math.PI
          : 1 + Math.atan2(-dy / RADIUS_NIGHT, dx / RADIUS_X) / Math.PI;
      const minutes = at <= 1 ? sunrise + at * dayLength : sunset + (at - 1) * nightLength;
      return clamp(wrap(minutes), min, max);
    };

    const snap = (minutes: number) => clamp(wrap(Math.round(minutes / step) * step), min, max);

    const follow = (event: React.PointerEvent<HTMLDivElement>) => {
      const minutes = timeAt(event.clientX - grip.current.x, event.clientY - grip.current.y);
      setHeld(minutes);
      commit(snap(minutes));
    };

    const release = () => {
      if (!dragging) return;
      setHeld(null);
      onValueCommit?.(latest.current);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled || event.altKey || event.ctrlKey || event.metaKey) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const stride = event.shiftKey || event.key.startsWith("Page") ? Math.max(60, step) : step;
      let next: number;
      switch (event.key) {
        case "ArrowRight":
          next = value + (rtl ? -stride : stride);
          break;
        case "ArrowLeft":
          next = value + (rtl ? stride : -stride);
          break;
        case "ArrowUp":
        case "PageUp":
          next = value + stride;
          break;
        case "ArrowDown":
        case "PageDown":
          next = value - stride;
          break;
        case "Home":
          next = min;
          break;
        case "End":
          next = Math.max(min, Math.floor(max / step) * step);
          break;
        default:
          return;
      }
      event.preventDefault();
      next = cyclic ? wrap(next) : clamp(next, min, max);
      if (next === value) return;
      commit(next);
      onValueCommit?.(next);
    };

    return (
      <div
        ref={rootRef}
        data-slot="day-arc"
        data-phase={phase}
        data-dragging={dragging ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "group/day-arc @container relative isolate aspect-[5/3] w-full max-w-sm touch-pan-y select-none overflow-hidden rounded-2xl bg-[oklch(0.3_0.06_262)] text-[oklch(0.985_0.008_85)] outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10",
          disabled && "opacity-60",
          className
        )}
        style={
          {
            background: `linear-gradient(to bottom, ${oklch(sky.top)}, ${oklch(sky.bottom)} 70%)`,
            ...style,
          } as React.CSSProperties
        }
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (disabled || event.button !== 0 || event.defaultPrevented) return;
          const thumb = thumbRef.current;
          // Grabbed off-center, the sun keeps that offset and does not jump.
          if (thumb?.contains(event.target as Node)) {
            const box = thumb.getBoundingClientRect();
            grip.current = {
              x: event.clientX - (box.left + box.width / 2),
              y: event.clientY - (box.top + box.height / 2),
              moon: false,
            };
          } else {
            grip.current = { x: 0, y: 0, moon: false };
            const box = event.currentTarget.getBoundingClientRect();
            const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
            const moon = placeOf(position);
            const x = event.clientX - box.left - (rtl ? 1 - moon.x : moon.x) * box.width;
            const y = event.clientY - box.top - moon.moon * box.height;
            if (!isDay && Math.hypot(x, y) < Math.max(22, box.width * 0.06))
              grip.current = { x, y, moon: true };
          }
          event.currentTarget.setPointerCapture(event.pointerId);
          thumb?.focus({ preventScroll: true });
          // Focus is placed by hand, so the press must not move it again.
          event.preventDefault();
          follow(event);
        }}
        onMouseDown={(event) => {
          // Keep the focus that the press just gave to the sun.
          if (!disabled) event.preventDefault();
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (dragging) follow(event);
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          release();
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          release();
        }}
        onLostPointerCapture={release}
        {...props}
      >
        <div
          aria-hidden="true"
          data-slot="day-arc-stars"
          className="pointer-events-none absolute inset-x-0 top-0 h-[70%] group-data-live/day-arc:hidden"
          style={{ opacity: stars }}
        >
          {STARS.map(([left, top, size]) => (
            <span
              key={`${left}-${top}`}
              className="absolute rounded-full bg-white"
              style={{ left: `${left}%`, top: `${top}%`, width: size, height: size }}
            />
          ))}
        </div>

        {/* Below the horizon. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[70%] bottom-0 border-current/25 border-t bg-black/20 group-data-live/day-arc:hidden"
        />

        {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex cannot take focus */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-slot="day-arc-scene"
          className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-500 group-data-live/day-arc:opacity-100 motion-reduce:transition-none rtl:-scale-x-100"
        />

        <svg
          aria-hidden="true"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <path
            d={`M${CENTER_X - RADIUS_X} ${HORIZON_Y}A${RADIUS_X} ${RADIUS_DAY} 0 0 1 ${CENTER_X + RADIUS_X} ${HORIZON_Y}`}
            strokeWidth="1"
            strokeOpacity="0.24"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`M${CENTER_X + RADIUS_X} ${HORIZON_Y}A${RADIUS_X} ${RADIUS_NIGHT} 0 0 1 ${CENTER_X - RADIUS_X} ${HORIZON_Y}`}
            strokeWidth="1"
            strokeOpacity="0.14"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <span
          aria-hidden="true"
          className={cn(horizonLabelClasses, "start-2.5", night > 0.82 && "opacity-0")}
        >
          {format(sunrise)}
        </span>
        <span
          aria-hidden="true"
          className={cn(horizonLabelClasses, "end-2.5", night >= 0 && night < 0.18 && "opacity-0")}
        >
          {format(sunset)}
        </span>

        <div
          data-slot="day-arc-readout"
          className="-translate-y-1/2 pointer-events-none absolute inset-x-0 top-[44%] flex flex-col items-center text-center [text-shadow:0_1px_2px_rgb(0_0_0/0.28),0_0.02em_0.35em_rgb(0_0_0/0.28)]"
        >
          <span className="font-semibold text-[length:12cqw] tabular-nums leading-none tracking-tight">
            {formatValue ? (
              formatValue(value)
            ) : (
              <>
                {readout.time}
                {readout.period ? (
                  <span className="ms-[1.2cqw] font-medium text-[length:4.5cqw] tracking-normal">
                    {readout.period}
                  </span>
                ) : null}
              </>
            )}
          </span>
          <span className="mt-[1.6cqw] block font-medium text-[length:max(0.75rem,3.6cqw)] leading-none first-letter:uppercase">
            {phaseLabel}
          </span>
        </div>

        {/* A layer the size of the scene, moved by a share of itself, carries the sun. */}
        <div
          ref={carrierRef}
          className="pointer-events-none absolute inset-0 translate-x-(--day-arc-tx) translate-y-(--day-arc-ty) [--day-arc-tx:calc(var(--day-arc-x)*1%)] [--day-arc-ty:calc(var(--day-arc-y)*1%)] rtl:[--day-arc-tx:calc(100%-var(--day-arc-x)*1%)]"
          style={
            {
              "--day-arc-x": (start.x * 100).toFixed(3),
              "--day-arc-y": (start.y * 100).toFixed(3),
            } as React.CSSProperties
          }
        >
          <div
            ref={thumbRef}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={ariaLabel ?? (ariaLabelledby ? undefined : "Time of day")}
            aria-labelledby={ariaLabelledby}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            aria-valuetext={`${format(value)}, ${phaseLabel}`}
            aria-disabled={disabled || undefined}
            data-slot="day-arc-thumb"
            className={cn(
              "-translate-x-1/2 -translate-y-1/2 pointer-events-auto absolute top-0 left-0 group/thumb grid size-[max(2.75rem,11cqw)] touch-none place-items-center rounded-full outline-none [-webkit-tap-highlight-color:transparent]",
              "focus-visible:ring-2 focus-visible:ring-current",
              disabled
                ? "pointer-events-none"
                : "cursor-grab group-data-dragging/day-arc:cursor-grabbing"
            )}
            onKeyDown={handleKeyDown}
          >
            {/* Shows what can be held, once the pointer is near. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-white/70 opacity-0 transition-[opacity,scale] duration-200 ease-out group-hover/thumb:opacity-100 group-focus-visible/thumb:opacity-0 group-data-dragging/day-arc:scale-90 group-data-dragging/day-arc:opacity-100 motion-reduce:transition-opacity"
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute size-[max(1.75rem,9cqw)] rounded-full transition-opacity duration-300 group-data-live/day-arc:hidden motion-reduce:transition-none",
                "bg-[radial-gradient(circle_at_35%_35%,oklch(0.985_0.07_100),oklch(0.89_0.17_88)_60%,oklch(0.8_0.18_62))]",
                "shadow-[0_0_0_0.3rem_oklch(0.9_0.15_90/0.2),0_0_1.5rem_oklch(0.88_0.17_85/0.75)]",
                isDay ? "opacity-100" : "opacity-0"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute size-[max(1.75rem,9cqw)] rounded-full transition-opacity duration-300 group-data-live/day-arc:hidden motion-reduce:transition-none",
                "bg-[oklch(0.94_0.02_255)]",
                "shadow-[inset_-0.3rem_-0.15rem_0_0_oklch(0.78_0.035_262),0_0_1.25rem_oklch(0.9_0.04_255/0.5)]",
                isDay ? "opacity-0" : "opacity-100"
              )}
            />
          </div>
        </div>

        {name ? (
          <input type="hidden" name={name} value={clock(value, 24).time} disabled={disabled} />
        ) : null}
      </div>
    );
  }
);
DayArc.displayName = "DayArc";

export { DayArc };
