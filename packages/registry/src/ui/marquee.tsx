"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** Everything the browser would put in the tab order. */
const FOCUSABLE =
  "a[href], area[href], button, input, select, textarea, iframe, summary, [contenteditable], [tabindex]";

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Seconds for the content to travel its own length once. */
  duration?: number;
  /** Space between items, and between the looped copies (any CSS length). */
  gap?: string;
  /** Scroll the other way: left-to-right, or top-to-bottom when vertical. */
  reverse?: boolean;
  /** Scroll along the vertical axis. Give the marquee a height. */
  vertical?: boolean;
  /** Pause while the pointer is over the marquee. Focus inside always pauses it. */
  pauseOnHover?: boolean;
  /** Stop where it is. Wire it to a pause control such as `MotionToggle`. */
  paused?: boolean;
  /** Dissolve the leading and trailing edges instead of hard-cutting. */
  fade?: boolean;
  /** Rendered after every item, e.g. a dot, a star, or a slash. */
  separator?: React.ReactNode;
  /** Copies of the content laid end to end. Raise it when short content leaves a gap. */
  repeat?: number;
}

/**
 * An infinite, seamlessly looping scroller for text, logos, or cards.
 *
 * The content is rendered `repeat` times; every copy slides by exactly its own
 * length (trailing gap included), so the loop point is invisible whatever the
 * content measures. The motion is pure CSS: it animates off the main thread
 * and stands still for users who prefer reduced motion.
 *
 * Only the first copy reaches assistive tech and the tab order; the others
 * are `aria-hidden` with their controls set to `tabIndex={-1}`, yet stay
 * clickable. Keyboard focus inside the marquee always pauses it, so a focused
 * link never slides away. Under `dir="rtl"` the horizontal track mirrors.
 *
 * Needs the `marquee` / `marquee-vertical` keyframes, which the registry item
 * adds to your global CSS on install.
 */
const Marquee = React.forwardRef<HTMLDivElement, MarqueeProps>(
  (
    {
      className,
      style,
      children,
      duration = 40,
      gap = "2rem",
      reverse = false,
      vertical = false,
      pauseOnHover = false,
      paused = false,
      fade = true,
      separator,
      repeat = 4,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    // The duplicate copies are hidden from assistive tech, so their controls
    // must leave the tab order too. They stay clickable for pointers, which
    // `inert` would prevent. Re-run whenever the content can have changed.
    // biome-ignore lint/correctness/useExhaustiveDependencies: re-apply when the copies re-render.
    React.useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      for (const element of root.querySelectorAll<HTMLElement>(
        `:scope > [aria-hidden] :is(${FOCUSABLE})`
      )) {
        element.tabIndex = -1;
      }
    }, [children, separator, repeat]);

    // The separator is decoration between items, so screen readers skip it.
    const items = separator
      ? React.Children.map(children, (child) => (
          <>
            {child}
            <span aria-hidden="true" className="flex shrink-0 items-center">
              {separator}
            </span>
          </>
        ))
      : children;

    // Identical copies laid end to end. All but the first only exist to fill
    // the loop, so they are hidden from assistive tech and the tab order.
    const copies = Array.from({ length: Math.max(1, Math.floor(repeat)) }, (_, copy) => copy);

    // The group is named so an ancestor's own `group` can't pause the marquee.
    // In RTL the moving track is laid out left to right (so the stock
    // keyframes still loop seamlessly) and runs the other way, mirroring LTR.
    // A still track keeps the RTL order, so its start stays in view.
    return (
      <div
        ref={rootRef}
        data-slot="marquee"
        className={cn(
          "group/marquee flex overflow-hidden",
          vertical ? "flex-col" : "rtl:motion-safe:flex-row-reverse",
          fade &&
            (vertical
              ? "[mask-image:linear-gradient(to_bottom,transparent,black_8%,black_92%,transparent)]"
              : "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"),
          className
        )}
        style={
          {
            "--marquee-duration": `${duration}s`,
            "--marquee-gap": gap,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {copies.map((copy) => (
          <div
            key={copy}
            aria-hidden={copy > 0 ? true : undefined}
            className={cn(
              "flex shrink-0 gap-[var(--marquee-gap)] motion-reduce:animate-none",
              "group-focus-within/marquee:[animation-play-state:paused]",
              vertical
                ? "animate-[marquee-vertical_var(--marquee-duration)_linear_infinite] flex-col pb-[var(--marquee-gap)]"
                : [
                    "animate-[marquee_var(--marquee-duration)_linear_infinite] items-center",
                    "pe-[var(--marquee-gap)] rtl:motion-safe:ps-[var(--marquee-gap)] rtl:motion-safe:pe-0",
                    reverse
                      ? "rtl:[animation-direction:normal]"
                      : "rtl:[animation-direction:reverse]",
                  ],
              reverse && "[animation-direction:reverse]",
              paused && "[animation-play-state:paused]",
              pauseOnHover && "group-hover/marquee:[animation-play-state:paused]"
            )}
          >
            {items}
          </div>
        ))}
      </div>
    );
  }
);
Marquee.displayName = "Marquee";

export { Marquee };
