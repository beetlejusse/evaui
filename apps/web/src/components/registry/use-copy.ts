"use client";

import posthog from "posthog-js";
import { useCallback, useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copied" | "failed";

/** What a screen reader hears after a copy attempt. */
export const copyAnnouncement: Record<CopyState, string> = {
  idle: "",
  copied: "Copied to clipboard",
  failed: "Couldn't copy. Select the text and copy it by hand.",
};

/**
 * Copies `value` to the clipboard and reports how it went for a short while:
 * "copied" on success, "failed" when the clipboard is unavailable (an insecure
 * context, a denied permission), so the button can say so instead of doing
 * nothing.
 */
export function useCopy(value: string | undefined, resetAfter = 2000) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    if (!value) return;
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch (error) {
      next = "failed";
      posthog.logger.warn("clipboard write failed", {
        error_name: error instanceof Error ? error.name : "unknown",
      });
    }
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => setState("idle"),
      next === "failed" ? 4000 : resetAfter
    );
    return next;
  }, [value, resetAfter]);

  return { state, copy };
}
