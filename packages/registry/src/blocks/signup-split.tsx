"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MeshGradient } from "@/components/ui/mesh-gradient";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { cn } from "@/lib/utils";

const rules = [
  { label: "12 characters or more", test: (value: string) => value.length >= 12 },
  { label: "A number or a symbol", test: (value: string) => /[^A-Za-z\s]/.test(value) },
  {
    label: "Upper and lower case",
    test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value),
  },
];

/** Account creation beside a moving gradient and a customer quote. */
export default function SignupSplit() {
  const [paused, setPaused] = React.useState(false);
  const [password, setPassword] = React.useState("");

  return (
    <main className="grid min-h-svh bg-background p-3 text-foreground lg:grid-cols-2">
      <div className="flex flex-col px-6 py-10 sm:px-10">
        <a
          href="#home"
          className="flex w-fit items-center gap-2 rounded-sm font-semibold text-lg tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <AppLogo className="size-7" />
          <AppName fallback="Your app" />
        </a>

        <div className="my-auto w-full max-w-sm self-center py-12">
          <h1 className="text-balance font-semibold text-3xl tracking-tight">
            Get your first brief this Monday
          </h1>
          <p className="mt-2 text-muted-foreground">Connect one source and we write from there.</p>

          <form className="mt-8" onSubmit={(event) => event.preventDefault()}>
            <FieldGroup className="gap-5">
              <Field>
                <FieldLabel htmlFor="signup-name">Name</FieldLabel>
                <Input id="signup-name" name="name" autoComplete="name" required />
              </Field>
              <Field>
                <FieldLabel htmlFor="signup-email">Work email</FieldLabel>
                <Input id="signup-email" name="email" type="email" autoComplete="email" required />
                <FieldDescription>Briefs are sent here.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="signup-password">Password</FieldLabel>
                <Input
                  id="signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-describedby="signup-rules"
                />
                <ul id="signup-rules" className="mt-1 space-y-1.5 text-sm">
                  {rules.map((rule) => {
                    const met = rule.test(password);
                    return (
                      <li
                        key={rule.label}
                        className={cn(
                          "flex items-center gap-2 transition-colors",
                          met ? "text-foreground" : "text-muted-foreground"
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-4 place-items-center rounded-full border transition-colors",
                            met && "border-transparent bg-primary text-primary-foreground"
                          )}
                        >
                          {met ? (
                            <HugeiconsIcon icon={Tick02Icon} strokeWidth={3} className="size-2.5" />
                          ) : null}
                        </span>
                        {rule.label}
                        <span className="sr-only">{met ? "(met)" : "(not met yet)"}</span>
                      </li>
                    );
                  })}
                </ul>
              </Field>
              <Button type="submit" size="lg" className="mt-2 w-full">
                Create account
              </Button>
            </FieldGroup>
          </form>

          <p className="mt-5 text-muted-foreground text-sm">
            By creating an account you agree to the{" "}
            <a href="#terms" className="underline underline-offset-4 hover:text-foreground">
              terms
            </a>{" "}
            and{" "}
            <a href="#privacy" className="underline underline-offset-4 hover:text-foreground">
              privacy policy
            </a>
            .
          </p>
        </div>

        <p className="text-muted-foreground text-sm">
          Already have an account?{" "}
          <a href="#login" className="font-medium text-foreground underline underline-offset-4">
            Sign in
          </a>
        </p>
      </div>

      <div className="relative isolate hidden flex-col justify-end overflow-hidden rounded-2xl p-12 lg:flex">
        <MeshGradient paused={paused} />
        <div
          aria-hidden="true"
          className="-z-10 absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/65 to-transparent"
        />
        <figure className="max-w-lg text-white">
          <blockquote className="text-balance font-medium text-3xl leading-tight tracking-tight">
            Our Monday meeting went from an hour to fifteen minutes. The brief is the agenda.
          </blockquote>
          <figcaption className="mt-6 text-sm text-white/80">
            Jonas Weil, founder of Foldspace
          </figcaption>
        </figure>
        <MotionToggle
          paused={paused}
          onPausedChange={setPaused}
          label="background"
          className="absolute end-5 bottom-5"
        />
      </div>
    </main>
  );
}
