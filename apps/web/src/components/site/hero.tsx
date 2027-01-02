import Link from "next/link";

import { ArrowUpRight } from "@/components/icons";
import { BenchMat } from "@/components/landing/bench-mat";
import { HeroInstall } from "@/components/landing/hero-install";
import { NOTCH_PATH } from "@/components/site/notch-path";
import { SiteHeader } from "@/components/site/site-header";
import { docsHref } from "@/config/site";

/*
 * The hero: the headline on a cutting mat, and the command that puts the first
 * component in your repo.
 *
 * The copy rises in one line after another. `animate-rise-in` is a CSS
 * animation (globals.css), so the sequence starts with the first paint
 * instead of waiting for hydration, and the largest text on the page is never
 * server-rendered invisible.
 */

export function Hero({ componentCount }: { componentCount?: number }) {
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

      <div className="relative isolate min-h-[calc(100svh-1.2rem)] w-full sm:min-h-[calc(100svh-2.4vw)] xl:min-h-[max(44rem,calc(100svh-2.4vw))]">
        {/* ---------- panel: rounded card on mobile, notched on lg+ ---------- */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl border border-border lg:rounded-none lg:border-0 lg:[-webkit-mask:url(#heroNotch)] lg:[mask:url(#heroNotch)]">
          <BenchMat />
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

        <div className="relative z-10 flex min-h-[inherit] flex-col items-center justify-center px-4 pt-28 pb-16 text-center sm:px-8 lg:pt-[max(7rem,12svh)]">
          <h1 className="animate-rise-in font-bold font-display text-[clamp(2.5rem,14.5vw,6rem)] leading-[0.88] tracking-[-0.035em] [--rise-delay:0.05s] [--rise-opacity:1] lg:text-[min(11vw,23svh)]">
            Own your
            <br />
            components.
          </h1>

          <p className="mt-6 max-w-[33rem] animate-rise-in text-pretty text-base text-foreground/90 [--rise-delay:0.14s] sm:text-lg">
            {componentCount ?? "100+"} React components, free and open source. Add one, and its
            source is copied into your repo for good.
          </p>

          <div className="mt-7 flex animate-rise-in flex-wrap items-center justify-center gap-3 [--rise-delay:0.23s]">
            <Link
              href="/components"
              className="group/cta relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-full bg-foreground px-4 sm:px-6 font-medium text-background text-sm outline-hidden transition-[color,scale] duration-300 ease-out hover:text-brand-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-96"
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
              className="inline-flex h-11 items-center justify-center rounded-full border border-foreground/15 bg-card px-4 sm:px-6 font-medium text-foreground text-sm outline-hidden transition-[background-color,scale] duration-150 ease-out hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-96"
            >
              Read the docs
            </Link>
          </div>

          <div className="mt-10 flex w-full animate-rise-in justify-center [--rise-delay:0.32s]">
            <HeroInstall />
          </div>
        </div>
      </div>
    </section>
  );
}
