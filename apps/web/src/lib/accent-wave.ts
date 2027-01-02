import { flushSync } from "react-dom";

let current: ViewTransition | undefined;

/**
 * Repaints the page from a point outward: the new accent spreads as a circle
 * from the swatch that was picked. The motion is in globals.css, keyed on
 * `data-accent-wave`. Without the View Transitions API, and under reduced
 * motion, the accent changes in one frame.
 */
export function accentWave(origin: Element | null, change: () => void) {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !origin || !("startViewTransition" in document)) {
    change();
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  // Far enough to reach the corner furthest from the swatch.
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty("--wave-x", `${x}px`);
  root.style.setProperty("--wave-y", `${y}px`);
  root.style.setProperty("--wave-reach", `${reach}px`);
  root.dataset.accentWave = "";

  const transition = document.startViewTransition(() => flushSync(change));
  current = transition;

  // The page is a picture while the wave runs. A click ends it and is passed on.
  const through = (event: MouseEvent) => {
    if (event.target !== root) return;
    transition.skipTransition();
    const { clientX, clientY } = event;
    requestAnimationFrame(() => {
      const under = document.elementFromPoint(clientX, clientY);
      if (under instanceof HTMLElement && under !== root) under.click();
    });
  };
  root.addEventListener("click", through);

  const done = () => {
    root.removeEventListener("click", through);
    // A second pick may have started its own wave, which owns the attribute now.
    if (current !== transition) return;
    current = undefined;
    delete root.dataset.accentWave;
  };
  transition.finished.then(done, done);
  transition.ready.catch(() => {});
}
