"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type PunchCardShape = "circle" | "star" | "heart" | "square";

export interface PunchCardLabels {
  /** Accessible name when there is no `title`. */
  name: string;
  /** Name of the button that punches the next slot. */
  punch: (slot: number, total: number) => string;
  /** Name of the button that takes the last punch back. */
  undo: (slot: number, total: number) => string;
  /** The progress, as read by screen readers. */
  status: (value: number, total: number) => string;
}

export interface PunchCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "defaultValue" | "color"> {
  /** Number of slots to punch. */
  total?: number;
  /** Number of punched slots. Pair it with `onValueChange`. */
  value?: number;
  /** Number of punched slots at first, when uncontrolled. */
  defaultValue?: number;
  /** Called with the new count when a slot is punched or a punch is taken back. */
  onValueChange?: (value: number) => void;
  /** Printed at the top of the card. Names the card for screen readers. */
  title?: React.ReactNode;
  /** A line under the title. */
  description?: React.ReactNode;
  /** Shape the puncher cuts. */
  shape?: PunchCardShape;
  /** Slots in a row. */
  columns?: number;
  /** CSS color of the card stock. The card keeps it in both themes. */
  color?: string;
  /** CSS color of the print. */
  ink?: string;
  /** Let people punch the next slot themselves. */
  interactive?: boolean;
  /** With `interactive`, let the most recent punch be taken back. */
  allowUndo?: boolean;
  /** Keep the card from being punched. */
  disabled?: boolean;
  /** An extra slot after the last one that fills in once every slot is punched. */
  reward?: React.ReactNode;
  /** Text read by screen readers, for translation. */
  labels?: Partial<PunchCardLabels>;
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

const defaultLabels: PunchCardLabels = {
  name: "Punch card",
  punch: (slot, total) => `Punch slot ${slot} of ${total}`,
  undo: (slot, total) => `Remove the punch from slot ${slot} of ${total}`,
  status: (value, total) => `${value} of ${total} punched`,
};

/** A five-pointed star in a 24 by 24 box. */
const star = Array.from({ length: 10 }, (_, point) => {
  const angle = ((point * 36 - 90) * Math.PI) / 180;
  const radius = point % 2 ? 4.9 : 11.2;
  return `${(12 + radius * Math.cos(angle)).toFixed(2)} ${(12.6 + radius * Math.sin(angle)).toFixed(2)}`;
}).join("L");

/** What each punch cuts, drawn in a 24 by 24 box. */
const shapes: Record<PunchCardShape, string> = {
  circle: "M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Z",
  square: "M5.5 1.5h13a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4h-13a4 4 0 0 1-4-4v-13a4 4 0 0 1 4-4Z",
  star: `M${star}Z`,
  heart:
    "M12 21.6C5.2 16.5 1.3 12.7 1.3 8.4c0-3.2 2.5-5.6 5.5-5.6 2.1 0 4 1.1 5.2 3 1.2-1.9 3.1-3 5.2-3 3 0 5.5 2.4 5.5 5.6 0 4.3-3.9 8.1-10.7 13.2Z",
};

const stencil = (shape: PunchCardShape) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='${shapes[shape]}'/></svg>`
  )}")`;

/** Share of a slot the hole takes up. */
const HOLE = 0.56;

/**
 * Cuts the punched slots out of the card stock, so whatever is behind the
 * card shows through. Each hole is a small stencil laid over a solid sheet
 * and subtracted from it.
 */
function holesMask(
  shape: PunchCardShape,
  punched: number,
  columns: number,
  rows: number,
  rtl: boolean
): React.CSSProperties {
  const image = stencil(shape);
  const images: string[] = [];
  const sizes: string[] = [];
  const positions: string[] = [];
  for (let slot = 0; slot < punched; slot++) {
    const column = (slot % columns) + 0.5;
    const x = rtl ? 1 - column / columns : column / columns;
    const y = (Math.floor(slot / columns) + 0.5) / rows;
    // A percentage places the stencil within the space left over beside it;
    // the second term moves its center onto the center of the slot.
    const place = (at: number) =>
      `calc(${(at * 100).toFixed(3)}% + ${(at - 0.5).toFixed(4)} * var(--punch-card-hole))`;
    images.push(image);
    sizes.push("var(--punch-card-hole) var(--punch-card-hole)");
    positions.push(`${place(x)} ${place(y)}`);
  }
  images.push("linear-gradient(#000, #000)");
  sizes.push("100% 100%");
  positions.push("0 0");
  return {
    maskImage: images.join(", "),
    maskSize: sizes.join(", "),
    maskPosition: positions.join(", "),
    maskRepeat: "no-repeat",
    maskComposite: "exclude",
    WebkitMaskImage: images.join(", "),
    WebkitMaskSize: sizes.join(", "),
    WebkitMaskPosition: positions.join(", "),
    WebkitMaskRepeat: "no-repeat",
    WebkitMaskComposite: "xor",
  };
}

const mixInk = (share: number) =>
  `color-mix(in oklab, var(--punch-card-ink) ${share}%, transparent)`;

/**
 * Progress kept on a paper punch card.
 *
 * Punched slots are real holes: the stock is cut with a mask, so the page
 * behind the card, and the card's own shadow, show through them. When a slot
 * is punched the card dips under the puncher and the cut-out piece drops
 * away. Under reduced motion the hole is simply there.
 *
 * On its own the card is a `role="progressbar"` read as "6 of 10 punched".
 * With `interactive`, the next slot is a button ("Punch slot 7 of 10") and,
 * with `allowUndo`, so is the last punched one; a polite status announces
 * the new count, and focus moves on to the next slot so a keyboard can punch
 * the whole card without hunting for it. Slots are punched in order.
 *
 * The card is an object with its own colors, so it looks the same in both
 * themes: set the stock with `color` and the print with `ink`.
 */
const PunchCard = React.forwardRef<HTMLDivElement, PunchCardProps>(
  (
    {
      className,
      style,
      total: totalProp = 10,
      value: valueProp,
      defaultValue = 0,
      onValueChange,
      title,
      description,
      shape = "circle",
      columns: columnsProp = 5,
      color = "oklch(0.93 0.04 85)",
      ink = "oklch(0.29 0.035 55)",
      interactive = false,
      allowUndo = false,
      disabled = false,
      reward,
      labels: labelsProp,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const nextRef = React.useRef<HTMLButtonElement>(null);
    const undoRef = React.useRef<HTMLButtonElement>(null);
    const titleId = React.useId();
    const labels = { ...defaultLabels, ...labelsProp };

    const total = Number.isFinite(totalProp) ? Math.max(1, Math.floor(totalProp)) : 10;
    const [rawValue, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
    const value = Number.isFinite(rawValue)
      ? Math.min(total, Math.max(0, Math.floor(rawValue)))
      : 0;
    const hasReward = reward !== undefined && reward !== null && reward !== false;
    const cells = total + (hasReward ? 1 : 0);
    const columns = Math.min(
      cells,
      Number.isFinite(columnsProp) ? Math.max(1, Math.floor(columnsProp)) : 5
    );
    const rows = Math.ceil(cells / columns);
    const complete = value >= total;

    const [rtl, setRtl] = React.useState(false);
    React.useEffect(() => {
      const root = rootRef.current;
      if (root) setRtl(getComputedStyle(root).direction === "rtl");
    }, []);

    // The pieces that are falling right now, and what to tell a screen reader.
    const [chads, setChads] = React.useState<{ id: number; slot: number }[]>([]);
    const [announcement, setAnnouncement] = React.useState("");
    const previous = React.useRef(value);
    const chadId = React.useRef(0);
    const refocus = React.useRef(false);
    const statusLabel = labels.status(value, total);

    React.useEffect(() => {
      const before = previous.current;
      previous.current = value;
      if (before === value) return;
      setAnnouncement(statusLabel);

      if (refocus.current) {
        refocus.current = false;
        (nextRef.current ?? undoRef.current ?? rootRef.current)?.focus();
      }

      if (value < before) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      rootRef.current?.animate(
        [{ transform: "scale(1)" }, { transform: "scale(0.98)" }, { transform: "scale(1)" }],
        { duration: 160, easing: "ease-out" }
      );
      const fresh = Array.from({ length: Math.min(value - before, 8) }, (_, offset) => ({
        id: ++chadId.current,
        slot: value - 1 - offset,
      }));
      setChads((falling) => [...falling, ...fresh]);
    }, [value, statusLabel]);

    const act = (next: number, event: React.MouseEvent<HTMLButtonElement>) => {
      refocus.current = event.currentTarget === document.activeElement;
      setValue(next);
    };

    const active = interactive && !disabled;

    const renderShape = (pathProps: React.SVGProps<SVGPathElement>) => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="absolute size-(--punch-card-hole) overflow-visible"
      >
        <path
          d={shapes[shape]}
          fill="none"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          {...pathProps}
        />
      </svg>
    );

    const slotClasses = "relative grid aspect-square place-items-center";
    const buttonClasses =
      "cursor-pointer rounded-lg outline-none transition-[background-color] duration-150 ease-out hover:bg-[color-mix(in_oklab,var(--punch-card-ink)_7%,transparent)] focus-visible:ring-(--punch-card-ink) focus-visible:ring-2 focus-visible:ring-inset";
    const numberClasses =
      "relative font-medium text-[clamp(0.625rem,calc(var(--punch-card-hole)*0.36),1rem)] tabular-nums leading-none";

    const numbers = Array.from({ length: total }, (_, index) => index + 1);
    const slots = numbers.map((number) => {
      const slot = number - 1;
      const punched = slot < value;
      const next = active && slot === value;
      const undoable = active && allowUndo && slot === value - 1;

      const falling = chads
        .filter((chad) => chad.slot === slot)
        .map((chad) => (
          <svg
            key={chad.id}
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute z-10 size-(--punch-card-hole) animate-[punch-card-chad_650ms_cubic-bezier(0.5,0,1,0.7)_forwards] motion-reduce:hidden"
            style={
              { "--punch-card-drift": chad.id % 2 ? "0.75rem" : "-0.6rem" } as React.CSSProperties
            }
            onAnimationEnd={() =>
              setChads((falling) => falling.filter((other) => other.id !== chad.id))
            }
          >
            <path
              d={shapes[shape]}
              fill="var(--punch-card-color)"
              stroke={mixInk(30)}
              strokeWidth="0.75"
            />
          </svg>
        ));

      const face = punched ? (
        // The cut edge of the paper.
        renderShape({ stroke: mixInk(38), strokeWidth: 1 })
      ) : (
        <>
          {renderShape({
            stroke: mixInk(next ? 85 : 45),
            strokeWidth: next ? 1.5 : 1,
            strokeDasharray: next ? undefined : "3 3",
          })}
          <span className={cn(numberClasses, next ? "opacity-100" : "opacity-60")}>{number}</span>
        </>
      );

      if (next || undoable) {
        return (
          <button
            key={number}
            ref={next ? nextRef : undoRef}
            type="button"
            data-slot="punch-card-slot"
            data-state={punched ? "punched" : "next"}
            aria-pressed={punched}
            aria-label={(punched ? labels.undo : labels.punch)(number, total)}
            className={cn(slotClasses, buttonClasses)}
            onClick={(event) => act(punched ? value - 1 : value + 1, event)}
          >
            {face}
            {falling}
          </button>
        );
      }
      return (
        <span
          key={number}
          aria-hidden="true"
          data-slot="punch-card-slot"
          data-state={punched ? "punched" : "empty"}
          className={slotClasses}
        >
          {face}
          {falling}
        </span>
      );
    });

    const naming = title ? { "aria-labelledby": titleId } : { "aria-label": labels.name };

    return (
      <div
        ref={rootRef}
        tabIndex={-1}
        data-slot="punch-card"
        data-complete={complete ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        {...(interactive ? { role: "group", ...naming } : null)}
        className={cn(
          "relative w-full max-w-xs text-(--punch-card-ink) outline-none [filter:drop-shadow(0_1px_1px_rgb(0_0_0/0.14))_drop-shadow(0_10px_14px_rgb(0_0_0/0.16))] focus-visible:ring-2 focus-visible:ring-ring data-[disabled]:opacity-60",
          className
        )}
        style={
          { "--punch-card-color": color, "--punch-card-ink": ink, ...style } as React.CSSProperties
        }
        {...props}
      >
        {title || description ? (
          <div
            data-slot="punch-card-header"
            className="rounded-t-xl bg-(--punch-card-color) px-5 pt-4 pb-3"
          >
            {title ? (
              <div id={titleId} className="font-semibold text-base leading-tight tracking-tight">
                {title}
              </div>
            ) : null}
            {description ? (
              <p className="mt-1 text-pretty text-sm leading-snug opacity-75">{description}</p>
            ) : null}
          </div>
        ) : null}
        <div className="@container">
          <div
            data-slot="punch-card-slots"
            {...(interactive
              ? null
              : {
                  role: "progressbar",
                  "aria-valuemin": 0,
                  "aria-valuemax": total,
                  "aria-valuenow": value,
                  "aria-valuetext": statusLabel,
                  ...naming,
                })}
            className={cn("relative", (title || description) && "-mt-px")}
            style={
              {
                "--punch-card-hole": `calc(100cqw / ${columns} * ${HOLE})`,
              } as React.CSSProperties
            }
          >
            <div
              aria-hidden="true"
              className={cn(
                "absolute inset-0 rounded-b-xl bg-(--punch-card-color)",
                !(title || description) && "rounded-t-xl"
              )}
              style={holesMask(shape, value, columns, rows, rtl)}
            />
            {title || description ? (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 border-[color-mix(in_oklab,var(--punch-card-ink)_22%,transparent)] border-t border-dashed"
              />
            ) : null}
            <div
              className="relative grid"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {slots}
              {hasReward ? (
                <span
                  data-slot="punch-card-reward"
                  data-state={complete ? "earned" : "locked"}
                  className={cn(slotClasses, "group/reward")}
                >
                  {renderShape({
                    stroke: mixInk(85),
                    strokeWidth: 1.5,
                    className:
                      "fill-(--punch-card-ink) [fill-opacity:0] transition-[fill-opacity] duration-300 ease-out group-data-[state=earned]/reward:[fill-opacity:1]",
                  })}
                  <span
                    className={cn(
                      numberClasses,
                      "grid max-w-(--punch-card-hole) place-items-center text-center font-semibold transition-colors duration-300 ease-out group-data-[state=earned]/reward:text-(--punch-card-color) [&_svg]:size-[calc(var(--punch-card-hole)*0.5)]"
                    )}
                  >
                    {reward}
                  </span>
                </span>
              ) : null}
            </div>
          </div>
        </div>
        {interactive ? (
          <span role="status" className="sr-only">
            {announcement}
          </span>
        ) : null}
      </div>
    );
  }
);
PunchCard.displayName = "PunchCard";

export { PunchCard };
