"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** The ellipse, in viewBox units, with the planet at its left focus. */
const CENTER = { x: 220, y: 180 };
const A = 190;
const ECCENTRICITY = 0.62;
const B = A * Math.sqrt(1 - ECCENTRICITY ** 2);
const FOCUS = CENTER.x - A * ECCENTRICITY;
const TAU = Math.PI * 2;

/** Position after a fraction of the orbit's period, starting at the closest point. */
function locate(progress: number) {
  const mean = (progress % 1) * TAU;
  let angle = mean;
  // Kepler's equation has no closed form; a few Newton steps settle it.
  for (let i = 0; i < 6; i++) {
    angle -= (angle - ECCENTRICITY * Math.sin(angle) - mean) / (1 - ECCENTRICITY * Math.cos(angle));
  }
  return {
    x: CENTER.x - A * Math.cos(angle),
    y: CENTER.y - B * Math.sin(angle),
    nearness: (1 - Math.cos(angle)) / 2,
  };
}

interface OrbitProps extends React.SVGProps<SVGSVGElement> {
  /** Seconds for one revolution. */
  period?: number;
  paused?: boolean;
}

/**
 * A moon on an elliptical path. It obeys Kepler's second law, so it drifts
 * when far away and swings quickly past the planet.
 */
export function Orbit({ period = 18, paused = false, className, ...props }: OrbitProps) {
  const id = React.useId();
  const moonRef = React.useRef<SVGCircleElement>(null);
  const tailRef = React.useRef<SVGPathElement>(null);
  const fadeRef = React.useRef<SVGLinearGradientElement>(null);
  const glowRef = React.useRef<SVGCircleElement>(null);
  const progress = React.useRef(0.16);

  React.useEffect(() => {
    const draw = () => {
      const moon = locate(progress.current);
      const tail = locate(progress.current - 0.07 + 1);
      moonRef.current?.setAttribute("cx", String(moon.x));
      moonRef.current?.setAttribute("cy", String(moon.y));
      tailRef.current?.setAttribute(
        "d",
        `M ${tail.x} ${tail.y} A ${A} ${B} 0 0 1 ${moon.x} ${moon.y}`
      );
      fadeRef.current?.setAttribute("x1", String(tail.x));
      fadeRef.current?.setAttribute("y1", String(tail.y));
      fadeRef.current?.setAttribute("x2", String(moon.x));
      fadeRef.current?.setAttribute("y2", String(moon.y));
      glowRef.current?.setAttribute("opacity", String(0.9 - moon.nearness * 0.65));
    };
    draw();
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      progress.current = (progress.current + Math.min(now - last, 100) / 1000 / period) % 1;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [period, paused]);

  return (
    <svg
      viewBox="0 0 440 360"
      fill="none"
      aria-hidden="true"
      className={cn("text-foreground", className)}
      {...props}
    >
      <defs>
        <linearGradient ref={fadeRef} id={`${id}-tail`} gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--primary)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--primary)" />
        </linearGradient>
        <radialGradient id={`${id}-planet`} cx="0.32" cy="0.3" r="0.9">
          <stop stopColor="color-mix(in oklab, var(--primary) 70%, white)" />
          <stop offset="0.5" stopColor="var(--primary)" />
          <stop offset="1" stopColor="color-mix(in oklab, var(--primary) 30%, black)" />
        </radialGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="var(--primary)" stopOpacity="0.6" />
          <stop offset="0.4" stopColor="var(--primary)" stopOpacity="0.2" />
          <stop offset="0.7" stopColor="var(--primary)" stopOpacity="0.05" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`rotate(-16 ${CENTER.x} ${CENTER.y})`}>
        <ellipse
          cx={CENTER.x}
          cy={CENTER.y}
          rx={A}
          ry={B}
          stroke="currentColor"
          strokeOpacity="0.16"
        />
        <path
          d={`M ${CENTER.x - A - 9} ${CENTER.y} h 18`}
          stroke="currentColor"
          strokeOpacity="0.6"
        />
        <circle ref={glowRef} cx={FOCUS} cy={CENTER.y} r="100" fill={`url(#${id}-glow)`} />
        <circle cx={FOCUS} cy={CENTER.y} r="25" fill={`url(#${id}-planet)`} />
        <path ref={tailRef} stroke={`url(#${id}-tail)`} strokeWidth="2" strokeLinecap="round" />
        <circle ref={moonRef} r="5" fill="currentColor" />
      </g>
    </svg>
  );
}
