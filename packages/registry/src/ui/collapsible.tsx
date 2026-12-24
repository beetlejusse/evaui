"use client";

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import * as React from "react";

import { cn } from "@/lib/utils";

export type CollapsibleProps = React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Root>;

/**
 * A single section that expands and collapses. Built on Radix Collapsible.
 *
 * Unstyled on purpose: compose the trigger and the content into whatever
 * layout you need. Works controlled (`open` / `onOpenChange`) or
 * uncontrolled (`defaultOpen`); `disabled` locks the current state.
 */
const Collapsible = React.forwardRef<
  React.ComponentRef<typeof CollapsiblePrimitive.Root>,
  CollapsibleProps
>(({ className, ...props }, ref) => (
  <CollapsiblePrimitive.Root
    ref={ref}
    data-slot="collapsible"
    className={cn(className)}
    {...props}
  />
));
Collapsible.displayName = "Collapsible";

export type CollapsibleTriggerProps = React.ComponentPropsWithoutRef<
  typeof CollapsiblePrimitive.Trigger
>;

/**
 * The button that toggles the section. It reports `aria-expanded` and points
 * at the content with `aria-controls`. Unstyled; use `asChild` to put the
 * behavior on your own button.
 */
const CollapsibleTrigger = React.forwardRef<
  React.ComponentRef<typeof CollapsiblePrimitive.Trigger>,
  CollapsibleTriggerProps
>(({ className, ...props }, ref) => (
  <CollapsiblePrimitive.Trigger
    ref={ref}
    data-slot="collapsible-trigger"
    className={cn(className)}
    {...props}
  />
));
CollapsibleTrigger.displayName = "CollapsibleTrigger";

export type CollapsibleContentProps = React.ComponentPropsWithoutRef<
  typeof CollapsiblePrimitive.Content
>;

/**
 * The region that is shown and hidden. Animates its height open and closed
 * (with reduced motion it fades instead), and is removed from the DOM while
 * closed unless `forceMount` is set. Put padding on a child element, not on
 * the content, to keep the animation smooth; the region clips while it
 * animates, so keep focusable content clear of its edges.
 */
const CollapsibleContent = React.forwardRef<
  React.ComponentRef<typeof CollapsiblePrimitive.Content>,
  CollapsibleContentProps
>(({ className, ...props }, ref) => (
  <CollapsiblePrimitive.Content
    ref={ref}
    data-slot="collapsible-content"
    className={cn(
      "overflow-hidden",
      "motion-safe:data-[state=closed]:animate-collapsible-up motion-safe:data-[state=open]:animate-collapsible-down",
      "motion-reduce:data-[state=closed]:animate-out motion-reduce:data-[state=open]:animate-in motion-reduce:data-[state=closed]:fade-out-0 motion-reduce:data-[state=open]:fade-in-0",
      className
    )}
    {...props}
  />
));
CollapsibleContent.displayName = "CollapsibleContent";

export { Collapsible, CollapsibleContent, CollapsibleTrigger };
