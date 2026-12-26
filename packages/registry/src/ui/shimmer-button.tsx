"use client";

import { Slot, Slottable } from "@radix-ui/react-slot";
import { type HTMLMotionProps, motion } from "motion/react";
import * as React from "react";

import { type ButtonProps, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ShimmerButtonProps
  extends Omit<HTMLMotionProps<"button">, "ref" | "children">,
    Pick<ButtonProps, "variant" | "size"> {
  /** Color of the sweeping shimmer. Falls back to the `--shimmer-color` CSS var. */
  shimmerColor?: string;
  /** Seconds for one shimmer sweep. */
  shimmerDuration?: number;
  /** Stop the sweep, e.g. from a motion toggle. Reduced motion stops it too. */
  paused?: boolean;
  /**
   * Render your own element (a link, for example) with the button's styling
   * and sweep, like `Button`'s `asChild`. Motion-only props do not apply then.
   */
  asChild?: boolean;
  children?: React.ReactNode;
}

/** Seconds the shimmer rests off the trailing edge before sweeping again. */
const SHIMMER_REST = 0.4;

/**
 * The server cannot know the preference, so hydration starts from `false` and
 * the real value follows at once. Reading it straight away (as Motion's own
 * hook does) would render different markup than the server sent.
 */
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

/**
 * A button with a continuously sweeping shimmer, animated with Motion.
 *
 * Composes the base `Button`'s variants (its registry dependency), so installing
 * `@evaui/shimmer-button` also pulls in `@evaui/button` and, transitively,
 * `@evaui/utils`. Like `Button`, it renders `type="button"` unless you pass
 * another `type`, and it shares the same press and focus styles.
 *
 * The sweep stops while `paused` is set or the user prefers reduced motion;
 * the button itself is unchanged. Pass `asChild` to give the styling to a link.
 */
const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      shimmerColor,
      shimmerDuration = 2.5,
      paused = false,
      asChild = false,
      type = "button",
      children,
      style,
      ...props
    },
    ref
  ) => {
    const cssVars = shimmerColor
      ? ({ ...style, "--shimmer-color": shimmerColor } as React.CSSProperties)
      : style;

    // One cycle is the sweep followed by the rest. Both sit on a single
    // `transform` keyframe track (instead of `x` plus `repeatDelay`), which
    // lets Motion run the loop as a native, compositor-driven animation
    // rather than restyling the button from JavaScript on every frame.
    const cycle = shimmerDuration + SHIMMER_REST;
    // A native transform track bypasses MotionConfig's reducedMotion (which
    // only covers x, y, scale and friends), so the loop is gated here.
    const reduceMotion = usePrefersReducedMotion();
    const sweeping = !paused && !reduceMotion;

    // `isolate` makes the button a stacking context, so the sweep can sit at a
    // negative z-index: above the fill, below the label, with or without asChild.
    const classes = cn(
      buttonVariants({ variant, size }),
      "relative isolate overflow-hidden",
      className
    );

    const sweep = sweeping ? (
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(115deg, transparent 20%, var(--shimmer-color, color-mix(in oklab, var(--primary-foreground) 55%, transparent)) 50%, transparent 80%)",
        }}
        initial={{ transform: "translateX(-130%)" }}
        animate={{ transform: ["translateX(-130%)", "translateX(130%)", "translateX(130%)"] }}
        transition={{
          duration: cycle,
          times: [0, shimmerDuration / cycle, 1],
          repeat: Number.POSITIVE_INFINITY,
          ease: "linear",
        }}
      />
    ) : null;

    if (asChild) {
      return (
        <Slot
          ref={ref}
          data-slot="shimmer-button"
          className={classes}
          style={cssVars as React.CSSProperties}
          {...(props as React.HTMLAttributes<HTMLElement>)}
        >
          {sweep}
          <Slottable>{children}</Slottable>
        </Slot>
      );
    }

    return (
      <motion.button
        ref={ref}
        type={type}
        data-slot="shimmer-button"
        className={classes}
        style={cssVars}
        {...props}
      >
        {sweep}
        <span className="inline-flex items-center gap-2">{children}</span>
      </motion.button>
    );
  }
);
ShimmerButton.displayName = "ShimmerButton";

export { ShimmerButton };
