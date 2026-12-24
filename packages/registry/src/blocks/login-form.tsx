"use client";

import { GithubIcon, GoogleIcon, ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DotGrid } from "@/components/ui/dot-grid";
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

/** Stands in for your auth call. Throw to show the message in the form. */
async function signIn(data: FormData) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (String(data.get("password")).length < 8) {
    throw new Error("That email and password do not match. Try again or reset your password.");
  }
}

/** A sign-in card with providers, a password toggle, and a visible error. */
export default function LoginForm() {
  const [visible, setVisible] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await signIn(new FormData(event.currentTarget));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-background px-6 py-16 text-foreground">
      <DotGrid className="[mask-image:radial-gradient(closest-side,transparent_35%,black)]" />

      <div className="w-full max-w-sm">
        <div className="text-center">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="mx-auto size-9 text-primary">
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              d="M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0"
            />
          </svg>
          <h1 className="mt-6 font-semibold text-2xl tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-muted-foreground text-sm">Your next brief lands on Monday.</p>
        </div>

        <div className="mt-8 rounded-2xl border bg-card p-6 shadow-xs sm:p-7">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline">
              <HugeiconsIcon icon={GithubIcon} strokeWidth={2} />
              GitHub
            </Button>
            <Button variant="outline">
              <HugeiconsIcon icon={GoogleIcon} strokeWidth={2} />
              Google
            </Button>
          </div>

          <FieldSeparator className="my-6">or</FieldSeparator>

          <form onSubmit={submit}>
            <FieldGroup className="gap-5">
              <Field>
                <FieldLabel htmlFor="login-email">Email</FieldLabel>
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  required
                />
              </Field>

              <Field invalid={error !== null}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="login-password">Password</FieldLabel>
                  <a
                    href="#reset"
                    className="rounded-sm text-muted-foreground text-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    Forgot it?
                  </a>
                </div>
                <div className="relative">
                  <Input
                    id="login-password"
                    name="password"
                    type={visible ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    aria-invalid={error !== null}
                    aria-describedby={error ? "login-error" : undefined}
                    className="pe-10"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={visible ? "Hide password" : "Show password"}
                    aria-pressed={visible}
                    onClick={() => setVisible((current) => !current)}
                    className="absolute end-1 top-1 size-7 text-muted-foreground"
                  >
                    <HugeiconsIcon icon={visible ? ViewOffSlashIcon : ViewIcon} strokeWidth={2} />
                  </Button>
                </div>
                <FieldError id="login-error">{error}</FieldError>
              </Field>

              <Field orientation="horizontal">
                <Checkbox id="login-remember" name="remember" defaultChecked />
                <FieldLabel htmlFor="login-remember" className="font-normal">
                  Keep me signed in
                </FieldLabel>
              </Field>

              <Button type="submit" size="lg" disabled={pending} className="w-full">
                {pending ? <Spinner /> : null}
                {pending ? "Signing in" : "Sign in"}
              </Button>
            </FieldGroup>
          </form>
        </div>

        <p className="mt-6 text-center text-muted-foreground text-sm">
          New here?{" "}
          <a
            href="#signup"
            className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Create an account
          </a>
        </p>
      </div>
    </main>
  );
}
