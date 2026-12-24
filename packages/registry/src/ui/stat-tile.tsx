import * as React from "react";

import { cn } from "@/lib/utils";

export interface StatTileProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  /** What the number counts. */
  label: React.ReactNode;
  /** The number, already formatted. */
  value: React.ReactNode;
  /** A small icon in the corner. */
  icon?: React.ReactNode;
  /** A short note in a chip, such as a change since last week. */
  note?: React.ReactNode;
  /** Whether the note is good news. */
  tone?: "positive" | "negative" | "neutral";
  /** Quiet text below the value. */
  hint?: React.ReactNode;
  /** `inset` sits inside a card. */
  variant?: "card" | "inset";
  /** Where the text sits. */
  align?: "start" | "center";
}

const tones = {
  positive: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  negative: "bg-destructive/10 text-destructive",
  neutral: "bg-muted text-muted-foreground",
} as const;

/** One figure with its label. Put several in a `StatTileGroup`. */
const StatTile = React.forwardRef<HTMLDivElement, StatTileProps>(
  (
    {
      className,
      label,
      value,
      icon,
      note,
      tone = "neutral",
      hint,
      variant = "card",
      align = "start",
      ...props
    },
    ref
  ) => (
    <div
      ref={ref}
      data-slot="stat-tile"
      className={cn(
        "relative flex min-w-0 flex-col gap-1",
        variant === "card"
          ? "rounded-xl border bg-card p-4 text-card-foreground"
          : "rounded-lg bg-muted/60 px-3 py-2.5",
        align === "center" && "items-center text-center",
        className
      )}
      {...props}
    >
      <dt className={cn("text-muted-foreground", variant === "card" ? "text-sm" : "text-xs")}>
        {label}
      </dt>
      <dd
        className={cn(
          "truncate font-medium tabular-nums tracking-tight",
          variant === "card" ? "text-2xl" : "text-base"
        )}
      >
        {value}
      </dd>
      {note ? (
        <dd className={cn("mt-1 w-fit rounded-md px-1.5 py-0.5 font-medium text-xs", tones[tone])}>
          {note}
        </dd>
      ) : null}
      {hint ? <dd className="text-muted-foreground text-xs">{hint}</dd> : null}
      {icon ? (
        <dd
          aria-hidden="true"
          className="absolute end-4 top-4 text-muted-foreground [&_svg]:size-4"
        >
          {icon}
        </dd>
      ) : null}
    </div>
  )
);
StatTile.displayName = "StatTile";

export interface StatTileGroupProps extends React.ComponentPropsWithoutRef<"dl"> {
  /** Narrowest a tile may get before the row wraps. Any CSS length. */
  minWidth?: string;
}

/** Lays tiles out in equal columns, as many as fit. */
const StatTileGroup = React.forwardRef<HTMLDListElement, StatTileGroupProps>(
  ({ className, style, minWidth = "9rem", ...props }, ref) => (
    <dl
      ref={ref}
      data-slot="stat-tile-group"
      className={cn("grid w-full gap-3", className)}
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(min(${minWidth}, 100%), 1fr))`,
        ...style,
      }}
      {...props}
    />
  )
);
StatTileGroup.displayName = "StatTileGroup";

export { StatTile, StatTileGroup };
