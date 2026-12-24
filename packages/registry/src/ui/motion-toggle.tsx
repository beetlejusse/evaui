"use client";

import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface MotionToggleProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onChange"> {
  /** Whether the motion is stopped. */
  paused: boolean;
  /** Called with the new state when the button is pressed. */
  onPausedChange: (paused: boolean) => void;
  /** What it controls, as it reads after "Pause". */
  label?: string;
}

/** The icon on its way out shrinks, blurs and fades while the other one comes in. */
const icon =
  "col-start-1 row-start-1 transition-[opacity,scale,filter] duration-300 ease-[cubic-bezier(0.2,0,0,1)]";
const away = "scale-25 opacity-0 blur-[4px]";

/**
 * A small toggle button that stops and restarts looping motion.
 *
 * Anything that moves on its own for more than five seconds beside other
 * content needs a way to stop it (WCAG 2.2.2), decoration included. Keep the
 * state yourself and hand `paused` to every animation the button covers.
 *
 * It is a toggle: its name stays "Pause background" and it reads as pressed
 * while the motion is stopped, so speech input and screen readers always find
 * it under the same name. The icon shows what a press does next.
 *
 * Hidden under reduced motion, where the components in this library already
 * hold still and there is nothing to pause.
 */
const MotionToggle = React.forwardRef<HTMLButtonElement, MotionToggleProps>(
  (
    { className, paused, onPausedChange, label = "animation", type = "button", onClick, ...props },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      data-slot="motion-toggle"
      data-state={paused ? "paused" : "playing"}
      aria-label={`Pause ${label}`}
      aria-pressed={paused}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onPausedChange(!paused);
      }}
      className={cn(
        "relative inline-grid size-8 shrink-0 place-items-center rounded-full border border-border bg-background/70 text-muted-foreground backdrop-blur-sm transition-[color,background-color,box-shadow]",
        // The button is 32px; its target reaches 44px for a finger.
        "after:-inset-1.5 after:absolute after:rounded-full",
        "hover:bg-accent hover:text-accent-foreground",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-50 motion-reduce:hidden",
        "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none",
        className
      )}
      {...props}
    >
      <HugeiconsIcon
        icon={PauseIcon}
        strokeWidth={2}
        aria-hidden="true"
        className={cn(icon, paused && away)}
      />
      <HugeiconsIcon
        icon={PlayIcon}
        strokeWidth={2}
        aria-hidden="true"
        className={cn(icon, !paused && away)}
      />
    </button>
  )
);
MotionToggle.displayName = "MotionToggle";

export { MotionToggle };
