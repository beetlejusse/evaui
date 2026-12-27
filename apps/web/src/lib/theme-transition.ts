import posthog from "posthog-js";
import { flushSync } from "react-dom";

/**
 * Switches the theme behind a soft horizon instead of in one frame: night
 * falls from the top of the page, day rises from the bottom. The motion itself
 * is in globals.css, keyed on `data-theme-sweep`; this only takes the two
 * snapshots and says which way the page is going.
 *
 * Where the page would look the same afterwards (Auto resolving to the theme
 * already on screen) or the View Transitions API is missing, the theme is set
 * directly. Under reduced motion the two snapshots cross-fade.
 */
export function switchTheme(next: string, setTheme: (theme: string) => void) {
  posthog.capture("theme_mode_changed", { mode: next });

  const root = document.documentElement;
  const dark =
    next === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : next === "dark";

  if (dark === root.classList.contains("dark") || !("startViewTransition" in document)) {
    setTheme(next);
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) delete root.dataset.themeSweep;
  else root.dataset.themeSweep = dark ? "dark" : "light";

  const transition = document.startViewTransition(async () => {
    // The page has to be in its new theme when the second snapshot is taken.
    flushSync(() => setTheme(next));
    if (dark !== root.classList.contains("dark")) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  });
  current = transition;

  // While the page is a pair of snapshots, a click lands on <html> and not on
  // what is under the pointer. End the sweep and pass the click on, so the
  // page never ignores one and the switch can be reversed halfway.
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
    // A second switch may have started, and owns the attribute now.
    if (current !== transition) return;
    current = undefined;
    delete root.dataset.themeSweep;
  };
  transition.finished.then(done, done);
  // Skipped, by a second switch for example. The theme has changed all the same.
  transition.ready.catch(() => {});
}

let current: ViewTransition | undefined;
