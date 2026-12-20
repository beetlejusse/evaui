/**
 * Runs `change` (a theme-token write) with CSS transitions switched off, so
 * the whole page retints in one frame instead of every `transition-colors`
 * element easing on its own schedule while the rest snaps.
 */
export function withoutTransitions(change: () => void) {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  change();
  // Force the new values to apply while transitions are off.
  void window.getComputedStyle(document.body).opacity;
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}
