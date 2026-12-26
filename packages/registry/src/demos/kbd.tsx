"use client";

import { cn } from "@/lib/utils";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

import { panel } from "./scene";
import type { DemoMap } from "./types";

/** A symbol key: the glyph is hidden from screen readers, which get the key name instead. */
function Key({ symbol, name, className }: { symbol: string; name: string; className?: string }) {
  return (
    <Kbd className={className}>
      <span aria-hidden="true">{symbol}</span>
      <span className="sr-only">{name}</span>
    </Kbd>
  );
}

const cheatSheet = [
  { action: "Open the command menu", keys: ["Ctrl", "K"] },
  { action: "Find in this page", keys: ["Ctrl", "F"] },
  { action: "Go back", keys: ["Alt", "←"] },
  { action: "Show this list", keys: ["?"] },
];

function KbdDemo() {
  return (
    <div className={cn(panel, "grid max-w-2xl overflow-hidden sm:grid-cols-[1fr_1.4fr]")}>
      <div className="grid place-content-center justify-items-center gap-5 border-b bg-muted/30 p-8 text-center sm:border-e sm:border-b-0">
        <KbdGroup className="gap-2">
          <Kbd className="h-14 min-w-16 rounded-xl px-4 text-xl shadow-[inset_0_-3px_0_var(--border)]">
            Ctrl
          </Kbd>
          <Kbd className="h-14 min-w-14 rounded-xl text-xl shadow-[inset_0_-3px_0_var(--border)]">
            K
          </Kbd>
        </KbdGroup>
        <p className="text-balance text-muted-foreground text-sm">
          One shortcut finds everything else
        </p>
      </div>
      <div className="p-5">
        <p className="font-semibold">Keyboard shortcuts</p>
        <ul className="mt-2 text-sm">
          {cheatSheet.map(({ action, keys }) => (
            <li
              key={action}
              className="flex items-center justify-between gap-4 py-2.5 not-last:border-b"
            >
              {action}
              <KbdGroup>
                {keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </KbdGroup>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-center gap-1.5 text-muted-foreground text-xs">
          On a Mac, use <Key symbol="⌘" name="Command" /> for Ctrl
        </p>
      </div>
    </div>
  );
}

const shortcuts = [
  { action: "Search components", keys: ["Ctrl", "K"] },
  { action: "Toggle dark mode", keys: ["Ctrl", "Shift", "D"] },
  { action: "Copy install command", keys: ["Ctrl", "Shift", "C"] },
  { action: "Go to next component", keys: ["J"] },
];

function KbdGroupDemo() {
  return (
    <dl className={cn(panel, "grid gap-3 text-sm max-w-sm p-6")}>
      {shortcuts.map((shortcut) => (
        <div key={shortcut.action} className="flex items-center justify-between gap-4">
          <dt className="min-w-0 truncate">{shortcut.action}</dt>
          <dd>
            <KbdGroup>
              {shortcut.keys.map((key, index) => (
                <React.Fragment key={key}>
                  {index > 0 ? <span>+</span> : null}
                  <Kbd>{key}</Kbd>
                </React.Fragment>
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function KbdButtonDemo() {
  return (
    <div className={cn(panel, "max-w-lg")}>
      <div className="flex flex-wrap items-center justify-center gap-3 p-8">
        <Button variant="outline" className="justify-between gap-6 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <HugeiconsIcon icon={Search01Icon} strokeWidth={2} aria-hidden="true" />
            Search
          </span>
          <Kbd>/</Kbd>
        </Button>
        <Button>
          Save changes
          <KbdGroup className="text-primary-foreground/80">
            <Key
              symbol="⌘"
              name="Command"
              className="border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground"
            />
            <Kbd className="border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground">
              S
            </Kbd>
          </KbdGroup>
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t px-5 py-3 text-muted-foreground text-xs">
        <span className="inline-flex items-center gap-1.5">
          <KbdGroup>
            <Key symbol="↑" name="Up arrow" />
            <Key symbol="↓" name="Down arrow" />
          </KbdGroup>
          to navigate
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>Enter</Kbd>
          to select
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>Esc</Kbd>
          to close
        </span>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  kbd: KbdDemo,
  "kbd-group": KbdGroupDemo,
  "kbd-button": KbdButtonDemo,
};

export default demos;
