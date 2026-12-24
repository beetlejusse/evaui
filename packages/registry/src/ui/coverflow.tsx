"use client";

import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface CoverflowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Width of an item, in pixels. It shrinks to fit narrow containers. */
  itemWidth?: number;
  /** How far the neighbors turn away from you, in degrees. */
  rotate?: number;
  /** Index of the item that starts in the center. */
  defaultIndex?: number;
  /** Called with the index of the item that arrives in the center. */
  onIndexChange?: (index: number) => void;
  /** Show previous and next buttons under the gallery. */
  controls?: boolean;
  /** Text under the gallery, between the buttons, such as the title of the current item. Announced when it changes. */
  caption?: React.ReactNode;
}

export type CoverflowItemProps = React.HTMLAttributes<HTMLDivElement>;

interface ItemPosition {
  index: number;
  count: number;
  /** Bring this item to the center. Returns false when it is already there. */
  focus: () => boolean;
}

const ItemContext = React.createContext<ItemPosition | null>(null);

/** The stretch an item is animated over: from five places before the center to five after. */
const TIMELINE = {
  animationTimeline: "--coverflow-item",
  animationRange:
    "cover calc(50% - 5 * (var(--coverflow-width) + var(--coverflow-gap))) cover calc(50% + 5 * (var(--coverflow-width) + var(--coverflow-gap)))",
} as React.CSSProperties;

/** Milliseconds a glide to the next item takes, and how much each further item adds. */
const GLIDE = 620;
const STRIDE = 110;

/** Leaves at once and settles slowly (easeOutCubic). */
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * A horizontal gallery where the item in the center faces you and its
 * neighbors turn away in depth.
 *
 * It is a native scroll area with snap points, so swiping, trackpads, and
 * momentum work as usual; CSS view timelines add the depth, off the main
 * thread. The buttons, the keys, and a click on a side item glide to their
 * item on a slower curve than the browser's own smooth scrolling. Without support for them, and under reduced motion, it is a flat
 * row that fades toward the sides.
 *
 * Follows the carousel pattern: give it an `aria-label`. The gallery takes
 * focus and moves with the arrow keys, Home, and End, every item is named by
 * its position, and clicking an item at the side brings it to the center
 * instead of activating what is inside it.
 */
const Coverflow = React.forwardRef<HTMLDivElement, CoverflowProps>(
  (
    {
      className,
      style,
      children,
      itemWidth = 240,
      rotate = 40,
      defaultIndex = 0,
      onIndexChange,
      controls = false,
      caption,
      ...props
    },
    ref
  ) => {
    const items = React.Children.toArray(children);
    const count = items.length;
    const trackRef = React.useRef<HTMLDivElement>(null);
    const [current, setCurrent] = React.useState(() =>
      Math.max(0, Math.min(defaultIndex, count - 1))
    );
    /** Where the gallery is heading, so quick key presses add up. */
    const heading = React.useRef(current);

    /** The running glide, as its animation frame. 0 when the gallery is at rest. */
    const glide = React.useRef(0);

    const land = React.useCallback(() => {
      cancelAnimationFrame(glide.current);
      glide.current = 0;
      trackRef.current?.style.removeProperty("scroll-snap-type");
    }, []);

    const center = React.useCallback(
      (index: number, glides: boolean) => {
        const track = trackRef.current;
        const item = track?.children[index];
        if (!track || !item) return;
        land();
        heading.current = index;
        const from = item.getBoundingClientRect();
        const to = track.getBoundingClientRect();
        const start = track.scrollLeft;
        const distance = from.left + from.width / 2 - (to.left + to.width / 2);
        if (!glides || Math.abs(distance) < 1) {
          track.scrollLeft = start + distance;
          return;
        }

        // The browser's own smooth scrolling is short and cannot be tuned, so
        // the gallery is moved by hand: it leaves at once and settles slowly.
        // A longer trip takes a little longer, never in proportion.
        const places = Math.abs(distance) / from.width;
        const duration = Math.min(GLIDE + STRIDE * Math.max(places - 1, 0), 1000);
        // Snap points would pull every frame to the nearest item.
        track.style.scrollSnapType = "none";
        let began = 0;
        const frame = (now: number) => {
          began ||= now;
          const elapsed = Math.min((now - began) / duration, 1);
          track.scrollLeft = start + distance * easeOut(elapsed);
          if (elapsed < 1) glide.current = requestAnimationFrame(frame);
          else land();
        };
        glide.current = requestAnimationFrame(frame);
      },
      [land]
    );

    const go = (index: number) => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      center(Math.max(0, Math.min(index, count - 1)), !still);
    };

    React.useEffect(() => land, [land]);

    // Every time the track gets a size: at first, when a hidden tab opens, and
    // when the container is resized. It runs before the browser paints.
    React.useLayoutEffect(() => {
      const track = trackRef.current;
      if (!track) return;
      const observer = new ResizeObserver(() => {
        if (track.clientWidth > 0) center(heading.current, false);
      });
      observer.observe(track);
      return () => observer.disconnect();
    }, [center]);

    const notify = React.useRef(onIndexChange);
    React.useEffect(() => {
      notify.current = onIndexChange;
    });

    // The observed area is a line down the middle of the track: the item that
    // touches it is the current one.
    // biome-ignore lint/correctness/useExhaustiveDependencies: observe again when the number of items changes
    React.useEffect(() => {
      const track = trackRef.current;
      if (!track) return;
      let last = -1;
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries.findLast((candidate) => candidate.isIntersecting);
          // A hidden gallery has no width and loses its scroll position. Keep
          // the last index, so it can return there.
          if (!entry || track.clientWidth === 0) return;
          const index = Array.from(track.children).indexOf(entry.target);
          setCurrent(index);
          if (last !== -1 && last !== index) notify.current?.(index);
          last = index;
        },
        { root: track, rootMargin: "0px -50%" }
      );
      for (const item of track.children) observer.observe(item);
      // Every frame of a glide ends a scroll of its own. Those do not count.
      const settle = () => {
        if (last !== -1 && !glide.current) heading.current = last;
      };
      // A hand on the gallery takes over from a glide. A wheel that only
      // moves the page up or down is not one.
      const touch = () => {
        if (glide.current) land();
      };
      const wheel = (event: WheelEvent) => {
        if (glide.current && (event.deltaX !== 0 || event.shiftKey)) land();
      };
      track.addEventListener("scrollend", settle);
      track.addEventListener("wheel", wheel, { passive: true });
      track.addEventListener("touchstart", touch, { passive: true });
      return () => {
        observer.disconnect();
        track.removeEventListener("scrollend", settle);
        track.removeEventListener("wheel", wheel);
        track.removeEventListener("touchstart", touch);
      };
    }, [count, land]);

    return (
      <div
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        data-slot="coverflow"
        className={cn("@container w-full", className)}
        style={
          {
            "--coverflow-width": `min(${itemWidth}px, 68cqi)`,
            "--coverflow-rotate": `${rotate}deg`,
            "--coverflow-gap": "1rem",
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {/* The focus ring of the track sits here, where its fading edges cannot hide it. */}
        <div
          data-slot="coverflow-viewport"
          className="rounded-xl has-[>[data-slot=coverflow-track]:focus-visible]:ring-2 has-[>[data-slot=coverflow-track]:focus-visible]:ring-ring has-[>[data-slot=coverflow-track]:focus-visible]:ring-offset-2 has-[>[data-slot=coverflow-track]:focus-visible]:ring-offset-background"
        >
          <div
            ref={trackRef}
            data-slot="coverflow-track"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to take focus to be scrolled with the keyboard
            tabIndex={0}
            className={cn(
              // Always left to right, because view timelines measure right-to-left
              // rows unreliably. There, the items take the reverse order instead.
              "[direction:ltr]",
              "relative flex snap-x snap-mandatory gap-(--coverflow-gap) overflow-x-auto overscroll-x-contain rounded-xl py-8 focus-visible:outline-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              // Room for the first and the last item to reach the center.
              "px-[calc(50%-var(--coverflow-width)/2)]",
              "[mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]"
            )}
            onKeyDown={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              const rtl = event.currentTarget.matches(":dir(rtl)");
              if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) go(heading.current + 1);
              else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) go(heading.current - 1);
              else if (event.key === "Home") go(0);
              else if (event.key === "End") go(count - 1);
              else return;
              event.preventDefault();
            }}
          >
            {items.map((item, index) => (
              <ItemContext.Provider
                // biome-ignore lint/suspicious/noArrayIndexKey: an item is identified by its place in the row
                key={index}
                value={{
                  index,
                  count,
                  focus: () => {
                    if (index === current) return false;
                    go(index);
                    return true;
                  },
                }}
              >
                {item}
              </ItemContext.Provider>
            ))}
          </div>
        </div>
        {controls || caption ? (
          <div
            data-slot="coverflow-controls"
            className="mx-auto flex max-w-sm items-center justify-center gap-3"
          >
            {controls ? (
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous item"
                aria-disabled={current > 0 ? undefined : true}
                className="rounded-full aria-disabled:opacity-50"
                onClick={() => go(heading.current - 1)}
              >
                <HugeiconsIcon
                  icon={ArrowLeft01Icon}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="rtl:rotate-180"
                />
              </Button>
            ) : null}
            {caption ? (
              <div aria-live="polite" aria-atomic="true" className="min-w-0 flex-1 text-center">
                {caption}
              </div>
            ) : null}
            {controls ? (
              <Button
                variant="outline"
                size="icon"
                aria-label="Next item"
                aria-disabled={current < count - 1 ? undefined : true}
                className="rounded-full aria-disabled:opacity-50"
                onClick={() => go(heading.current + 1)}
              >
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="rtl:rotate-180"
                />
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }
);
Coverflow.displayName = "Coverflow";

/**
 * One item of a `Coverflow`. It sets the width and turns; the content decides
 * the height and the look, and should be opaque, since neighbors overlap.
 */
const CoverflowItem = React.forwardRef<HTMLDivElement, CoverflowItemProps>(
  ({ className, style, children, onClickCapture, ...props }, ref) => {
    const position = React.useContext(ItemContext);
    if (!position) throw new Error("CoverflowItem must be used within a <Coverflow />");

    return (
      <div
        ref={ref}
        role="group"
        aria-roledescription="slide"
        aria-label={`${position.index + 1} of ${position.count}`}
        data-slot="coverflow-item"
        className={cn(
          "relative w-(--coverflow-width) shrink-0 snap-center rtl:order-(--coverflow-place) rtl:[direction:rtl]",
          // The closer to the center, the further in front.
          "supports-[animation-timeline:view()]:animate-[coverflow-order_linear_both] motion-reduce:animate-none",
          className
        )}
        style={
          {
            viewTimelineName: "--coverflow-item",
            viewTimelineAxis: "x",
            "--coverflow-place": -position.index,
            ...TIMELINE,
            ...style,
          } as React.CSSProperties
        }
        onClickCapture={(event) => {
          onClickCapture?.(event);
          // Keyboard clicks have a detail of 0. Those mean the control itself.
          if (event.detail === 0 || !position.focus()) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        {...props}
      >
        <div
          data-slot="coverflow-face"
          className={cn(
            "[--coverflow-shade:0.1] dark:[--coverflow-shade:0.28]",
            "supports-[animation-timeline:view()]:animate-[coverflow-turn_linear_both]",
            "motion-reduce:supports-[animation-timeline:view()]:animate-[coverflow-fade_linear_both]"
          )}
          style={TIMELINE}
        >
          {children}
        </div>
      </div>
    );
  }
);
CoverflowItem.displayName = "CoverflowItem";

export { Coverflow, CoverflowItem };
