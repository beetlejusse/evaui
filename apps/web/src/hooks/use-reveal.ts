"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";

import { EASE, gsap, prefersReducedMotion } from "@/lib/gsap";

export interface UseRevealOptions {
  y?: number;
  delay?: number;
  duration?: number;
  stagger?: number;
  /**
   * Where the element's top edge must be for the reveal to start, as
   * `"top N%"` of the viewport height measured from the top. Default `"top 88%"`.
   */
  start?: string;
  immediate?: boolean;
}

/** Inline styles the reveal sets; cleared once it finishes so nothing lingers. */
const REVEAL_PROPS = "opacity,visibility,transform";

/** `"top 88%"` → an observer margin that shrinks the viewport's bottom by 12%. */
function rootMarginFor(start: string): string {
  const percent = Number.parseFloat(start.replace(/^top\s+/, ""));
  const fromBottom = Number.isFinite(percent) ? Math.min(Math.max(100 - percent, 0), 100) : 12;
  return `0px 0px -${fromBottom}% 0px`;
}

/**
 * Fades and slides an element (or, with `stagger`, its direct children) into
 * place the first time it enters the viewport.
 *
 * Visibility is detected with an IntersectionObserver rather than a scroll
 * listener: the browser reports the crossing off the scroll path, so reveals
 * add no work to scrolling and stay correct when content above changes height.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(options: UseRevealOptions = {}) {
  const {
    y = 16,
    delay = 0,
    duration = 0.6,
    stagger,
    start = "top 88%",
    immediate = false,
  } = options;
  const ref = useRef<T>(null);

  useGSAP(
    (_context, contextSafe) => {
      const el = ref.current;
      if (!el) return;

      const targets: Element | Element[] = stagger ? Array.from(el.children) : el;

      if (prefersReducedMotion()) return;
      // Already on screen when the page loads (a short page, a restored scroll
      // position): leave it be rather than blink it out and back in.
      if (!immediate && el.getBoundingClientRect().top < window.innerHeight) return;

      // Opacity, not autoAlpha: autoAlpha also sets `visibility: hidden`, which
      // takes every link and button inside out of the tab order until the
      // block scrolls into view.
      gsap.set(targets, { opacity: 0, y });

      const play = () => {
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: EASE.out,
          stagger: stagger ?? 0,
          clearProps: REVEAL_PROPS,
        });
      };

      if (immediate || typeof IntersectionObserver === "undefined") {
        play();
        return;
      }

      // Tweens created from an observer callback run outside this hook's
      // setup pass, so wrap them to keep them in its cleanup scope.
      const playSafe = contextSafe ? contextSafe(play) : play;
      let played = false;
      const reveal = () => {
        if (played) return;
        played = true;
        observer.disconnect();
        el.removeEventListener("focusin", reveal);
        playSafe();
      };
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) reveal();
        },
        { rootMargin: rootMarginFor(start) }
      );
      observer.observe(el);
      // Keyboard focus can land inside before the block crosses the reveal
      // line (focus scrolls only as far as the bottom edge), so focus reveals too.
      el.addEventListener("focusin", reveal);
      return () => {
        observer.disconnect();
        el.removeEventListener("focusin", reveal);
      };
    },
    { scope: ref }
  );

  return ref;
}
