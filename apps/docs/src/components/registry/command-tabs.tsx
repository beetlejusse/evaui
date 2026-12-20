"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useSyncExternalStore } from "react";

import { type PackageManager, packageManagers, withRunner } from "@/lib/install";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

/*
 * The chosen package manager is shared by every command block and remembered
 * between visits, so picking npm once switches the whole page.
 */
const STORAGE_KEY = "evaui-package-manager";
const CHANGE_EVENT = "evaui:package-manager";

function isPackageManager(value: unknown): value is PackageManager {
  return typeof value === "string" && (packageManagers as string[]).includes(value);
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function getSnapshot(): PackageManager {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isPackageManager(saved) ? saved : "bun";
  } catch {
    return "bun";
  }
}

const getServerSnapshot = (): PackageManager => "bun";

function choose(pm: PackageManager) {
  try {
    window.localStorage.setItem(STORAGE_KEY, pm);
  } catch {
    // Storage blocked: the choice still applies until the page reloads.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * A shell command written with `bunx`, shown with a tab per package manager
 * (bun / npm / pnpm / yarn) and a copy button for the active one. Long
 * commands wrap rather than scroll; copying always takes the exact text.
 */
export function CommandTabs({ command, className }: { command: string; className?: string }) {
  const pm = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const active = withRunner(command, pm);

  return (
    <Tabs.Root
      value={pm}
      onValueChange={(value) => {
        if (isPackageManager(value)) choose(value);
      }}
      className={cn(
        "my-4 overflow-hidden rounded-xl border border-border bg-[oklch(0.16_0_0)] text-[oklch(0.92_0_0)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 border-white/10 border-b pe-2">
        <Tabs.List aria-label="Package manager" className="flex items-center gap-1 px-2">
          {packageManagers.map((value) => (
            <Tabs.Trigger
              key={value}
              value={value}
              className="relative rounded-md px-3 py-2.5 font-medium font-mono text-white/55 text-xs transition-colors hover:text-white/80 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=active]:text-white data-[state=active]:after:absolute data-[state=active]:after:inset-x-2 data-[state=active]:after:-bottom-px data-[state=active]:after:h-0.5 data-[state=active]:after:rounded-full data-[state=active]:after:bg-brand"
            >
              {value}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <CopyButton
          value={active}
          label={`Copy ${pm} command`}
          className="border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
        />
      </div>
      {packageManagers.map((value) => (
        <Tabs.Content
          key={value}
          value={value}
          // The panel holds no control of its own, so it stays out of the tab order.
          tabIndex={-1}
          className="flex gap-3 px-4 py-3 font-mono text-[0.8125rem] leading-relaxed focus-visible:outline-hidden"
        >
          <span aria-hidden className="select-none text-white/50">
            $
          </span>
          <code className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
            {withRunner(command, value)}
          </code>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
