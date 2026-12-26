"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface NixieDisplayProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** What to show: digits, and `:`, `.`, `-` or a space between them. */
  value: number | string;
  /** Fewest tubes to show. Shorter values get more tubes on the leading side. */
  digits?: number;
  /** What the added tubes show: nothing, or a zero. */
  padWith?: "blank" | "zero";
  /** CSS color of the glow. */
  color?: string;
  /** Width of one tube. Everything is sized in em, so a `text-*` class works too. */
  size?: "sm" | "default" | "lg";
  /** Let the glow waver now and then, as an aging tube does. Off under reduced motion. */
  flicker?: boolean;
  /** Switch the tubes off. The cathodes stay visible, unlit. */
  off?: boolean;
}

const sizeClasses = {
  sm: "text-[1.75rem]",
  default: "text-[2.75rem]",
  lg: "text-[4rem]",
} as const;

const NUMERALS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/** The order the cathodes are stacked in, front to back, in a common tube. */
const STACK = [6, 7, 5, 8, 4, 3, 9, 2, 0, 1];

const glassBackground = [
  // The reflection of a window down one side.
  "linear-gradient(98deg, transparent 10%, rgb(255 255 255 / 0.2) 15%, rgb(255 255 255 / 0.04) 27%, transparent 31%, transparent 80%, rgb(255 255 255 / 0.07) 88%, transparent 93%)",
  // Light caught by the dome.
  "radial-gradient(60% 22% at 50% 4%, rgb(255 255 255 / 0.2), transparent)",
  "linear-gradient(oklch(0.24 0.012 60), oklch(0.14 0.01 60))",
].join(",");

/** The fine anode mesh in front of the cathodes. */
const meshBackground = [
  "repeating-linear-gradient(60deg, rgb(255 255 255 / 0.07) 0 0.012em, transparent 0.012em 0.085em)",
  "repeating-linear-gradient(-60deg, rgb(255 255 255 / 0.07) 0 0.012em, transparent 0.012em 0.085em)",
].join(",");

const litClasses =
  "z-10 [color:var(--nixie-lit)] [text-shadow:0_0_0.05em_var(--nixie-color),0_0_0.16em_var(--nixie-color),0_0_0.42em_var(--nixie-color)] motion-safe:animate-[nixie-display-ignite_0.3s_linear]";

const neonClasses =
  "block rounded-full transition-[background-color,box-shadow] duration-150 ease-out";

const neonLit =
  "bg-(--nixie-lit) shadow-[0_0_0.08em_var(--nixie-color),0_0_0.24em_var(--nixie-color)]";

const neonUnlit = "bg-[oklch(0.5_0.03_60/0.45)]";

interface TubeProps {
  /** The numeral to light, or null for a dark tube. */
  numeral: string | null;
  flicker: boolean;
  /** Place from the trailing end, which sets when this tube wavers. */
  place: number;
}

function Tube({ numeral, flicker, place }: TubeProps) {
  return (
    <span data-slot="nixie-display-tube" className="relative flex flex-col items-center">
      {/* The tip the tube was sealed at. */}
      <span className="-mb-[0.03em] h-[0.1em] w-[0.12em] rounded-t-full bg-[oklch(0.26_0.012_60)]" />
      <span
        className="relative isolate block h-[1.72em] w-[1em] overflow-hidden rounded-t-[0.5em] rounded-b-[0.12em] border border-transparent shadow-[inset_0_0_0_0.02em_rgb(255_255_255/0.16),inset_0_-0.2em_0.24em_rgb(0_0_0/0.5),0_0.06em_0.14em_rgb(0_0_0/0.35)]"
        style={{ backgroundImage: glassBackground }}
      >
        {/* The glow of the gas on the inside of the glass. */}
        <span
          className={cn(
            "absolute inset-0 transition-opacity duration-200 ease-out",
            numeral === null ? "opacity-0" : "opacity-100"
          )}
          style={{
            backgroundImage:
              "radial-gradient(70% 46% at 50% 56%, color-mix(in oklab, var(--nixie-color) 30%, transparent), transparent)",
          }}
        />
        <span
          className={cn(
            "absolute inset-0 font-light text-[1.24em] leading-none",
            flicker &&
              numeral !== null &&
              "motion-safe:animate-[nixie-display-flicker_6s_linear_var(--nixie-flicker-delay)_infinite]"
          )}
          style={
            {
              "--nixie-flicker-delay": `${(-((place * 1.7) % 6)).toFixed(1)}s`,
              fontFamily:
                'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", Quicksand, Nunito, system-ui, sans-serif',
              fontVariantNumeric: "tabular-nums lining-nums",
            } as React.CSSProperties
          }
        >
          {NUMERALS.map((digit, index) => {
            const depth = STACK.indexOf(index) - 4.5;
            return (
              <span
                key={digit}
                className={cn(
                  "absolute inset-0 grid place-items-center transition-[color,text-shadow] duration-150 ease-out",
                  digit === numeral ? litClasses : "[color:oklch(0.72_0.04_60/0.14)]"
                )}
                // Each cathode sits a little behind the last one.
                style={{
                  translate: `${(depth * 0.011).toFixed(3)}em ${(depth * -0.007).toFixed(3)}em`,
                }}
              >
                {digit}
              </span>
            );
          })}
        </span>
        <span className="absolute inset-0 z-20" style={{ backgroundImage: meshBackground }} />
      </span>
      {/* The socket. */}
      <span className="h-[0.2em] w-[0.9em] rounded-b-[0.06em] bg-[linear-gradient(oklch(0.3_0.01_60),oklch(0.16_0.008_60))] shadow-[inset_0_0.02em_0_rgb(255_255_255/0.18),0_0.04em_0.08em_rgb(0_0_0/0.4)]" />
    </span>
  );
}

function Separator({ mark, lit }: { mark: ":" | "." | "-"; lit: boolean }) {
  const tone = lit ? neonLit : neonUnlit;
  return (
    <span
      data-slot="nixie-display-separator"
      className={cn(
        "flex h-[1.72em] w-[0.26em] flex-col items-center gap-[0.36em] pb-[0.3em]",
        mark === ":" && "justify-center pb-0",
        mark === "." && "justify-end",
        mark === "-" && "w-[0.42em] justify-center pb-0"
      )}
    >
      {mark === "-" ? (
        <span className={cn(neonClasses, "h-[0.09em] w-full", tone)} />
      ) : (
        <>
          <span className={cn(neonClasses, "size-[0.13em]", tone)} />
          {mark === ":" ? <span className={cn(neonClasses, "size-[0.13em]", tone)} /> : null}
        </>
      )}
    </span>
  );
}

type Cell = { kind: "tube"; numeral: string | null } | { kind: "separator"; mark: ":" | "." | "-" };

function toCells(text: string, digits: number, padWith: "blank" | "zero"): Cell[] {
  const cells: Cell[] = [];
  for (const char of text) {
    if (char >= "0" && char <= "9") cells.push({ kind: "tube", numeral: char });
    else if (char === ":" || char === "." || char === "-") {
      cells.push({ kind: "separator", mark: char });
    } else if (char === " ") cells.push({ kind: "tube", numeral: null });
  }
  const tubes = cells.filter((cell) => cell.kind === "tube").length;
  const padding: Cell[] = Array.from({ length: Math.max(0, Math.floor(digits) - tubes) }, () => ({
    kind: "tube",
    numeral: padWith === "zero" ? "0" : null,
  }));
  // A minus sign stays in front of the zeros it belongs to.
  const sign = cells[0]?.kind === "separator" && cells[0].mark === "-" ? cells.splice(0, 1) : [];
  return [...sign, ...padding, ...cells];
}

/**
 * Numbers on Nixie tubes: the glass, the mesh, and all ten cathodes stacked
 * one behind the other, with the right one glowing.
 *
 * Give it a number or a string. Digits get a tube each; `:`, `.` and `-`
 * become small neon lamps between them; a space is a dark tube; anything else
 * is left out. A digit that changes cross-fades and catches with a short
 * flicker, as the gas does when it strikes.
 *
 * The display is drawn in CSS and brings its own dark palette, so it sits on
 * a light or a dark page alike. To a screen reader it is one image named with
 * the value (pass `aria-label` to say more, such as "Time, 21:04"), and it is
 * not a live region: announce changes that matter yourself. Under reduced
 * motion the digits only cross-fade.
 */
const NixieDisplay = React.forwardRef<HTMLDivElement, NixieDisplayProps>(
  (
    {
      className,
      style,
      value,
      digits = 0,
      padWith = "blank",
      color = "oklch(0.74 0.19 52)",
      size = "default",
      flicker = false,
      off = false,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const text = String(value);
    const cells = toCells(text, Number.isFinite(digits) ? digits : 0, padWith);
    const tubeCount = cells.filter((cell) => cell.kind === "tube").length;
    let tubesSeen = 0;
    let separatorsSeen = 0;

    return (
      <div
        ref={ref}
        role="img"
        aria-label={ariaLabel ?? (off ? "Display off" : text.trim() || "Empty display")}
        data-slot="nixie-display"
        data-state={off ? "off" : "on"}
        className={cn(
          "inline-flex w-fit select-none items-end gap-[0.1em] leading-none",
          sizeClasses[size],
          className
        )}
        style={
          {
            "--nixie-color": color,
            "--nixie-lit": `color-mix(in oklab, ${color}, white 58%)`,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {cells.map((cell) => {
          if (cell.kind === "separator") {
            separatorsSeen += 1;
            return (
              <span key={`separator-${separatorsSeen}`} aria-hidden="true" className="pb-[0.2em]">
                <Separator mark={cell.mark} lit={!off} />
              </span>
            );
          }
          tubesSeen += 1;
          // Counted from the trailing end, so the ones digit keeps its tube as the number grows.
          const place = tubeCount - tubesSeen;
          return (
            <span key={`tube-${place}`} aria-hidden="true">
              <Tube numeral={off ? null : cell.numeral} flicker={flicker} place={place} />
            </span>
          );
        })}
      </div>
    );
  }
);
NixieDisplay.displayName = "NixieDisplay";

export { NixieDisplay };
