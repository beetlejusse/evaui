"use client";

import { Slot, Slottable } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface HaloButtonProps extends React.ComponentPropsWithoutRef<"button"> {
  /** CSS color of the light. */
  haloColor?: string;
  /** Seconds the light takes to go around once. */
  duration?: number;
  /** Hold the travelling light where it is. */
  paused?: boolean;
  /** Render the child element, such as a link, instead of a `button`. */
  asChild?: boolean;
}

/**
 * A pill with a light travelling around its edge. Under the pointer a second
 * light follows the cursor. With reduced motion the edge glows evenly instead.
 */
const HaloButton = React.forwardRef<HTMLButtonElement, HaloButtonProps>(
  (
    {
      className,
      style,
      haloColor = "var(--primary)",
      duration = 5,
      paused = false,
      asChild = false,
      type,
      onPointerMove,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        data-slot="halo-button"
        type={asChild ? type : (type ?? "button")}
        className={cn(
          "group/halo relative isolate inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 font-medium text-foreground text-sm outline-none transition-transform duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:size-4",
          className
        )}
        style={
          {
            "--halo": haloColor,
            "--halo-duration": `${duration}s`,
            ...style,
          } as React.CSSProperties
        }
        onPointerMove={(event: React.PointerEvent<HTMLButtonElement>) => {
          const box = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--halo-x", `${event.clientX - box.left}px`);
          event.currentTarget.style.setProperty("--halo-y", `${event.clientY - box.top}px`);
          onPointerMove?.(event);
        }}
        {...props}
      >
        <span
          aria-hidden="true"
          className="-z-20 pointer-events-none absolute inset-0 rounded-full"
        >
          <span
            className={cn(
              "absolute top-0 left-0 h-4 w-14 animate-[halo-button-orbit_var(--halo-duration)_linear_infinite] rounded-full bg-(--halo) opacity-80 blur-md [offset-path:rect(0_100%_100%_0_round_999px)] group-disabled/halo:hidden motion-reduce:hidden",
              paused && "[animation-play-state:paused]"
            )}
          />
          <span className="absolute inset-0 hidden rounded-full opacity-50 shadow-[0_0_18px_var(--halo)] motion-reduce:block" />
          <span className="-inset-2 absolute rounded-full bg-[radial-gradient(3.5rem_circle_at_calc(var(--halo-x,50%)_+_0.5rem)_calc(var(--halo-y,50%)_+_0.5rem),var(--halo),transparent)] opacity-0 blur-md transition-opacity duration-300 group-hover/halo:opacity-70" />
        </span>
        <span
          aria-hidden="true"
          className="-z-10 pointer-events-none absolute inset-0 rounded-full border bg-card transition-colors group-hover/halo:bg-accent"
        />
        <Slottable>{children}</Slottable>
      </Comp>
    );
  }
);
HaloButton.displayName = "HaloButton";

export { HaloButton };
