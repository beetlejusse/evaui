import { Slot, Slottable } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

export type TilePackProps = React.ComponentPropsWithoutRef<"ul">;

/** A loose row of tilted tiles, for the tools or brands that belong together. */
const TilePack = React.forwardRef<HTMLUListElement, TilePackProps>(
  ({ className, ...props }, ref) => (
    <ul
      ref={ref}
      data-slot="tile-pack"
      className={cn(
        "flex flex-wrap items-end justify-center gap-x-3 gap-y-4 [&>li:nth-child(3n)]:[--tilt:-5deg] [&>li:nth-child(4n)]:[--tilt:10deg] [&>li:nth-child(even)]:[--tilt:7deg]",
        className
      )}
      {...props}
    />
  )
);
TilePack.displayName = "TilePack";

export interface TilePackItemProps extends React.ComponentPropsWithoutRef<"li"> {
  /** Name of the tool. Read aloud, and shown when `caption` is set. */
  label: string;
  /** Show the name below the tile, with an optional second line. */
  caption?: boolean | React.ReactNode;
  /** Draw this tile larger than the others. */
  size?: "default" | "lg";
  /** Pass a link as the child to make the tile clickable. */
  asChild?: boolean;
}

/** One tile. It straightens and lifts under the pointer or on keyboard focus. */
const TilePackItem = React.forwardRef<HTMLLIElement, TilePackItemProps>(
  ({ className, label, caption, size = "default", asChild = false, children, ...props }, ref) => {
    const Tile = asChild ? Slot : "span";
    return (
      <li
        ref={ref}
        data-slot="tile-pack-item"
        className={cn("flex flex-col items-center gap-2 text-center [--tilt:-9deg]", className)}
        {...props}
      >
        <Tile
          className={cn(
            "grid rotate-(--tilt) place-items-center rounded-xl border bg-gradient-to-b from-card to-muted text-foreground shadow-sm outline-none transition-[rotate,translate,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1.5 hover:rotate-0 hover:shadow-lg focus-visible:-translate-y-1.5 focus-visible:rotate-0 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none",
            size === "lg" ? "size-18 [&_svg]:size-9" : "size-15 [&_svg]:size-7"
          )}
        >
          {caption ? null : <span className="sr-only">{label}</span>}
          <Slottable>{children}</Slottable>
        </Tile>
        {caption ? (
          <span className="text-muted-foreground text-xs">
            <span className="block">{label}</span>
            {caption === true ? null : (
              <span className="mt-0.5 block font-medium text-foreground text-sm tabular-nums">
                {caption}
              </span>
            )}
          </span>
        ) : null}
      </li>
    );
  }
);
TilePackItem.displayName = "TilePackItem";

export { TilePack, TilePackItem };
