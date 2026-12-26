"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** Tape colors a handheld label maker is usually loaded with. */
export const labelMakerColors = {
  black: "oklch(0.2 0.006 270)",
  red: "oklch(0.5 0.2 27)",
  blue: "oklch(0.44 0.16 258)",
  green: "oklch(0.45 0.12 155)",
  orange: "oklch(0.64 0.18 50)",
} as const;

export interface LabelMakerProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "color"> {
  /** The text on the label. Shown in capitals, kept as written for screen readers and copying. */
  children?: string;
  /** The text on the label, when you would sooner pass a prop than children. */
  text?: string;
  /** Color of the tape. Any CSS color, or one of `labelMakerColors`. */
  color?: string;
  /** Height of the tape. Everything is sized in em, so a `text-*` class works too. */
  size?: "sm" | "default" | "lg";
  /**
   * `punch` embosses the letters one at a time while the tape feeds out. After
   * that, only letters that change are punched again, so it can follow typing.
   */
  animate?: "none" | "punch";
  /** Milliseconds before the first letter is punched. */
  delay?: number;
  /** Milliseconds between one letter and the next. */
  speed?: number;
  /** Degrees the label is turned by, as if stuck on by hand. */
  tilt?: number;
  /** Change it to feed and punch the whole label again. */
  replayKey?: string | number;
  /** The element to render. */
  as?: React.ElementType;
}

const sizeClasses = {
  sm: "text-base",
  default: "text-2xl",
  lg: "text-4xl",
} as const;

/**
 * A number from -1 to 1 for a seed, the same on the server and in the
 * browser. A sine-based hash would not be: engines round it differently.
 */
function noise(seed: number) {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return ((h >>> 0) / 0xffffffff) * 2 - 1;
}

function commonPrefix(a: string[], b: string[]) {
  let length = 0;
  while (length < a.length && length < b.length && a[length] === b[length]) length++;
  return length;
}

/** When a letter was last punched: in which run, and how many letters into it. */
interface Strike {
  run: number;
  order: number;
  /** Punched while the tape fed out, so it waits for `delay` as the tape does. */
  fed: boolean;
}

interface Press {
  text: string;
  replayKey: string | number | undefined;
  run: number;
  /** Changes when the tape should feed out again. */
  feed: number;
  /** Letters on the tape when it last fed out, which sets how long the feed takes. */
  fed: number;
  strikes: Strike[];
}

const tapeBackground = [
  // A hard highlight just under the top edge, then the gloss of the plastic.
  "linear-gradient(to bottom, transparent 7%, rgb(255 255 255 / 0.3) 9%, rgb(255 255 255 / 0.1) 20%, transparent 42%, transparent 68%, rgb(0 0 0 / 0.24))",
  // A sheen that runs across the tape.
  "linear-gradient(100deg, transparent 20%, rgb(255 255 255 / 0.1) 32%, transparent 46%, transparent 70%, rgb(255 255 255 / 0.06) 82%, transparent 92%)",
].join(",");

const tapeShadow = [
  "inset 0 0.03em 0 rgb(255 255 255 / 0.28)",
  "inset 0 -0.03em 0 rgb(0 0 0 / 0.35)",
  "0 0.02em 0.03em rgb(0 0 0 / 0.35)",
  "0 0.1em 0.2em -0.04em rgb(0 0 0 / 0.4)",
].join(",");

/** The plastic turns white where it is stretched, and the raised letter throws a shadow. */
const letterShadow = [
  "0 -0.025em 0 rgb(255 255 255 / 0.55)",
  "0 0.045em 0.02em rgb(0 0 0 / 0.6)",
  "0.02em 0.02em 0.02em rgb(0 0 0 / 0.35)",
  "0 0 0.12em rgb(255 255 255 / 0.3)",
].join(",");

/**
 * Text as an embossed label from a handheld label maker: glossy tape with
 * raised white capitals, each a little off from its neighbors.
 *
 * The label is drawn in CSS alone and carries its own colors, so it looks the
 * same on a light or a dark page, and it is sized in em, so it stays crisp at
 * any font size. It never wraps: a label is one strip of tape.
 *
 * The letters on the tape are decoration. Screen readers, search, and copy
 * get the text exactly as you wrote it, from a visually hidden copy. With
 * `animate="punch"` the tape feeds out and the letters are pressed in one by
 * one; under reduced motion the finished label is simply there.
 */
const LabelMaker = React.forwardRef<HTMLElement, LabelMakerProps>(
  (
    {
      className,
      style,
      children,
      text: textProp,
      color = labelMakerColors.black,
      size = "default",
      animate = "none",
      delay = 0,
      speed = 90,
      tilt = 0,
      replayKey,
      as: Tag = "span",
      ...props
    },
    ref
  ) => {
    const text = textProp ?? children ?? "";
    const letters = React.useMemo(() => Array.from(text), [text]);

    const [press, setPress] = React.useState<Press>(() => ({
      text,
      replayKey,
      run: 0,
      feed: 0,
      fed: letters.length,
      strikes: letters.map((_, order) => ({ run: 0, order, fed: true })),
    }));

    // Derived during render: which letters are new since the last text.
    let current = press;
    if (press.text !== text || press.replayKey !== replayKey) {
      const replay = press.replayKey !== replayKey;
      const kept = replay ? 0 : commonPrefix(Array.from(press.text), letters);
      const run = press.run + 1;
      current = {
        text,
        replayKey,
        run,
        feed: replay ? press.feed + 1 : press.feed,
        fed: replay ? letters.length : press.fed,
        strikes: letters.map((_, index) => {
          const standing = index < kept ? press.strikes[index] : undefined;
          return standing ?? { run, order: index - kept, fed: replay };
        }),
      };
      setPress(current);
    }

    const punch = animate === "punch";
    const step = Math.max(0, speed);

    return (
      <Tag
        ref={ref}
        data-slot="label-maker"
        className={cn(
          "inline-block w-fit max-w-none whitespace-nowrap align-middle leading-none",
          sizeClasses[size],
          className
        )}
        style={{ rotate: tilt ? `${tilt}deg` : undefined, ...style }}
        {...props}
      >
        <span className="sr-only">{text}</span>
        <span
          key={current.feed}
          aria-hidden="true"
          data-slot="label-maker-tape"
          className={cn(
            "inline-flex select-none items-center rounded-[0.07em] px-[0.42em] py-[0.26em]",
            punch &&
              "animate-[label-maker-feed_var(--label-feed)_linear_var(--label-delay)_both] motion-reduce:animate-none"
          )}
          style={
            {
              "--label-feed": `${Math.max(1, current.fed * step)}ms`,
              "--label-delay": `${Math.max(0, delay)}ms`,
              backgroundColor: color,
              backgroundImage: tapeBackground,
              boxShadow: tapeShadow,
              color: `color-mix(in oklab, ${color} 10%, white)`,
              fontFamily: '"Helvetica Neue", Helvetica, Arial, ui-sans-serif, sans-serif',
              fontWeight: 700,
              textShadow: letterShadow,
            } as React.CSSProperties
          }
        >
          {letters.map((letter, index) => {
            const strike = current.strikes[index] ?? { run: current.run, order: index, fed: false };
            const seed = index * 31 + (letter.codePointAt(0) ?? 0);
            // A letter typed later is punched at once; the first ones follow the tape out.
            const wait = (strike.fed ? Math.max(0, delay) : 0) + (strike.order + 1) * step;
            return (
              <span
                key={`${strike.run}-${index}`}
                data-slot="label-maker-letter"
                className={cn(
                  // Every letter gets the same width, as the wheel of a label maker gives it.
                  "inline-grid h-[1.25em] w-[0.98em] place-items-center text-[0.8em] uppercase",
                  // The halo of stretched plastic around a letter.
                  letter.trim() &&
                    "bg-[radial-gradient(closest-side,rgb(255_255_255/0.09),transparent)]",
                  punch &&
                    "animate-[label-maker-punch_180ms_cubic-bezier(0.2,0,0,1)_var(--label-wait)_both] motion-reduce:animate-none"
                )}
                style={
                  {
                    "--label-wait": `${wait}ms`,
                    translate: `0 ${(noise(seed) * 0.022).toFixed(3)}em`,
                    rotate: `${(noise(seed + 7) * 0.9).toFixed(2)}deg`,
                    opacity: (0.93 + noise(seed + 13) * 0.07).toFixed(2),
                  } as React.CSSProperties
                }
              >
                {letter.trim() ? letter : "\u00a0"}
              </span>
            );
          })}
        </span>
      </Tag>
    );
  }
);
LabelMaker.displayName = "LabelMaker";

export { LabelMaker };
