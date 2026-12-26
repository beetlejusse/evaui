"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** One picture of the print: an image address, an address with its description, or any element. */
export type LenticularFrame = string | { src: string; alt?: string } | React.ReactElement;

export interface LenticularCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** The pictures, in the order they appear. Children work too, one frame per child. */
  images?: LenticularFrame[];
  /** A description of each frame, read out as it comes into view. */
  labels?: string[];
  /**
   * The frame in view, counted from 0. Whole numbers are frames and the values
   * between them are the turn from one to the next. Pair it with
   * `onValueChange`.
   */
  value?: number;
  /** The frame the card rests on when nothing is turning it. */
  defaultValue?: number;
  /** Called with the index of the frame that has come into view. */
  onValueChange?: (index: number) => void;
  /** Width of one lens ridge, in pixels. */
  lens?: number;
  /** Direction the pointer travels to turn the card. The ridges run across it. */
  axis?: "horizontal" | "vertical";
  /** Follow the pointer and the arrow keys. When off, the card only follows `value`. */
  interactive?: boolean;
  /** Also turn with the tilt of a phone or tablet. */
  gyroscope?: boolean;
}

function frameLabel(frame: LenticularFrame, index: number, labels?: string[]) {
  if (labels?.[index]) return labels[index];
  if (typeof frame === "object" && "src" in frame && frame.alt) return frame.alt;
  if (React.isValidElement<{ alt?: string; "aria-label"?: string }>(frame)) {
    const named = frame.props.alt || frame.props["aria-label"];
    if (named) return named;
  }
  return `Frame ${index + 1}`;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A lenticular print: pictures interlaced behind fine lens ridges, so the one
 * you see depends on the angle you look from.
 *
 * Moving the pointer across the card turns it from one frame to the next,
 * ridge by ridge, under a band of light. It eases back to its resting frame
 * when the pointer leaves; on a touch screen a sideways drag turns it and it
 * settles on the nearest frame. The first frame sizes the card and the others
 * are stretched to match, so give them the same proportions.
 *
 * Interactive, it is a slider: focusable, named by `aria-label`, with the
 * description of the frame in view as its value. The arrow keys step through
 * the frames, and Home and End jump to the first and last. With
 * `interactive={false}` it is a single image named after the frame in view.
 * Either way each frame is described once, by `labels` or by the `alt` of the
 * frame itself.
 *
 * The turn is one CSS variable, `--lenticular`, written to the element
 * directly, so following the pointer never re-renders. Under reduced motion
 * the frames cross-fade and do not trail the pointer.
 */
const LenticularCard = React.forwardRef<HTMLDivElement, LenticularCardProps>(
  (
    {
      className,
      style,
      children,
      images,
      labels,
      value: valueProp,
      defaultValue = 0,
      onValueChange,
      lens = 6,
      axis = "horizontal",
      interactive = true,
      gyroscope = false,
      "aria-label": ariaLabel,
      onPointerMove,
      onPointerLeave,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    const frames: LenticularFrame[] =
      images ?? React.Children.toArray(children).filter(React.isValidElement);
    const last = Math.max(0, frames.length - 1);
    const limit = React.useCallback(
      (position: number) => (Number.isFinite(position) ? Math.min(last, Math.max(0, position)) : 0),
      [last]
    );

    const rest = limit(defaultValue);
    // What React renders, once. After that the variable is written directly.
    const [initial] = React.useState(() => limit(valueProp ?? defaultValue));
    const [active, setActive] = React.useState(() => Math.round(initial));

    const motion = React.useRef({ shown: initial, target: initial, frame: 0, time: 0 });
    const latest = React.useRef({ onValueChange, valueProp });
    latest.current = { onValueChange, valueProp };

    const run = React.useCallback(() => {
      const state = motion.current;
      const write = () => {
        rootRef.current?.style.setProperty(
          "--lenticular",
          (last > 0 ? state.shown / last : 0).toFixed(4)
        );
      };
      cancelAnimationFrame(state.frame);
      if (reducedMotion()) {
        // No trailing: land on a frame and let CSS cross-fade to it.
        state.shown = Math.round(state.target);
        write();
        return;
      }
      state.time = performance.now();
      const step = (now: number) => {
        const elapsed = Math.min(now - state.time, 64);
        state.time = now;
        const distance = state.target - state.shown;
        if (Math.abs(distance) < 0.002) {
          state.shown = state.target;
          write();
          return;
        }
        state.shown += distance * (1 - Math.exp(-elapsed / 80));
        write();
        state.frame = requestAnimationFrame(step);
      };
      state.frame = requestAnimationFrame(step);
    }, [last]);

    React.useEffect(() => {
      const state = motion.current;
      return () => cancelAnimationFrame(state.frame);
    }, []);

    /** Turn the card toward `position`. Controlled, it only reports the frame and waits. */
    const turn = React.useCallback(
      (position: number) => {
        const next = limit(position);
        const index = Math.round(next);
        const { onValueChange: report, valueProp: held } = latest.current;
        if (held !== undefined) {
          if (index !== Math.round(limit(held))) report?.(index);
          return;
        }
        const state = motion.current;
        if (index !== Math.round(state.target)) {
          setActive(index);
          report?.(index);
        }
        state.target = next;
        run();
      },
      [limit, run]
    );

    // A new `value` from the parent, or a different number of frames.
    React.useEffect(() => {
      const state = motion.current;
      const next = limit(valueProp ?? state.target);
      state.target = next;
      setActive(Math.round(next));
      run();
    }, [valueProp, limit, run]);

    React.useEffect(() => {
      if (!gyroscope || !interactive || last === 0) return;
      const onTilt = (event: DeviceOrientationEvent) => {
        const angle = axis === "vertical" ? (event.beta ?? 45) - 45 : (event.gamma ?? 0);
        // 20 degrees either way covers every frame.
        turn(((Math.min(20, Math.max(-20, angle)) + 20) / 40) * last);
      };
      window.addEventListener("deviceorientation", onTilt);
      return () => window.removeEventListener("deviceorientation", onTilt);
    }, [gyroscope, interactive, axis, last, turn]);

    const follow = (event: React.PointerEvent<HTMLDivElement>) => {
      const root = rootRef.current;
      if (!root) return;
      const box = root.getBoundingClientRect();
      const share =
        axis === "vertical"
          ? (event.clientY - box.top) / box.height
          : (event.clientX - box.left) / box.width;
      // The outer tenths hold the first and last frame still.
      turn(((share - 0.1) / 0.8) * last);
    };

    const settle = (event: React.PointerEvent<HTMLDivElement>) => {
      // A finger leaves the print where it was turned to; a mouse lets it fall back.
      turn(event.pointerType === "touch" ? Math.round(motion.current.target) : rest);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const current = Math.round(limit(latest.current.valueProp ?? motion.current.target));
      let next: number;
      if (event.key === (rtl ? "ArrowLeft" : "ArrowRight") || event.key === "ArrowDown") {
        next = current + 1;
      } else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft") || event.key === "ArrowUp") {
        next = current - 1;
      } else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = last;
      else return;
      event.preventDefault();
      turn(next);
    };

    const live = interactive && last > 0;
    const label = frames[active] ? frameLabel(frames[active], active, labels) : undefined;
    const horizontal = axis === "horizontal";

    return (
      <div
        ref={rootRef}
        data-slot="lenticular-card"
        data-axis={axis}
        {...(live
          ? {
              role: "slider",
              tabIndex: 0,
              "aria-label": ariaLabel ?? "Lenticular print",
              "aria-valuemin": 0,
              "aria-valuemax": last,
              "aria-valuenow": active,
              "aria-valuetext": label,
              "aria-orientation": axis,
            }
          : { role: "img", "aria-label": ariaLabel ?? label })}
        className={cn(
          "relative isolate grid select-none overflow-hidden rounded-xl bg-muted outline-none *:[grid-area:1/1]",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          live && (horizontal ? "touch-pan-y" : "touch-pan-x"),
          className
        )}
        style={
          {
            "--lenticular": (last > 0 ? initial / last : 0).toFixed(4),
            "--lenticular-lens": `${Math.max(2, lens)}px`,
            "--lenticular-dir": horizontal ? "90deg" : "180deg",
            ...style,
          } as React.CSSProperties
        }
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (live && (event.pointerType !== "touch" || event.isPrimary)) follow(event);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (live) settle(event);
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          if (live && event.pointerType === "touch") settle(event);
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          if (live && event.pointerType === "touch") settle(event);
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          // Safari on iOS only shares the tilt of the device after a tap asks for it.
          const sensor = window.DeviceOrientationEvent as unknown as
            | { requestPermission?: () => Promise<string> }
            | undefined;
          if (gyroscope && live && typeof sensor?.requestPermission === "function") {
            sensor.requestPermission().catch(() => {});
          }
        }}
        onKeyDown={live ? handleKeyDown : onKeyDown}
        {...props}
      >
        {frames.map((frame, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: frames are positional
            key={index}
            aria-hidden="true"
            data-slot="lenticular-card-frame"
            data-active={index === active ? "" : undefined}
            className={cn(
              "grid min-w-0 *:size-full [&>img]:object-cover",
              // Each later frame shows through a share of every ridge, and
              // that share grows as the card turns toward it.
              index > 0 &&
                "motion-safe:[mask-image:repeating-linear-gradient(var(--lenticular-dir),#000_0_calc(var(--lenticular-share)_*_var(--lenticular-lens)),transparent_calc(var(--lenticular-share)_*_var(--lenticular-lens))_var(--lenticular-lens))] motion-reduce:opacity-(--lenticular-share) motion-reduce:transition-opacity motion-reduce:duration-200"
            )}
            style={
              index > 0
                ? ({
                    "--lenticular-share": `clamp(0, var(--lenticular) * ${last} - ${index - 1}, 1)`,
                  } as React.CSSProperties)
                : undefined
            }
          >
            {typeof frame === "string" ? (
              <img src={frame} alt="" draggable={false} decoding="async" />
            ) : React.isValidElement(frame) ? (
              frame
            ) : (
              <img src={frame.src} alt="" draggable={false} decoding="async" />
            )}
          </div>
        ))}
        {/* The ridges: each lens is lit on one side and shaded on the other. */}
        <div
          aria-hidden="true"
          className="pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(var(--lenticular-dir), rgb(255 255 255 / 0.16) 0, rgb(255 255 255 / 0) calc(var(--lenticular-lens) * 0.45), rgb(0 0 0 / 0.16) var(--lenticular-lens))",
          }}
        />
        {/* A band of light that crosses the print as it turns. */}
        <div
          aria-hidden="true"
          className="pointer-events-none mix-blend-soft-light motion-reduce:hidden"
          style={{
            backgroundImage: `linear-gradient(${
              horizontal ? "100deg" : "190deg"
            }, transparent 36%, rgb(255 255 255 / 0.85) 50%, transparent 64%)`,
            backgroundSize: horizontal ? "300% 100%" : "100% 300%",
            backgroundPosition: horizontal
              ? "calc(100% - var(--lenticular) * 100%) 0"
              : "0 calc(100% - var(--lenticular) * 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none rounded-[inherit] ring-1 ring-black/10 ring-inset dark:ring-white/10"
        />
      </div>
    );
  }
);
LenticularCard.displayName = "LenticularCard";

export { LenticularCard };
