"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface SplitFlapProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The text on the board. Characters that change flip over. */
  value: string;
  /** Pad to this many flaps, so the board keeps its width. */
  length?: number;
  /** Which side the padding goes on. */
  align?: "start" | "end";
  /** Milliseconds between one flap and the next. */
  stagger?: number;
}

function Half({
  side,
  className,
  delay,
  children,
}: {
  side: "top" | "bottom";
  className?: string;
  delay?: number;
  children: string;
}) {
  return (
    <span
      className={cn(
        "absolute inset-x-0 h-1/2 overflow-hidden bg-card [backface-visibility:hidden]",
        side === "top"
          ? "top-0 origin-bottom rounded-t-[0.14em]"
          : "bottom-0 origin-top rounded-b-[0.14em]",
        className
      )}
      style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }}
    >
      <span
        className={cn(
          "absolute inset-x-0 grid h-[200%] place-items-center",
          side === "top" ? "top-0" : "bottom-0"
        )}
      >
        {children}
      </span>
    </span>
  );
}

function Flap({ character, delay }: { character: string; delay: number }) {
  const [flip, setFlip] = React.useState({ from: character, to: character, run: 0 });
  if (flip.to !== character) setFlip({ from: flip.to, to: character, run: flip.run + 1 });
  const moving = flip.run > 0 && flip.from !== flip.to;

  return (
    <span className="relative inline-block h-[1.5em] w-[0.95em] rounded-[0.14em] shadow-sm ring-1 ring-border [perspective:4em]">
      <Half side="top">{flip.to}</Half>
      <Half side="bottom">{flip.to}</Half>
      {moving ? (
        <React.Fragment key={flip.run}>
          {/* The old character waits on top of the new one until its flap has fallen. */}
          <Half
            side="bottom"
            delay={delay + 150}
            className="animate-[split-flap-hide_1ms_linear_both] motion-reduce:hidden"
          >
            {flip.from}
          </Half>
          <Half
            side="top"
            delay={delay}
            className="animate-[split-flap-fall_150ms_ease-in_both] motion-reduce:hidden"
          >
            {flip.from}
          </Half>
          <Half
            side="bottom"
            delay={delay + 150}
            className="animate-[split-flap-land_180ms_ease-out_both] motion-reduce:hidden"
          >
            {flip.to}
          </Half>
        </React.Fragment>
      ) : null}
      <span className="absolute inset-x-0 top-1/2 z-10 h-px bg-background" />
    </span>
  );
}

/**
 * A departure board: each character sits on its own flap and turns over when it
 * changes. Screen readers get the plain text. Under reduced motion the
 * characters change without turning.
 */
const SplitFlap = React.forwardRef<HTMLSpanElement, SplitFlapProps>(
  ({ className, value, length = 0, align = "end", stagger = 45, ...props }, ref) => {
    const text = align === "end" ? value.padStart(length) : value.padEnd(length);
    const characters = Array.from(text);
    return (
      <span
        ref={ref}
        data-slot="split-flap"
        className={cn("inline-flex font-medium font-mono text-4xl leading-none", className)}
        {...props}
      >
        <span className="sr-only">{value}</span>
        <span aria-hidden="true" className="inline-flex gap-[0.1em]">
          {characters.map((character, index) => (
            <Flap
              // Count from the aligned side, so the units stay the units when the text grows.
              key={align === "end" ? characters.length - index : index}
              character={character === " " ? "\u00a0" : character}
              delay={index * stagger}
            />
          ))}
        </span>
      </span>
    );
  }
);
SplitFlap.displayName = "SplitFlap";

export { SplitFlap };
