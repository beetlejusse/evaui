"use client";

import { Button } from "@evaui/registry/ui/button";
import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/*
 * "It is your code" as something to do: the numbers in the source can be
 * dragged, and the button beside it, drawn like a part on a drafting sheet,
 * follows.
 */

const start = { height: 88, padding: 48, radius: 24, text: 30, press: 96 };
type Spec = typeof start;
type Key = keyof Spec;

const limits: Record<Key, { min: number; max: number; label: string; perPixel: number }> = {
  height: { min: 32, max: 120, label: "Height", perPixel: 0.4 },
  padding: { min: 8, max: 88, label: "Side padding", perPixel: 0.4 },
  radius: { min: 0, max: 60, label: "Corner radius", perPixel: 0.3 },
  text: { min: 12, max: 40, label: "Text size", perPixel: 0.15 },
  press: { min: 80, max: 100, label: "Scale while pressed", perPixel: 0.1 },
};

const written = (key: Key, value: number) =>
  key === "press" ? (value / 100).toFixed(2) : `${value}px`;

function Scrub({
  name,
  spec,
  onChange,
}: { name: Key; spec: Spec; onChange: (key: Key, value: number) => void }) {
  const { min, max, label, perPixel } = limits[name];
  const value = spec[name];
  const grab = useRef<{ x: number; value: number } | null>(null);
  const set = (next: number) => onChange(name, Math.round(Math.min(max, Math.max(min, next))));

  const down = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    grab.current = { x: event.clientX, value };
  };
  const move = (event: PointerEvent) => {
    if (!grab.current) return;
    set(grab.current.value + (event.clientX - grab.current.x) * perPixel);
  };
  const up = () => {
    grab.current = null;
  };
  const key = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = event.shiftKey ? 10 : 1;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") set(value + step);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") set(value - step);
    else if (event.key === "Home") set(min);
    else if (event.key === "End") set(max);
    else return;
    event.preventDefault();
  };

  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={written(name, value)}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onKeyDown={key}
      className="inline-block cursor-ew-resize touch-pan-y select-none rounded-[5px] bg-[oklch(0.7_0.19_15/0.2)] px-1.5 leading-6 text-[oklch(0.82_0.13_15)] tabular-nums underline decoration-current/60 decoration-dotted underline-offset-4 outline-hidden transition-colors duration-150 hover:bg-[oklch(0.7_0.19_15/0.36)] focus-visible:ring-2 focus-visible:ring-[oklch(0.82_0.13_15)] active:bg-[oklch(0.7_0.19_15/0.36)]"
    >
      {written(name, value)}
    </span>
  );
}

const key = "text-[oklch(0.78_0.1_230)]";
const str = "text-[oklch(0.82_0.11_145)]";
const dim = "text-white/55";

function Line({
  n,
  indent = 0,
  children,
}: { n: number; indent?: number; children?: React.ReactNode }) {
  return (
    <span className="flex">
      <span aria-hidden className="w-8 shrink-0 select-none pe-4 text-end text-white/35 sm:w-10">
        {n}
      </span>
      <span style={{ paddingInlineStart: `${indent * 2}ch` }}>{children}</span>
    </span>
  );
}

/** A dimension line with its measure, as on a drawing. */
function Measure({
  axis,
  children,
  className,
  style,
}: {
  axis: "x" | "y";
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden
      style={style}
      className={cn(
        "pointer-events-none absolute flex items-center justify-center font-mono text-[0.6875rem] text-brand-text tabular-nums",
        axis === "y" ? "flex-col" : "",
        className
      )}
    >
      <span className={cn("flex-1 bg-current", axis === "x" ? "h-px" : "w-px")} />
      <span className={axis === "x" ? "px-1.5" : "py-1"}>{children}</span>
      <span className={cn("flex-1 bg-current", axis === "x" ? "h-px" : "w-px")} />
    </span>
  );
}

export function SourceLab() {
  const [spec, setSpec] = useState<Spec>(start);
  const change = (name: Key, value: number) => setSpec((all) => ({ ...all, [name]: value }));
  const changed = (Object.keys(start) as Key[]).some((name) => spec[name] !== start[name]);
  const radius = Math.min(spec.radius, spec.height / 2);
  const scrub = (name: Key) => <Scrub name={name} spec={spec} onChange={change} />;

  return (
    <div className="grid overflow-hidden rounded-3xl border border-border lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
      {/* ---------- the file ---------- */}
      <div className="bg-code text-code-foreground">
        <div className="flex h-12 items-center justify-between gap-3 border-white/10 border-b px-4 sm:px-5">
          <span className="font-mono text-white/70 text-xs">components/ui/button.tsx</span>
          <button
            type="button"
            onClick={() => setSpec(start)}
            disabled={!changed}
            className="h-8 rounded-md px-2.5 text-white/75 text-xs outline-hidden transition-[color,opacity] hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-0"
          >
            Undo changes
          </button>
        </div>
        <pre className="overflow-x-auto py-6 pe-4 font-mono text-[0.8125rem] leading-8 sm:text-sm sm:leading-9">
          <code className="block w-max min-w-full">
            <Line n={1}>
              <span className={dim}>{"// yours since you ran the add command"}</span>
            </Line>
            <Line n={2}>
              <span className={key}>size</span>: {"{"}
            </Line>
            <Line n={3} indent={1}>
              <span className={key}>lg</span>: [
            </Line>
            <Line n={4} indent={2}>
              <span className={str}>"h-[{scrub("height")}]"</span>,
            </Line>
            <Line n={5} indent={2}>
              <span className={str}>"px-[{scrub("padding")}]"</span>,
            </Line>
            <Line n={6} indent={2}>
              <span className={str}>"rounded-[{scrub("radius")}]"</span>,
            </Line>
            <Line n={7} indent={2}>
              <span className={str}>"text-[{scrub("text")}]"</span>,
            </Line>
            <Line n={8} indent={2}>
              <span className={str}>"active:scale-[{scrub("press")}]"</span>,
            </Line>
            <Line n={9} indent={1}>
              ],
            </Line>
            <Line n={10}>{"},"}</Line>
          </code>
        </pre>
      </div>

      {/* ---------- the part ---------- */}
      <div className="bench-mat relative grid min-h-[22rem] place-items-center overflow-hidden border-border border-t p-6 lg:border-s lg:border-t-0">
        <div className="relative">
          <Button
            className="shadow-none transition-[background-color,scale] duration-150 ease-out active:translate-y-0 active:scale-(--press)"
            style={
              {
                height: spec.height,
                paddingInline: spec.padding,
                borderRadius: radius,
                fontSize: spec.text,
                "--press": spec.press / 100,
              } as React.CSSProperties
            }
          >
            Press me
          </Button>
          {/* the padding, hatched as on a section drawing */}
          {(["start", "end"] as const).map((side) => (
            <span
              key={side}
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--primary-foreground)_38%,transparent)_0_1px,transparent_1px_6px)]",
                side === "start" ? "start-0" : "end-0"
              )}
              style={{
                width: spec.padding,
                [side === "start" ? "borderStartStartRadius" : "borderStartEndRadius"]: radius,
                [side === "start" ? "borderEndStartRadius" : "borderEndEndRadius"]: radius,
              }}
            />
          ))}
          <Measure axis="y" className="-start-9 inset-y-0 w-6">
            {spec.height}
          </Measure>
          <Measure axis="x" className="start-0 top-full mt-4" style={{ width: spec.padding }}>
            {spec.padding > 34 ? spec.padding : null}
          </Measure>
          <span
            aria-hidden
            className="pointer-events-none absolute -end-1 bottom-full mb-3 whitespace-nowrap font-mono text-[0.6875rem] text-brand-text tabular-nums"
          >
            r {Math.round(radius)}
          </span>
        </div>
      </div>
    </div>
  );
}
