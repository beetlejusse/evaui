"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** What `actionRef` receives. */
export interface InstantPhotoActions {
  /** Begin developing over `duration`. Does nothing once it has begun. */
  start: () => void;
  /** Finish developing now, with a quick ease. */
  develop: () => void;
  /** Back to the blank film. Development begins again as `trigger` says. */
  reset: () => void;
}

export interface InstantPhotoProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The photograph. Leave it out and pass `children` to develop any content. */
  src?: string;
  /** Describes the photograph. It is read from the start, not only once developed. */
  alt?: string;
  /** Written in the wide bottom border. */
  caption?: React.ReactNode;
  /** Width over height of the picture. 1 is the classic square; try 4 / 5. */
  aspect?: number;
  /** Degrees the frame is turned, as if dropped on a table. */
  tilt?: number;
  /** Seconds a photo takes to develop when left alone. */
  duration?: number;
  /** Let the photo be picked up and shaken, which develops it faster. */
  shake?: boolean;
  /**
   * When development begins: once the photo scrolls into `view`, on `mount`,
   * or only when you say so (`manual`). It always waits for the image to load.
   */
  trigger?: "view" | "mount" | "manual";
  /** Whether the photo has finished developing. Pair it with `onDevelopedChange`. */
  developed?: boolean;
  /** Start fully developed, when uncontrolled. */
  defaultDeveloped?: boolean;
  /** Called when the photo finishes developing, and when it is reset. */
  onDevelopedChange?: (developed: boolean) => void;
  /** Receives `start`, `develop` and `reset`. */
  actionRef?: React.Ref<InstantPhotoActions>;
  /** Label of the button that finishes development. */
  developLabel?: string;
  /** Classes for the picture, such as `object-top`. */
  imageClassName?: string;
  /** Developed in place of an image. */
  children?: React.ReactNode;
}

function useControllableState<T>(
  prop: T | undefined,
  defaultProp: T,
  onChange?: (value: T) => void
) {
  const [state, setState] = React.useState(defaultProp);
  const controlled = prop !== undefined;
  const value = controlled ? prop : state;
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setState(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [value, setValue] as const;
}

const PROGRESS = "var(--instant-photo-progress, 0)";

/** Seconds the Develop button takes to finish the job. */
const FINISH = 0.6;
/** Pixels of shaking that develop a photo from blank to done. */
const SHAKE_DISTANCE = 2400;

/**
 * How the picture looks at each point of its development. Shapes show first,
 * pale and low in contrast under a warm cast; contrast, then color, arrive
 * in the second half.
 */
const pictureStyle: React.CSSProperties = {
  opacity: `clamp(0, calc(${PROGRESS} * 2.2), 1)`,
  filter: [
    `brightness(calc(1.3 - 0.3 * ${PROGRESS}))`,
    `contrast(calc(0.3 + 0.7 * ${PROGRESS}))`,
    `saturate(clamp(0.05, calc(${PROGRESS} * 1.6 - 0.6), 1))`,
    `sepia(calc((1 - ${PROGRESS}) * 0.55))`,
  ].join(" "),
};

const castStyle: React.CSSProperties = {
  opacity: `calc((1 - ${PROGRESS}) * 0.5)`,
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A photograph in an instant-film frame that develops in front of you.
 *
 * It starts as blank grey-green film. Once the image has loaded and the frame
 * is in view, the picture comes up over `duration` seconds. Picking the photo
 * up and shaking it adds to the development with every pixel it travels; the
 * Develop button does the same job for the keyboard and for a single tap.
 *
 * One number, `--instant-photo-progress`, is written to the frame on every
 * animation frame and drives the whole look, so developing never re-renders.
 * Under reduced motion the picture simply fades in, and the frame does not
 * follow the pointer. The image carries its `alt` from the first moment and
 * nothing is announced while it develops.
 */
const InstantPhoto = React.forwardRef<HTMLElement, InstantPhotoProps>(
  (
    {
      className,
      style,
      src,
      alt = "",
      caption,
      aspect = 1,
      tilt = 0,
      duration = 6,
      shake = true,
      trigger = "view",
      developed: developedProp,
      defaultDeveloped = false,
      onDevelopedChange,
      actionRef,
      developLabel = "Develop",
      imageClassName,
      children,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLElement);
    const imageRef = React.useRef<HTMLImageElement>(null);

    const [developed, setDeveloped] = useControllableState(
      developedProp,
      defaultDeveloped,
      onDevelopedChange
    );

    // The engine reads the latest props without being rebuilt.
    const settings = React.useRef({ duration, trigger, setDeveloped });
    settings.current = { duration, trigger, setDeveloped };

    const engine = React.useRef({
      progress: developed ? 1 : 0,
      finishing: false,
      frame: 0,
      last: 0,
      loaded: !src,
      inView: false,
      refocus: false,
    });

    const write = React.useCallback((progress: number) => {
      // Fast at first and slow to finish, the way film settles.
      const eased = progress * (2 - progress);
      rootRef.current?.style.setProperty("--instant-photo-progress", eased.toFixed(4));
    }, []);

    const complete = React.useCallback(() => {
      const state = engine.current;
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      state.finishing = false;
      state.progress = 1;
      write(1);
      settings.current.setDeveloped(true);
    }, [write]);

    const run = React.useCallback(
      (finishing: boolean) => {
        const state = engine.current;
        if (state.progress >= 1) return;
        if (reducedMotion()) {
          complete();
          return;
        }
        state.finishing = state.finishing || finishing;
        if (state.frame) return;
        state.last = performance.now();
        const tick = (now: number) => {
          const dt = Math.min(Math.max(now - state.last, 0) / 1000, 0.1);
          state.last = now;
          const seconds = state.finishing ? FINISH : Math.max(settings.current.duration, 0.1);
          state.progress += dt / seconds;
          if (state.progress >= 1) {
            complete();
            return;
          }
          write(state.progress);
          state.frame = requestAnimationFrame(tick);
        };
        state.frame = requestAnimationFrame(tick);
      },
      [complete, write]
    );

    /** Begin on its own, if everything `trigger` waits for has happened. */
    const autoStart = React.useCallback(() => {
      const state = engine.current;
      const { trigger } = settings.current;
      if (trigger === "manual" || !state.loaded) return;
      if (trigger === "view" && !state.inView) return;
      run(false);
    }, [run]);

    const blank = React.useCallback(() => {
      const state = engine.current;
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      state.finishing = false;
      state.progress = 0;
      write(0);
    }, [write]);

    const reset = React.useCallback(() => {
      blank();
      settings.current.setDeveloped(false);
      autoStart();
    }, [autoStart, blank]);

    React.useImperativeHandle(
      actionRef,
      () => ({ start: () => run(false), develop: () => run(true), reset }),
      [reset, run]
    );

    // Follow `developed` when the parent changes it.
    React.useEffect(() => {
      const state = engine.current;
      if (developed && state.progress < 1) run(true);
      else if (!developed && state.progress >= 1) {
        blank();
        autoStart();
      }
    }, [developed, run, blank, autoStart]);

    // The button leaves when the photo is done; keep the keyboard's place.
    React.useEffect(() => {
      if (developed && engine.current.refocus) {
        engine.current.refocus = false;
        rootRef.current?.focus();
      }
    }, [developed]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: a new image has to load again
    React.useEffect(() => {
      const state = engine.current;
      const image = imageRef.current;
      // A cached image is complete before React can hear it load.
      state.loaded = !image || image.complete;
      if (state.loaded) autoStart();
    }, [src, autoStart]);

    React.useEffect(() => {
      const root = rootRef.current;
      if (!root || trigger !== "view") {
        autoStart();
        return;
      }
      if (typeof IntersectionObserver === "undefined") {
        engine.current.inView = true;
        autoStart();
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          engine.current.inView = true;
          observer.disconnect();
          autoStart();
        },
        { threshold: 0.4 }
      );
      observer.observe(root);
      return () => observer.disconnect();
    }, [trigger, autoStart]);

    React.useEffect(() => {
      const state = engine.current;
      return () => cancelAnimationFrame(state.frame);
    }, []);

    const handleLoaded = () => {
      engine.current.loaded = true;
      autoStart();
    };

    // Shaking: the frame follows the hand a little, and its travel develops the film.
    const hold = React.useRef<{ id: number; x: number; y: number; px: number; py: number } | null>(
      null
    );

    const release = (event: React.PointerEvent<HTMLElement>) => {
      const root = rootRef.current;
      if (!hold.current || hold.current.id !== event.pointerId || !root) return;
      hold.current = null;
      delete root.dataset.shaking;
      root.style.removeProperty("--instant-photo-x");
      root.style.removeProperty("--instant-photo-y");
      root.style.removeProperty("--instant-photo-turn");
    };

    const interactive = shake && !developed;

    return (
      <figure
        ref={rootRef}
        tabIndex={-1}
        data-slot="instant-photo"
        data-developed={developed ? "" : undefined}
        className={cn(
          "@container relative m-0 inline-block w-56 max-w-full select-none rounded-[3px] border border-transparent bg-[oklch(0.975_0.006_95)] bg-[linear-gradient(135deg,rgb(255_255_255/0.7),transparent_45%,rgb(0_0_0/0.035))] text-[oklch(0.3_0.03_265)] shadow-[0_1px_1px_rgb(0_0_0/0.08),0_4px_8px_-2px_rgb(0_0_0/0.14),0_16px_28px_-12px_rgb(0_0_0/0.3)] outline-none ring-1 ring-black/5 focus-visible:ring-2 focus-visible:ring-ring",
          "transform-[translate(var(--instant-photo-x,0px),var(--instant-photo-y,0px))_rotate(calc(var(--instant-photo-tilt,0deg)_+_var(--instant-photo-turn,0deg)))] transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] data-[shaking]:transition-none motion-reduce:transition-none",
          // Finished before any script ran: no blank film on the server.
          "data-[developed]:[--instant-photo-progress:1]",
          interactive && "cursor-grab touch-none data-[shaking]:cursor-grabbing",
          className
        )}
        style={{ "--instant-photo-tilt": `${tilt}deg`, ...style } as React.CSSProperties}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (!interactive || event.button !== 0 || event.defaultPrevented) return;
          if ((event.target as Element).closest("button, a, input, textarea, select")) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.dataset.shaking = "";
          hold.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            px: event.clientX,
            py: event.clientY,
          };
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          const held = hold.current;
          const state = engine.current;
          if (!held || held.id !== event.pointerId) return;
          const travel = Math.hypot(event.clientX - held.px, event.clientY - held.py);
          held.px = event.clientX;
          held.py = event.clientY;
          if (state.loaded && state.progress < 1) {
            state.progress = Math.min(1, state.progress + travel / SHAKE_DISTANCE);
            run(false);
          }
          if (reducedMotion()) return;
          const dx = event.clientX - held.x;
          const dy = event.clientY - held.y;
          const limit = (value: number, max: number) => Math.max(-max, Math.min(max, value));
          const root = event.currentTarget;
          root.style.setProperty("--instant-photo-x", `${limit(dx * 0.2, 16).toFixed(1)}px`);
          root.style.setProperty("--instant-photo-y", `${limit(dy * 0.2, 16).toFixed(1)}px`);
          root.style.setProperty("--instant-photo-turn", `${limit(dx * 0.06, 7).toFixed(2)}deg`);
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          release(event);
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          release(event);
        }}
        {...props}
      >
        <div className="px-[6cqw] pt-[6cqw]">
          <div
            data-slot="instant-photo-picture"
            className="relative isolate overflow-hidden bg-[oklch(0.48_0.035_165)] bg-[linear-gradient(160deg,oklch(0.54_0.03_150),oklch(0.42_0.04_185))]"
            style={{ aspectRatio: aspect }}
          >
            <div
              className="absolute inset-0 motion-reduce:transition-[opacity,filter] motion-reduce:duration-150 motion-reduce:ease-out"
              style={pictureStyle}
            >
              {src ? (
                <img
                  ref={imageRef}
                  src={src}
                  alt={alt}
                  draggable={false}
                  className={cn("size-full object-cover", imageClassName)}
                  onLoad={handleLoaded}
                  // A broken image still develops, into its alt text.
                  onError={handleLoaded}
                />
              ) : (
                children
              )}
            </div>
            {/* The milky cast of the chemistry, clearing as the picture sets. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[oklch(0.86_0.045_85)] motion-reduce:transition-opacity motion-reduce:duration-150"
              style={castStyle}
            />
            {/* The picture sits a little below the frame. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1),inset_0_1px_3px_rgb(0_0_0/0.3)]"
            />
            {developed ? null : (
              <button
                type="button"
                data-slot="instant-photo-develop"
                className="absolute end-[3cqw] bottom-[3cqw] cursor-pointer rounded-full bg-black/55 px-2.5 py-1 font-medium text-white text-xs leading-4 outline-none backdrop-blur-sm transition-[background-color,scale] duration-150 ease-out hover:bg-black/70 focus-visible:ring-2 focus-visible:ring-white active:scale-[0.96]"
                onClick={(event) => {
                  engine.current.refocus = event.currentTarget === document.activeElement;
                  run(true);
                }}
              >
                {developLabel}
              </button>
            )}
          </div>
        </div>
        {caption ? (
          <figcaption
            data-slot="instant-photo-caption"
            className="flex h-[22cqw] items-center justify-center px-[6cqw] text-center text-[7.5cqw] leading-none [font-family:'Bradley_Hand','Segoe_Print','Marker_Felt','Comic_Sans_MS',cursive]"
          >
            <span className="truncate py-[1cqw]">{caption}</span>
          </figcaption>
        ) : (
          <div aria-hidden="true" className="h-[22cqw]" />
        )}
      </figure>
    );
  }
);
InstantPhoto.displayName = "InstantPhoto";

export { InstantPhoto };
