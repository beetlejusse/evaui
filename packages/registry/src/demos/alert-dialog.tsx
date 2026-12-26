"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Delete02Icon, Loading03Icon, UserRemove01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

import { SettingRow, panel } from "./scene";
import type { DemoMap } from "./types";

const releaseNotes = [
  ["Added", "Saved delivery addresses at checkout"],
  ["Fixed", "The cart survives an expired session"],
  ["Faster", "Search answers in 38 ms, down from 90"],
];

function AlertDialogDemo() {
  const [live, setLive] = React.useState(false);

  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="flex items-center justify-between gap-4 border-b p-5">
        <div>
          <p className="font-semibold text-lg leading-tight">Version 2.4.0</p>
          <p className="mt-1 text-muted-foreground text-sm">23 changes since 2.3</p>
        </div>
        <Badge variant={live ? "success" : "outline"}>{live ? "Published" : "Draft"}</Badge>
      </div>
      <ul className="grid gap-3 p-5 text-sm">
        {releaseNotes.map(([kind, note]) => (
          <li key={note} className="flex gap-3">
            <span className="w-14 shrink-0 text-muted-foreground">{kind}</span>
            <span>{note}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-4 rounded-b-2xl border-t bg-muted/30 px-5 py-4">
        <p className="text-muted-foreground text-sm">
          {live ? "Live for 1,284 projects" : "Reaches 1,284 projects"}
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" variant={live ? "outline" : "default"}>
              {live ? "Publish again" : "Publish release"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Publish v2.4.0 to everyone?</AlertDialogTitle>
              <AlertDialogDescription>
                The release becomes the default install for all 1,284 projects on the stable
                channel. You can roll it back from the release page.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Not yet</AlertDialogCancel>
              <AlertDialogAction onClick={() => setLive(true)}>Publish</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

function AlertDialogDestructiveDemo() {
  return (
    <AlertDialog>
      <SettingRow
        title="Delete this project"
        detail="Takes its 3 environments and 42 deployments with it."
      >
        <AlertDialogTrigger asChild>
          <Button variant="destructive">Delete project</Button>
        </AlertDialogTrigger>
      </SettingRow>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete the evaui-docs project?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the project, its 3 environments, and 42 deployments. This
            action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} aria-hidden="true" />
            Delete project
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function AlertDialogAsyncDemo() {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [removed, setRemoved] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  function handleConfirm(event: React.MouseEvent<HTMLButtonElement>) {
    // Keep the dialog open until the request settles.
    event.preventDefault();
    if (pending) return;
    setPending(true);
    timer.current = setTimeout(() => {
      setPending(false);
      setRemoved(true);
      setOpen(false);
    }, 1200);
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        // Ignore Escape and Cancel while the request is in flight.
        if (pending) return;
        if (next) setRemoved(false);
        setOpen(next);
      }}
    >
      <SettingRow
        title="Grace Hopper"
        detail={
          <span aria-live="polite">
            {removed ? "Removed from the team just now" : "Viewer, last here in October"}
          </span>
        }
      >
        <AlertDialogTrigger asChild>
          <Button variant="outline">Remove member</Button>
        </AlertDialogTrigger>
      </SettingRow>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Remove Grace Hopper from the team?</AlertDialogTitle>
          <AlertDialogDescription>
            She loses access to every project in this workspace immediately. Her comments and
            commits stay where they are.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep member</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            aria-disabled={pending}
            className="aria-disabled:opacity-60"
            onClick={handleConfirm}
          >
            <HugeiconsIcon
              icon={pending ? Loading03Icon : UserRemove01Icon}
              strokeWidth={2}
              aria-hidden="true"
              className={pending ? "animate-spin" : undefined}
            />
            {pending ? "Removing…" : "Remove member"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const demos: DemoMap = {
  "alert-dialog": AlertDialogDemo,
  "alert-dialog-destructive": AlertDialogDestructiveDemo,
  "alert-dialog-async": AlertDialogAsyncDemo,
};

export default demos;
