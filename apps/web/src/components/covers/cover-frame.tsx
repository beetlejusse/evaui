import type { ReactNode } from "react";

import { GradientBars } from "@/components/site/backdrops/gradient-bars";
import { Logo, LogoMark } from "@/components/site/logo";
import { NOTCH_PATH } from "@/components/site/notch-path";
import { cn } from "@/lib/utils";

/**
 * The landing hero's panel at share-card size: 1200×630, always dark, with
 * the logo in the notch. Sizes are fixed because the only viewer is the
 * camera in scripts/covers.ts.
 */
export function CoverFrame({ children }: { children?: ReactNode }) {
  return (
    <div
      data-cover
      className="dark relative isolate h-[630px] w-[1200px] overflow-hidden bg-background text-foreground"
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true" role="presentation">
        <defs>
          <mask id="coverNotch" maskContentUnits="objectBoundingBox">
            <rect width="1" height="1" fill="black" />
            <path d={NOTCH_PATH} fill="white" />
          </mask>
        </defs>
      </svg>

      <div className="absolute inset-3.5">
        <div className="absolute inset-0 overflow-hidden [mask:url(#coverNotch)]">
          <div className="absolute inset-0 opacity-50">
            <GradientBars bars={26} />
          </div>
          <div className="absolute inset-0 bg-linear-to-b from-background/60 via-background/10 to-background/60" />
          {children}
        </div>
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          aria-hidden="true"
          role="presentation"
        >
          <path
            d={NOTCH_PATH}
            fill="none"
            stroke="var(--border)"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className="absolute start-6 top-3 flex h-10 items-center gap-2.5 text-[1.75rem]">
        <LogoMark />
        <Logo className="text-[1.75rem]" />
      </div>
    </div>
  );
}

/** A command or an address, set like something you would copy. */
export function CoverChip({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <p
      className={cn(
        "inline-flex h-12 w-fit shrink-0 items-center whitespace-nowrap rounded-xl border border-border bg-card/80 px-4 font-mono text-[1.0625rem] text-foreground",
        className
      )}
    >
      {children}
    </p>
  );
}
