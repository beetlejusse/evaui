"use client";

import * as React from "react";

import { ShortcutRecorder, formatShortcut } from "@/components/ui/shortcut-recorder";

import type { DemoMap } from "./types";

const actions = [
  { id: "palette", label: "Open command palette", hint: "Search every action" },
  { id: "search", label: "Search in project", hint: "Across all files" },
  { id: "sidebar", label: "Toggle sidebar", hint: "Show or hide the file tree" },
] as const;

type ActionId = (typeof actions)[number]["id"];

/** Shortcuts the browser keeps for itself and never hands to a page. */
const browserShortcuts = ["Mod+W", "Mod+T", "Mod+N", "Mod+Q", "Mod+Shift+T"];

function ShortcutRecorderDemo() {
  const [shortcuts, setShortcuts] = React.useState<Record<ActionId, string>>({
    palette: "Mod+K",
    search: "Mod+Shift+F",
    sidebar: "Mod+B",
  });

  return (
    <section className="w-full max-w-md rounded-xl border bg-card text-card-foreground shadow-xs">
      <header className="border-b px-5 py-4">
        <h3 className="font-medium text-sm">Keyboard shortcuts</h3>
        <p className="mt-1 text-muted-foreground text-sm">
          Select a shortcut, then press the new keys.
        </p>
      </header>
      <ul className="divide-y">
        {actions.map((action) => {
          // Every other action's shortcut is taken.
          const taken = Object.fromEntries(
            actions
              .filter((other) => other.id !== action.id && shortcuts[other.id])
              .map((other) => [shortcuts[other.id], other.label])
          );
          return (
            <li
              key={action.id}
              className="grid @sm:grid-cols-[minmax(0,1fr)_11rem] items-start gap-x-4 gap-y-2 px-5 py-3.5"
            >
              <label htmlFor={`shortcut-${action.id}`} className="grid gap-0.5 @sm:pt-1.5">
                <span className="font-medium text-sm">{action.label}</span>
                <span className="text-muted-foreground text-xs">{action.hint}</span>
              </label>
              <ShortcutRecorder
                id={`shortcut-${action.id}`}
                value={shortcuts[action.id]}
                onValueChange={(value) =>
                  setShortcuts((current) => ({ ...current, [action.id]: value }))
                }
                reserved={browserShortcuts}
                conflicts={taken}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ShortcutRecorderConflictsDemo() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <label htmlFor="shortcut-duplicate" className="font-medium text-sm">
        Duplicate line
      </label>
      <ShortcutRecorder
        id="shortcut-duplicate"
        defaultValue="Mod+S"
        reserved={browserShortcuts}
        conflicts={{
          "Mod+S": "Save",
          "Mod+P": "Print",
          "Mod+Z": "Undo",
        }}
        aria-describedby="shortcut-duplicate-hint"
      />
      <p id="shortcut-duplicate-hint" className="text-muted-foreground text-xs">
        Shortcuts that close or open tabs belong to the browser and are refused.
      </p>
    </div>
  );
}

function useIsApple() {
  const [apple, setApple] = React.useState(false);
  React.useEffect(() => setApple(/mac|iphone|ipad/i.test(navigator.platform)), []);
  return apple;
}

function ShortcutRecorderSingleKeyDemo() {
  const [value, setValue] = React.useState("Space");
  const apple = useIsApple();

  return (
    <div className="grid w-full max-w-xs gap-4">
      <div className="grid gap-2">
        <label htmlFor="shortcut-talk" className="font-medium text-sm">
          Push to talk
        </label>
        <ShortcutRecorder
          id="shortcut-talk"
          name="push-to-talk"
          value={value}
          onValueChange={setValue}
          requireModifier={false}
          placeholder="Press any key"
        />
      </div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 rounded-lg border bg-card p-3 text-xs">
        <dt className="text-muted-foreground">Stored value</dt>
        <dd className="truncate font-mono">{value ? `"${value}"` : "empty"}</dd>
        <dt className="text-muted-foreground">In a menu</dt>
        <dd className="truncate">
          {value ? formatShortcut(value, { apple }).join(apple ? "" : " + ") : "Not set"}
        </dd>
      </dl>
    </div>
  );
}

const demos: DemoMap = {
  "shortcut-recorder": ShortcutRecorderDemo,
  "shortcut-recorder-conflicts": ShortcutRecorderConflictsDemo,
  "shortcut-recorder-single-key": ShortcutRecorderSingleKeyDemo,
};

export default demos;
