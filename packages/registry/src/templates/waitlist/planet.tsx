"use client";

import { ShaderCanvas } from "@/components/ui/shader-canvas";

type Vector = readonly [number, number, number];

const unit = ([x, y, z]: Vector): Vector => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};

/*
 * The scene is a square that runs from -1 to 1. x points right, y up, and z at
 * the viewer. The ring lies on the plane of ACROSS and TOWARD.
 */
/** Radius of the planet. */
export const RADIUS = 0.35;
/** How far the ring is opened toward the viewer, and how far it leans, in radians. */
const OPENING = 0.3;
const LEAN = -0.3;

export const ACROSS: Vector = [Math.cos(LEAN), Math.sin(LEAN), 0];
export const TOWARD: Vector = [
  Math.sin(LEAN) * Math.sin(OPENING),
  -Math.cos(LEAN) * Math.sin(OPENING),
  Math.cos(OPENING),
];
const AXIS: Vector = [
  -Math.sin(LEAN) * Math.cos(OPENING),
  Math.cos(LEAN) * Math.cos(OPENING),
  Math.sin(OPENING),
];
/** Direction of the light. */
export const LIGHT = unit([-0.66, 0.5, 0.42]);

const vec3 = (v: Vector) => `vec3(${v.map((n) => n.toFixed(5)).join(", ")})`;

/*
 * Written to compile quickly: a browser may hold the page still while it
 * prepares a shader. The noise is a light one, and the colors are mixed in CSS.
 */
const FRAGMENT = `
const float R = ${RADIUS.toFixed(4)};
const vec3 ACROSS = ${vec3(ACROSS)};
const vec3 TOWARD = ${vec3(TOWARD)};
const vec3 AXIS = ${vec3(AXIS)};
const vec3 LIGHT = ${vec3(LIGHT)};

// Smooth noise in space, -1 to 1. Being solid, it wraps a ball without a seam.
float solid(vec3 p) {
  vec3 cell = floor(p);
  vec3 f = p - cell;
  f = f * f * (3.0 - 2.0 * f);
  vec4 seeds = vec4(0.0, 57.0, 113.0, 170.0) + dot(cell, vec3(1.0, 57.0, 113.0));
  vec4 near = fract(sin(seeds) * 43758.5453);
  vec4 far = fract(sin(seeds + 1.0) * 43758.5453);
  vec4 x = mix(near, far, f.x);
  vec2 y = mix(x.xz, x.yw, f.y);
  return mix(y.x, y.y, f.z) * 2.0 - 1.0;
}
float clouds(vec3 p) {
  return 0.5 * solid(p) + 0.27 * solid(p * 2.1 + 5.2) + 0.15 * solid(p * 4.3 + 1.7) + 0.08 * solid(p * 8.9 + 9.4);
}

vec4 shade(vec2 uv) {
  vec3 primary = u_colors[0];
  vec3 deep = u_colors[1];
  vec3 pale = u_colors[2];
  vec3 glow = u_colors[3];
  float isDark = 1.0 - step(0.5, dot(u_colors[6], vec3(0.3, 0.6, 0.1)));
  vec3 night = mix(u_colors[4], u_colors[5], isDark);
  vec2 p = uv * 2.0 - 1.0;
  float d = length(p);
  float grain = hash(gl_FragCoord.xy) - 0.5;

  // The atmosphere: a tight bright line on the lit side, and a wide haze.
  float edge = max(d - R, 0.0);
  float side = 0.5 + 0.5 * dot(p / max(d, 0.001), normalize(LIGHT.xy));
  float haze = exp(-edge * 26.0) * 0.6 * side * side + exp(-edge * 5.0) * 0.3 * pow(side, 1.4);
  haze *= pow(smoothstep(0.98, 0.35, d), 1.5) * mix(0.8, 1.0, isDark);
  vec4 sky = vec4(
    mix(primary, glow, 0.7 * exp(-edge * 40.0)),
    clamp(haze + grain * 0.012 * smoothstep(0.0, 0.015, haze), 0.0, 1.0)
  );

  float px = 2.0 / u_resolution.x;
  if (d > R + px) return sky;

  vec3 n = vec3(p / R, 0.0);
  n.z = sqrt(max(1.0 - dot(n.xy, n.xy), 0.0));

  // Turn the point into the planet's own frame, spinning about the ring's axis.
  float spin = u_time * 0.02;
  vec3 local = vec3(dot(n, ACROSS), dot(n, TOWARD), dot(n, AXIS));
  local.xy = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * local.xy;

  // Belts of cloud, pulled out along the equator and bent by slow turbulence.
  float churn = clouds(local * vec3(2.6, 2.6, 6.0) + 11.0);
  float latitude = local.z + churn * 0.08;
  float belts = 0.8 * solid(vec3(2.4, 0.5, latitude * 5.5 + 20.0)) + 0.5 * solid(vec3(7.9, 0.5, latitude * 14.0 + 40.0));
  float wisps = clouds(vec3(local.xy * 2.4, latitude * 22.0) + churn * 0.6 + 30.0);
  float tone = clamp(0.44 + belts * 0.34 + wisps * 0.36, 0.0, 1.0);
  vec3 surface = mix(mix(deep, primary, smoothstep(0.05, 0.6, tone)), pale, smoothstep(0.5, 1.05, tone));

  float facing = dot(n, LIGHT);
  float day = smoothstep(-0.12, 1.05, facing);

  // The ring's shadow: follow the light from here to the plane of the ring.
  float along = -dot(n, AXIS) / dot(LIGHT, AXIS);
  float reach = length(n + LIGHT * along) * R;
  float band = smoothstep(0.50, 0.56, reach) * (1.0 - smoothstep(0.70, 0.84, reach)) * step(0.0, along);
  day *= 1.0 - 0.4 * band;

  vec3 color = mix(night, surface * 1.08, day);
  // Dusk is redder than noon.
  color = mix(color, primary * 0.75, 0.7 * day * (1.0 - day));

  float rim = pow(1.0 - n.z, 3.0);
  color += glow * rim * smoothstep(-0.35, 0.7, facing) * 0.75;
  // Some of the haze wraps around to the dark side.
  color += primary * rim * mix(0.4, 0.1, isDark);
  color += grain * 0.018;

  float cover = 1.0 - smoothstep(-px, px, d - R);
  float alpha = cover + sky.a * (1.0 - cover);
  return vec4(mix(sky.rgb, clamp(color, 0.0, 1.0), cover / alpha), alpha);
}`;

/** In the order the shader reads them. */
const COLORS = [
  "var(--primary)",
  // Low clouds, high clouds, and the lit air.
  "color-mix(in oklab, var(--primary) 50%, rgb(31 5 20))",
  "color-mix(in oklab, var(--primary) 50%, rgb(255 237 224))",
  "color-mix(in oklab, var(--primary) 55%, white)",
  // The night side on a light page, and on a dark one, where it sinks into the sky.
  "color-mix(in oklab, var(--primary) 44%, rgb(41 5 26))",
  "color-mix(in oklab, var(--primary) 7%, var(--background))",
  "var(--background)",
];

/** A clouded planet with an atmosphere, lit from the upper left, in your primary color. */
export function Planet({ paused }: { paused: boolean }) {
  return (
    <>
      {/* What shows while the shader loads, and where WebGL is not available. */}
      <div
        aria-hidden="true"
        className="-z-20 absolute rounded-full"
        style={{
          inset: `${(1 - RADIUS * 0.985) * 50}%`,
          background:
            "radial-gradient(circle at 26% 28%, color-mix(in oklab, var(--primary) 75%, white), var(--primary) 32%, color-mix(in oklab, var(--primary) 14%, black) 78%)",
        }}
      />
      <ShaderCanvas fragment={FRAGMENT} colors={COLORS} offset={40} paused={paused} />
    </>
  );
}
