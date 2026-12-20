"use client";

import { ArrowRight, ArrowUpRight } from "@/components/icons";
import Link from "next/link";

import { InstallCommand } from "@/components/registry/install-command";
import { GradientBars } from "@/components/site/backdrops/gradient-bars";
import { HeroWall } from "@/components/site/hero-wall";
import { SiteHeader } from "@/components/site/site-header";
import { docsHref } from "@/config/site";
import { usePauseOffscreen } from "@/hooks/use-pause-offscreen";

/*
 * The hero: the promise on one side, the product on the other. From 1280px
 * the copy stands on the left and a wall of live components fills the right;
 * below that the copy is centered and stands alone.
 *
 * The copy rises in one line after another. `animate-rise-in` is a CSS
 * animation (globals.css), so the sequence starts with the first paint
 * instead of waiting for hydration, and the largest text on the page is never
 * server-rendered invisible.
 */

const NOTCH_PATH =
  "M0 0.096 V0.982 C0 0.992 0.004 0.9985 0.012 0.9985 H0.988 C0.996 0.9985 1 0.992 1 0.982 V0.096 C1 0.086 0.996 0.08 0.988 0.08 H0.843 C0.835 0.08 0.83 0.073 0.83 0.06 V0.026 C0.83 0.018 0.826 0.012 0.818 0.012 L0.352 0.012 C0.344 0.012 0.339 0.018 0.339 0.026 V0.06 C0.339 0.073 0.334 0.08 0.326 0.08 H0.012 C0.004 0.08 0 0.086 0 0.096 Z";

export function Hero({ componentCount }: { componentCount?: number }) {
  const panelRef = usePauseOffscreen<HTMLDivElement>();

  return (
    <section className="relative -mt-20 w-full bg-background p-2 sm:p-[1.2%]">
      {/* mask definition (shapes the panel's notched top edge on lg+) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true" role="presentation">
        <defs>
          <mask id="heroNotch" maskContentUnits="objectBoundingBox">
            <rect width="1" height="1" fill="black" />
            <path d={NOTCH_PATH} fill="white" />
          </mask>
        </defs>
      </svg>

      <div className="relative isolate min-h-[calc(100svh-1.2rem)] w-full sm:min-h-[calc(100svh-2.4vw)]">
        {/* ---------- panel: rounded card on mobile, notched on lg+ ---------- */}
        <div
          ref={panelRef}
          className="absolute inset-0 overflow-hidden rounded-3xl border border-border lg:rounded-none lg:border-0 lg:[-webkit-mask:url(#heroNotch)] lg:[mask:url(#heroNotch)]"
        >
          {/* One backdrop: the brand bars, calmed by a single fade. */}
          <div className="absolute inset-0 opacity-50">
            <GradientBars bars={26} />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-background/60 via-background/10 to-background/60" />
        </div>

        {/* ---------- notch outline (border), lg+ only ---------- */}
        <svg
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full lg:block"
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

        <SiteHeader variant="hero" componentCount={componentCount} />

        {/* ---------- content ---------- */}
        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-1.2rem)] max-w-[100rem] items-center justify-center gap-12 px-5 py-24 text-center sm:min-h-[calc(100svh-2.4vw)] sm:px-8 xl:justify-between xl:px-[5%] xl:py-0">
          <div className="flex w-full min-w-0 flex-col items-center xl:w-auto xl:items-start xl:text-start">
            <Link
              href="/components"
              className="group/count mb-6 inline-flex animate-rise-in items-center gap-2 rounded-full border border-border bg-card/70 py-1 ps-1 pe-3 text-muted-foreground text-xs backdrop-blur-md [--rise-delay:0.05s] hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:mb-7 sm:text-sm"
            >
              <span className="rounded-full bg-primary px-2 py-0.5 font-medium text-primary-foreground tabular-nums">
                {componentCount ?? "100+"}
              </span>
              components, free and open source
              <ArrowRight className="size-3.5 rtl:-scale-x-100" />
            </Link>

            <h1 className="animate-rise-in font-display font-bold text-[2.75rem] leading-[0.92] tracking-[-0.02em] [--rise-delay:0.1s] sm:text-6xl md:text-7xl lg:text-8xl xl:text-[5.5rem] 2xl:text-[6.5rem] min-[1800px]:text-[7rem]">
              <span className="block text-foreground">Own your</span>
              <span className="block text-brand-text">components.</span>
            </h1>

            <p className="mt-6 max-w-[34rem] animate-rise-in text-pretty text-base text-muted-foreground [--rise-delay:0.19s] sm:mt-7 sm:text-lg 2xl:text-xl">
              Accessible React components with motion built in.{" "}
              <span className="text-foreground">
                Add one with the shadcn CLI and the source is yours to edit.
              </span>
            </p>

            <div className="mt-8 flex w-full max-w-md animate-rise-in flex-col items-stretch gap-3 [--rise-delay:0.28s] sm:w-auto sm:flex-row sm:items-center sm:justify-center xl:justify-start">
              <Link
                href="/components"
                className="group/cta relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-full bg-foreground px-6 font-medium text-background text-sm transition-colors duration-300 hover:text-brand-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 rounded-full bg-brand transition-transform duration-300 ease-out group-hover/cta:scale-y-100"
                />
                <span className="relative">Browse components</span>
                <ArrowUpRight className="relative size-4 transition-transform duration-300 ease-out group-hover/cta:rotate-45" />
              </Link>
              <Link
                href={docsHref()}
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card/70 px-6 font-medium text-foreground text-sm backdrop-blur-md transition-colors hover:bg-card focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Read the docs
              </Link>
            </div>

            <div className="mt-5 w-full max-w-md animate-rise-in [--rise-delay:0.37s]">
              <InstallCommand name="button" />
            </div>
          </div>

          {/* The product, live, beside the copy. */}
          <HeroWall className="hidden h-[calc(100svh-2.4vw)] w-[34rem] shrink-0 animate-rise-in pt-16 [--rise-delay:0.3s] xl:grid 2xl:w-[39rem] min-[1800px]:w-[48rem]" />
        </div>
      </div>
    </section>
  );
}
