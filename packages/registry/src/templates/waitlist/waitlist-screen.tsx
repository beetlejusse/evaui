"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { Spinner } from "@/components/ui/spinner";
import { Starfield } from "@/components/ui/starfield";
import { TextReveal } from "@/components/ui/text-reveal";
import { Countdown } from "@/components/waitlist/countdown";
import { Orbit } from "@/components/waitlist/orbit";

const LAUNCH = { date: "2027-03-20T08:00:00Z", label: "20 March 2027" };

/** Stands in for your own endpoint. */
async function join(email: string) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return email;
}

export function WaitlistScreen() {
  const [paused, setPaused] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [joined, setJoined] = React.useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    setPending(true);
    setJoined(await join(email));
    setPending(false);
  }

  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-hidden bg-background text-foreground">
      <Starfield paused={paused} density={1.6} className="opacity-70" />
      <Orbit
        paused={paused}
        className="-z-10 -right-[22%] lg:-right-[4%] pointer-events-none absolute top-[4%] w-[115%] max-w-none opacity-60 sm:w-[88%] lg:top-1/2 lg:w-[58%] lg:-translate-y-1/2 lg:opacity-100"
      />

      <header className="flex items-center justify-between px-6 py-6 sm:px-10">
        <a
          href="/"
          className="rounded-sm font-semibold text-lg tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Perigee
        </a>
        <a
          href="mailto:hello@example.com"
          className="rounded-sm text-muted-foreground text-sm underline-offset-4 outline-none transition-colors hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Write to us
        </a>
      </header>

      <div className="flex flex-1 flex-col justify-end px-6 pt-64 pb-14 sm:px-10 sm:pt-80 lg:justify-center lg:py-16">
        <TextReveal
          as="h1"
          trigger="mount"
          effect="mask"
          duration={1}
          stagger={0.1}
          className="max-w-3xl font-semibold text-6xl leading-[0.92] tracking-[-0.05em] sm:text-8xl xl:text-9xl"
        >
          Mail,
          <br />
          once a day.
        </TextReveal>
        <p className="mt-6 max-w-md text-lg text-muted-foreground leading-relaxed">
          Perigee holds your email until the hour you choose, then lets all of it land at once. The
          other twenty-three are yours.
        </p>

        <div className="mt-9 max-w-md">
          {joined ? (
            <p className="flex min-h-12 items-center gap-3 text-pretty">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} className="size-4" />
              </span>
              <span>You are on the list. We will write to {joined} once, on the day it opens.</span>
            </p>
          ) : (
            <form onSubmit={submit}>
              <label htmlFor="waitlist-email" className="sr-only">
                Email
              </label>
              <div className="flex gap-1.5 rounded-full border bg-background/60 p-1.5 backdrop-blur-sm transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                <Input
                  id="waitlist-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-describedby="waitlist-hint"
                  className="h-10 border-0 bg-transparent px-4 shadow-none focus-visible:ring-0 dark:bg-transparent"
                />
                <Button type="submit" size="lg" disabled={pending} className="rounded-full">
                  {pending ? <Spinner /> : null}
                  Join the list
                </Button>
              </div>
              <p id="waitlist-hint" className="mt-3 text-muted-foreground text-sm">
                One email on launch day. Nothing else, ever.
              </p>
            </form>
          )}
          <p aria-live="polite" className="sr-only">
            {joined ? "You are on the list." : ""}
          </p>
        </div>
      </div>

      <footer className="flex items-end justify-between gap-6 px-6 pb-6 sm:px-10 sm:pb-8">
        <Countdown to={LAUNCH.date} />
        <div className="flex items-center gap-4">
          <p className="hidden text-muted-foreground text-sm sm:block">
            Opens <time dateTime={LAUNCH.date}>{LAUNCH.label}</time>
          </p>
          <MotionToggle paused={paused} onPausedChange={setPaused} label="background" />
        </div>
      </footer>
    </main>
  );
}
