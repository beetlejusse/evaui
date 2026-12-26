"use client";

import { ArrowDataTransferHorizontalIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { PixelFlame } from "@/components/ui/pixel-flame";
import { Versus } from "@/components/ui/versus";

/** Stands in for your API: the same handle always gives the same numbers. */
function lookUp(handle: string) {
  let code = 7;
  for (const character of handle) code = (code * 31 + character.charCodeAt(0)) % 100_003;
  return {
    tokens: 200_000_000 + (code % 900) * 9_000_000,
    spend: 40 + (code % 77) * 12,
    streak: 1 + (code % 41),
    sessions: 20 + (code % 230),
  };
}

const clean = (handle: FormDataEntryValue | null) =>
  String(handle ?? "")
    .replace(/^@/, "")
    .trim();

/** Shown until someone types two of their own. */
const example: [string, string] = ["mira", "tobias"];

/** Two names go in, a side-by-side comparison comes out. */
export default function CompareDuel() {
  const formRef = React.useRef<HTMLFormElement>(null);
  const [pair, setPair] = React.useState(example);

  const swap = () => {
    const form = formRef.current;
    const first = form?.elements.namedItem("first");
    const second = form?.elements.namedItem("second");
    if (!(first instanceof HTMLInputElement && second instanceof HTMLInputElement)) return;
    [first.value, second.value] = [second.value, first.value];
    setPair([pair[1], pair[0]]);
  };

  const a = lookUp(pair[0]);
  const b = lookUp(pair[1]);

  return (
    <section aria-labelledby="duel-title" className="bg-background py-16 text-foreground">
      <div className="mx-auto max-w-3xl px-6">
        <div className="rounded-3xl border bg-card px-5 py-10 text-center text-card-foreground sm:px-10">
          <PixelFlame paused className="mx-auto w-12" />
          <h2 id="duel-title" className="mt-4 font-medium text-3xl tracking-tight">
            Who used more?
          </h2>
          <p className="mt-2 text-muted-foreground">Put two handles head to head</p>
          <form
            ref={formRef}
            className="mt-7 flex flex-col items-center gap-3 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const first = clean(form.get("first"));
              const second = clean(form.get("second"));
              if (first && second) setPair([first, second]);
            }}
          >
            <Input
              name="first"
              aria-label="First handle"
              defaultValue={`@${example[0]}`}
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Swap the two handles"
              onClick={swap}
            >
              <HugeiconsIcon icon={ArrowDataTransferHorizontalIcon} aria-hidden="true" />
            </Button>
            <Input
              name="second"
              aria-label="Second handle"
              defaultValue={`@${example[1]}`}
              required
            />
            <Button type="submit" className="w-full sm:w-auto">
              Compare
            </Button>
          </form>
          <div aria-live="polite">
            <Versus
              className="mt-10 border-t pt-8"
              a={{ name: `@${pair[0]}`, avatar: <PixelAvatar seed={pair[0]} /> }}
              b={{ name: `@${pair[1]}`, avatar: <PixelAvatar seed={pair[1]} /> }}
              metrics={[
                { label: "Tokens", a: a.tokens, b: b.tokens },
                { label: "Spend", a: a.spend, b: b.spend, format: (value) => `$${value}` },
                { label: "Streak", a: a.streak, b: b.streak, format: (value) => `${value} d` },
                { label: "Sessions", a: a.sessions, b: b.sessions },
              ]}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
