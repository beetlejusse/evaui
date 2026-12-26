"use client";

import { ArrowRight02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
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
import { cn } from "@/lib/utils";

const LAUNCH = { date: "2027-03-20T08:00:00Z", label: "20 March 2027" };

/** Text that follows the headline in. Add a delay for its place in the line. */
const FOLLOW =
  "transition-[opacity,translate,filter] duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-3 starting:opacity-0 starting:blur-[4px] motion-reduce:transition-none";

const LINK =
  "rounded-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Stands in for your own endpoint. */
async function join(email: string) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return email;
}

/** A planet and its ring. */
function Mark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6 shrink-0">
      <circle cx="12" cy="12" r="5.5" className="fill-primary" />
      <path
        d="M17.2 8.6c3 .3 5 1.2 5.2 2.4.3 2-4.2 4.4-10 5.4-5.7 1-10.5.2-10.8-1.8-.2-1.2 1.4-2.6 4.2-3.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WaitlistScreen() {
  const [paused, setPaused] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [joined, setJoined] = React.useState<{ email: string; x: number; y: number } | null>(null);
  const confirmation = React.useRef<HTMLDivElement>(null);

  // The form had the focus and is gone. Its answer takes over, and is read out.
  React.useEffect(() => {
    if (joined) confirmation.current?.focus({ preventScroll: true });
  }, [joined]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    const email = await join(String(new FormData(form).get("email")));
    // Your letter takes off from the end of the field.
    const box = form.getBoundingClientRect();
    setJoined({ email, x: box.right - box.height, y: box.top + box.height / 2 });
    setPending(false);
  }

  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-hidden bg-background text-foreground">
      <Starfield
        paused={paused}
        density={1.8}
        className="hidden opacity-60 [mask-image:linear-gradient(to_bottom,black_40%,rgb(0_0_0/0.12)_60%)] min-[60rem]:[mask-image:linear-gradient(to_right,rgb(0_0_0/0.12)_25%,black_55%)] dark:block"
      />
      <Orbit
        paused={paused}
        launch={joined}
        className="-z-10 -right-[38%] sm:-right-[34%] min-[60rem]:-right-[13%] absolute top-[-26vw] w-[150%] sm:top-[-19vw] sm:w-[128%] min-[60rem]:top-[47%] min-[60rem]:w-[78%] min-[60rem]:-translate-y-1/2"
      />

      <header className="flex items-center justify-between px-6 py-6 sm:px-10">
        <a
          href="/"
          className={cn(LINK, "flex items-center gap-2.5 font-semibold text-lg tracking-tight")}
        >
          <Mark />
          Perigee
        </a>
        <a
          href="mailto:hello@example.com"
          className={cn(
            LINK,
            "-m-2 p-2 text-muted-foreground text-sm underline-offset-4 hover:text-foreground hover:underline"
          )}
        >
          Write to us
        </a>
      </header>

      <div className="flex flex-1 flex-col justify-end px-6 pt-[74vw] pb-12 sm:px-10 sm:pt-[58vw] min-[60rem]:justify-center min-[60rem]:py-12">
        <TextReveal
          as="h1"
          trigger="mount"
          effect="mask"
          duration={1}
          stagger={0.1}
          className="max-w-3xl font-medium text-[clamp(3rem,16.5vw,3.75rem)] leading-[0.92] tracking-[-0.055em] sm:text-8xl min-[60rem]:text-[clamp(5rem,8.4vw,8.25rem)]"
        >
          Mail,
          <br />
          once a day.
        </TextReveal>
        <p
          className={cn(
            FOLLOW,
            "mt-7 max-w-md text-pretty text-lg text-muted-foreground leading-relaxed delay-300"
          )}
        >
          Perigee holds your email in orbit until the hour you choose, then lets all of it land at
          once. The other twenty-three are yours.
        </p>

        {/* One height for both states, so joining moves nothing. */}
        <div className={cn(FOLLOW, "mt-9 min-h-24 max-w-md delay-400")}>
          {joined ? (
            <div
              ref={confirmation}
              tabIndex={-1}
              className={cn(FOLLOW, "flex min-h-14 items-center gap-4 outline-none")}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.25} className="size-5" />
              </span>
              <p className="min-w-0 text-pretty">
                <span className="block font-medium">Your letter is in orbit.</span>
                <span className="wrap-break-word text-muted-foreground">
                  We will write to {joined.email} once, on the day it opens.
                </span>
              </p>
            </div>
          ) : (
            <form onSubmit={submit}>
              <label htmlFor="waitlist-email" className="sr-only">
                Email
              </label>
              <div className="flex gap-2 rounded-full border border-foreground/15 bg-card/70 p-1.5 shadow-black/5 shadow-lg backdrop-blur-md transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 dark:shadow-black/30">
                <Input
                  id="waitlist-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-describedby="waitlist-hint"
                  className="h-11 border-0 bg-transparent px-4 shadow-none focus-visible:ring-0 sm:text-base dark:bg-transparent"
                />
                <Button type="submit" disabled={pending} className="h-11 rounded-full ps-5 pe-4">
                  Join the list
                  {pending ? (
                    <Spinner />
                  ) : (
                    <HugeiconsIcon
                      icon={ArrowRight02Icon}
                      strokeWidth={2}
                      className="rtl:-scale-x-100"
                    />
                  )}
                </Button>
              </div>
              <p id="waitlist-hint" className="mt-3 ps-[1.4375rem] text-muted-foreground text-sm">
                One email on launch day. Nothing else, ever.
              </p>
            </form>
          )}
        </div>
      </div>

      <footer className="mx-6 flex min-h-20 items-center justify-between gap-6 border-t py-4 sm:mx-10">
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
