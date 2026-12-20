"use client";

import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import * as React from "react";

import { cn } from "@/lib/utils";

const HoverCard = HoverCardPrimitive.Root;

const HoverCardTrigger = HoverCardPrimitive.Trigger;

export type HoverCardContentProps = React.ComponentPropsWithoutRef<
  typeof HoverCardPrimitive.Content
>;

/**
 * A preview card that floats next to a link while the pointer rests on it
 * (or the link has keyboard focus). Rendered in a portal, positioned against
 * the trigger, and flipped/shifted to stay inside the viewport.
 *
 * It is a convenience for sighted pointer users: the card never receives
 * focus, is not announced by screen readers, and does not open on touch.
 * Everything in it must also be reachable by following the trigger, which
 * should be a real link. It grows out of the trigger; with reduced motion it
 * only fades.
 */
const HoverCardContent = React.forwardRef<
  React.ComponentRef<typeof HoverCardPrimitive.Content>,
  HoverCardContentProps
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <HoverCardPrimitive.Portal>
    <HoverCardPrimitive.Content
      ref={ref}
      data-slot="hover-card-content"
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-64 max-w-[calc(100vw-2rem)] origin-(--radix-hover-card-content-transform-origin) rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden",
        "ease-out data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:duration-100",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "motion-safe:data-[state=closed]:zoom-out-96 motion-safe:data-[state=open]:zoom-in-96",
        "motion-safe:data-[side=bottom]:slide-in-from-top-2 motion-safe:data-[side=left]:slide-in-from-right-2 motion-safe:data-[side=right]:slide-in-from-left-2 motion-safe:data-[side=top]:slide-in-from-bottom-2",
        className
      )}
      {...props}
    />
  </HoverCardPrimitive.Portal>
));
HoverCardContent.displayName = "HoverCardContent";

export { HoverCard, HoverCardContent, HoverCardTrigger };
