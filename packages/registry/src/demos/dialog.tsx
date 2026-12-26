"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import * as React from "react";
import { people, photo, scenes } from "./photos";
import { SettingRow, panel } from "./scene";

import type { DemoMap } from "./types";

function DialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [profile, setProfile] = React.useState({ name: people.maya.name, username: "@maya" });

  return (
    <div className={cn(panel, "max-w-sm overflow-hidden")}>
      <img
        src={photo(scenes.hazyHills, 384, 112)}
        alt=""
        width={384}
        height={112}
        className="h-28 w-full bg-muted object-cover"
      />
      <div className="p-5">
        <div className="-mt-13 flex items-end justify-between gap-4">
          <img
            src={people.maya.avatar}
            alt=""
            width={72}
            height={72}
            className="size-18 rounded-full bg-muted object-cover ring-4 ring-card"
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Edit profile
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <form
                className="grid gap-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  setProfile({
                    name: String(data.get("name")) || profile.name,
                    username: String(data.get("username")) || profile.username,
                  });
                  setOpen(false);
                }}
              >
                <DialogHeader>
                  <DialogTitle>Edit profile</DialogTitle>
                  <DialogDescription>
                    This is how teammates see you. Changes show as soon as you save.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-2">
                  <Label htmlFor="dialog-demo-name">Name</Label>
                  <Input
                    id="dialog-demo-name"
                    name="name"
                    autoComplete="name"
                    defaultValue={profile.name}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dialog-demo-username">Username</Label>
                  <Input
                    id="dialog-demo-username"
                    name="username"
                    autoComplete="username"
                    spellCheck={false}
                    defaultValue={profile.username}
                  />
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button type="submit">Save changes</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <p className="mt-4 truncate font-semibold text-lg leading-tight">{profile.name}</p>
        <p className="truncate text-muted-foreground text-sm">{profile.username}</p>
        <p className="mt-3 text-pretty text-sm">
          Designs calm tools for busy teams. Usually found somewhere with a view.
        </p>
        <dl className="mt-4 flex gap-6 text-sm">
          {[
            ["Projects", "18"],
            ["Reviews", "264"],
            ["Followers", "1,920"],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col-reverse">
              <dt className="text-muted-foreground text-xs">{term}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

const sections = [
  "Components are distributed as source. Installing one copies its file into your project, where it becomes ordinary code that you own.",
  "Nothing is fetched at runtime and no package is added on our behalf. The only dependencies are the ones the component itself imports.",
  "Because the file is yours, updates are opt-in. Re-run the add command when you want the newer version, and review the diff like any other change.",
  "Every interactive component is built on a headless primitive, so keyboard support, focus management, and ARIA semantics come with it.",
  "Theme tokens are plain CSS variables. Override them once and every component follows, in light and dark mode.",
  "The registry itself is a folder of static JSON. You can mirror it, fork it, or point the namespace at your own host.",
];

function DialogScrollDemo() {
  return (
    <Dialog>
      <SettingRow
        title="Terms of the registry"
        detail="Updated 3 December. Takes about two minutes."
      >
        <DialogTrigger asChild>
          <Button variant="outline">Read the terms</Button>
        </DialogTrigger>
      </SettingRow>
      <DialogContent className="max-h-[min(32rem,calc(100dvh-2rem))] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>How the registry works</DialogTitle>
          <DialogDescription>Long content scrolls inside the panel.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 text-muted-foreground text-sm leading-relaxed">
          {sections.map((section) => (
            <p key={section}>{section}</p>
          ))}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Got it</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogNoCloseDemo() {
  return (
    <Dialog>
      <SettingRow title="Public link" detail="Anyone who has it can read this page.">
        <DialogTrigger asChild>
          <Button>Share link</Button>
        </DialogTrigger>
      </SettingRow>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share this page</DialogTitle>
          <DialogDescription>Anyone with the link can view it.</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <Label htmlFor="dialog-demo-link" className="sr-only">
            Link
          </Label>
          <Input
            id="dialog-demo-link"
            defaultValue="https://evaui.tech/components/dialog"
            readOnly
          />
        </div>
        <DialogFooter className="sm:justify-start">
          <DialogClose asChild>
            <Button variant="secondary">Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const demos: DemoMap = {
  dialog: DialogDemo,
  "dialog-scroll": DialogScrollDemo,
  "dialog-no-close": DialogNoCloseDemo,
};

export default demos;
