"use client";

import { cn } from "@/lib/utils";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { AppIcon } from "./app-icons";
import { SettingRow, Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

const syncs = [
  { icon: "mail", name: "Mail", detail: "4,812 messages", state: "done" },
  { icon: "calendar", name: "Calendar", detail: "Reading 2026…", state: "busy" },
  { icon: "storage", name: "Files", detail: "Up next", state: "waiting" },
] as const;

function SpinnerDemo() {
  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="flex items-center gap-4 p-5">
        <Spinner className="size-7 text-primary" />
        <div>
          <p className="font-semibold">Setting up your account</p>
          <p className="mt-0.5 text-muted-foreground text-sm">About a minute left</p>
        </div>
      </div>
      <ul className="border-t">
        {syncs.map(({ icon, name, detail, state }) => (
          <li
            key={name}
            className={cn(
              "flex items-center gap-3 px-5 py-3 not-last:border-b",
              state === "waiting" && "opacity-60"
            )}
          >
            <AppIcon name={icon} className="size-9" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium">{name}</p>
              <p className="text-muted-foreground">{detail}</p>
            </div>
            {state === "done" ? (
              <HugeiconsIcon
                icon={Tick02Icon}
                strokeWidth={2.5}
                role="img"
                aria-label="Done"
                className="size-4.5 text-emerald-700 dark:text-emerald-400"
              />
            ) : null}
            {state === "busy" ? <Spinner aria-label={`Syncing ${name}`} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SpinnerSizesDemo() {
  return (
    <Specimens>
      <Specimen name="size-3">
        <Spinner className="size-3" />
      </Specimen>
      <Specimen name="default">
        <Spinner />
      </Specimen>
      <Specimen name="size-6">
        <Spinner className="size-6" />
      </Specimen>
      <Specimen name="size-8 text-primary">
        <Spinner className="size-8 text-primary" />
      </Specimen>
    </Specimens>
  );
}

function SpinnerButtonDemo() {
  const [saving, setSaving] = React.useState(false);

  // Pretend the request takes two seconds; stop the timer on unmount.
  React.useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => setSaving(false), 2000);
    return () => clearTimeout(timer);
  }, [saving]);

  return (
    <SettingRow title="Unsaved changes" detail="A new photo and a shorter bio">
      <Button disabled={saving} onClick={() => setSaving(true)}>
        {saving ? <Spinner aria-hidden="true" /> : null}
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </SettingRow>
  );
}

function SpinnerTextDemo() {
  return (
    <Specimens>
      <Specimen name="beside its text" className="basis-64">
        <p role="status" className="flex items-center gap-2 text-muted-foreground text-sm">
          <Spinner aria-hidden="true" />
          Loading your workspace…
        </p>
      </Specimen>
      <Specimen name="above its text" className="basis-64">
        <div role="status" className="grid justify-items-center gap-3 py-2 text-center text-sm">
          <Spinner aria-hidden="true" className="size-6 text-primary" />
          <div className="grid gap-0.5">
            <p className="font-medium">Importing 1,248 contacts</p>
            <p className="text-muted-foreground">This usually takes under a minute.</p>
          </div>
        </div>
      </Specimen>
    </Specimens>
  );
}

const demos: DemoMap = {
  spinner: SpinnerDemo,
  "spinner-sizes": SpinnerSizesDemo,
  "spinner-button": SpinnerButtonDemo,
  "spinner-text": SpinnerTextDemo,
};

export default demos;
