"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { DitherBackground } from "@/components/ui/dither-background";
import { Input } from "@/components/ui/input";
import { MotionToggle } from "@/components/ui/motion-toggle";

/** A closing call to action with an email field, over dithered water. */
export default function CtaPanel() {
  const [paused, setPaused] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  return (
    <section
      aria-labelledby="cta-title"
      className="bg-background px-6 py-20 text-foreground sm:py-28"
    >
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl border bg-card px-6 pt-16 pb-52 sm:px-14 sm:pt-20 sm:pb-64">
        <DitherBackground
          paused={paused}
          level={0.42}
          className="top-auto h-52 [mask-image:linear-gradient(to_bottom,transparent,black_35%)] sm:h-64"
        />

        <div className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
          <h2
            id="cta-title"
            className="max-w-xl text-balance font-semibold text-4xl leading-[1.02] tracking-[-0.03em] sm:text-6xl"
          >
            Next Monday, read one page instead
          </h2>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <label htmlFor="cta-email" className="font-medium text-sm">
              Work email
            </label>
            <div className="mt-2 flex gap-2">
              <Input
                id="cta-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="h-10 bg-background"
              />
              <Button type="submit" size="lg">
                Start free
              </Button>
            </div>
            <p
              aria-live="polite"
              className="mt-3 flex items-center gap-1.5 text-muted-foreground text-sm"
            >
              {sent ? (
                <>
                  <HugeiconsIcon
                    icon={Tick02Icon}
                    strokeWidth={2}
                    className="size-4 text-primary"
                  />
                  Check your inbox for the link.
                </>
              ) : (
                "Free for two sources. No card needed."
              )}
            </p>
          </form>
        </div>

        <MotionToggle
          paused={paused}
          onPausedChange={setPaused}
          label="background"
          className="absolute end-4 bottom-4"
        />
      </div>
    </section>
  );
}
