"use client";

import { Check, Copy, X } from "@/components/icons";
import { cn } from "@/lib/utils";

import { copyAnnouncement, useCopy } from "./use-copy";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
  /** Called after the clipboard accepted the value. */
  onCopied?: () => void;
}

/** The three icons share one cell and cross-fade, so the swap reads as one change. */
const iconBase =
  "col-start-1 row-start-1 size-3.5 transition-[opacity,scale,filter] duration-200 ease-out motion-reduce:transition-opacity";
const shown = "scale-100 opacity-100 blur-0";
const hidden = "scale-50 opacity-0 blur-[2px] motion-reduce:scale-100 motion-reduce:blur-0";

/**
 * An icon button that copies `value`. Its name stays the same while the icon
 * changes, and the outcome (copied, or the clipboard refused) is announced from
 * a status region beside it rather than by renaming the button.
 */
export function CopyButton({ value, label = "Copy", className, onCopied }: CopyButtonProps) {
  const { state, copy } = useCopy(value);

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          if ((await copy()) === "copied") onCopied?.();
        }}
        aria-label={label}
        data-copied={state === "copied"}
        title={state === "failed" ? copyAnnouncement.failed : undefined}
        className={cn(
          "inline-grid size-8 shrink-0 place-items-center rounded-md border border-input/60 bg-background/60 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <Copy aria-hidden className={cn(iconBase, state === "idle" ? shown : hidden)} />
        <Check
          aria-hidden
          className={cn(iconBase, "text-brand-text", state === "copied" ? shown : hidden)}
        />
        <X
          aria-hidden
          className={cn(iconBase, "text-destructive", state === "failed" ? shown : hidden)}
        />
      </button>
      <span role="status" className="sr-only">
        {copyAnnouncement[state]}
      </span>
    </>
  );
}
