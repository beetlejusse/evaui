"use client";

import { gsap } from "gsap";

/**
 * GSAP for the docs. Only the sidebar's active pill uses it, and it needs the
 * core alone: no plugins are registered, so none ship in the bundle.
 */

/** Whether the user has asked for reduced motion — check before animating. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap };
