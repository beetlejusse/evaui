import * as React from "react";

import { cn } from "@/lib/utils";

export interface LiveIndicatorProps extends React.ComponentPropsWithoutRef<"span"> {
  /** What the dot reports. */
  status?: "live" | "away" | "down" | "offline";
  /** Send a ring out from the dot. On by default while live. */
  pulse?: boolean;
}

const tones = {
  live: "text-emerald-500",
  away: "text-amber-500",
  down: "text-red-500",
  offline: "text-muted-foreground/60",
} as const;

/** A status dot with its text. Always say the status in words: color alone is not enough. */
const LiveIndicator = React.forwardRef<HTMLSpanElement, LiveIndicatorProps>(
  ({ className, status = "live", pulse = status === "live", children, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="live-indicator"
      data-status={status}
      className={cn("inline-flex items-center gap-2 text-muted-foreground text-xs", className)}
      {...props}
    >
      <span aria-hidden="true" className={cn("relative size-2 shrink-0", tones[status])}>
        {pulse ? (
          <span className="absolute inset-0 animate-[live-indicator-ring_2s_ease-out_infinite] rounded-full bg-current motion-reduce:animate-none motion-reduce:opacity-0" />
        ) : null}
        <span className="absolute inset-0 rounded-full bg-current" />
      </span>
      {children}
    </span>
  )
);
LiveIndicator.displayName = "LiveIndicator";

export { LiveIndicator };
