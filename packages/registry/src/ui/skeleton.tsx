import * as React from "react";

import { cn } from "@/lib/utils";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * A pulsing placeholder that holds the shape of content while it loads.
 * Size and round it with classes so it matches what will replace it. Tinted
 * with the text color, so it stays a neutral gray on any surface and theme.
 *
 * Purely visual: it has no role and no text. Put `aria-busy="true"` on the
 * region that is loading (and remove it when the content arrives) so
 * assistive tech knows to wait, and add `aria-hidden="true"` to a group of
 * skeletons that would otherwise be read as empty elements. The pulse stops
 * for users who prefer reduced motion.
 */
const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="skeleton"
    className={cn(
      "animate-pulse rounded-md bg-foreground/10 motion-reduce:animate-none",
      className
    )}
    {...props}
  />
));
Skeleton.displayName = "Skeleton";

export { Skeleton };
