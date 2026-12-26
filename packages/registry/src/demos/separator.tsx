"use client";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { GithubIcon, GoogleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { panel } from "./scene";

import type { DemoMap } from "./types";

function SeparatorDemo() {
  return (
    <div className={cn(panel, "max-w-md p-6")}>
      <div className="flex items-center gap-4">
        <AppLogo variant="tile" className="size-12" />
        <div>
          <p className="font-semibold text-lg leading-tight">
            <AppName fallback="Your app" />
          </p>
          <p className="mt-0.5 text-muted-foreground text-sm">Components you copy, own, and edit</p>
        </div>
      </div>
      <Separator className="my-5" />
      <div className="flex justify-between text-center">
        <div className="flex-1">
          <p className="font-semibold text-xl tabular-nums">138</p>
          <p className="text-muted-foreground text-xs">Components</p>
        </div>
        <Separator orientation="vertical" className="h-auto! self-stretch" />
        <div className="flex-1">
          <p className="font-semibold text-xl tabular-nums">25</p>
          <p className="text-muted-foreground text-xs">Blocks</p>
        </div>
        <Separator orientation="vertical" className="h-auto! self-stretch" />
        <div className="flex-1">
          <p className="font-semibold text-xl tabular-nums">6</p>
          <p className="text-muted-foreground text-xs">Templates</p>
        </div>
      </div>
      <Separator className="my-5" />
      <div className="flex h-4 items-center justify-center gap-4 text-sm">
        <a href="#docs" className="hover:underline">
          Docs
        </a>
        <Separator orientation="vertical" />
        <a href="#themes" className="hover:underline">
          Themes
        </a>
        <Separator orientation="vertical" />
        <a href="#source" className="hover:underline">
          Source
        </a>
      </div>
    </div>
  );
}

function SeparatorLabelDemo() {
  return (
    <div className={cn(panel, "grid max-w-sm gap-4 p-6")}>
      <Button>Continue with email</Button>
      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-muted-foreground text-xs">or continue with</span>
        <Separator className="flex-1" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline">
          <HugeiconsIcon icon={GithubIcon} strokeWidth={2} aria-hidden="true" />
          GitHub
        </Button>
        <Button variant="outline">
          <HugeiconsIcon icon={GoogleIcon} strokeWidth={2} aria-hidden="true" />
          Google
        </Button>
      </div>
    </div>
  );
}

function SeparatorVerticalDemo() {
  return (
    <div
      className={cn(panel, "flex max-w-lg flex-wrap items-center justify-between gap-4 px-5 py-4")}
    >
      <span className="flex items-center gap-2 font-semibold text-sm">
        <AppLogo className="size-6" />
        <AppName fallback="Your app" />
      </span>
      <div className="flex h-5 items-center gap-4 text-sm">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Components</span>
        <Separator orientation="vertical" />
        <span>Themes</span>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  separator: SeparatorDemo,
  "separator-vertical": SeparatorVerticalDemo,
  "separator-label": SeparatorLabelDemo,
};

export default demos;
