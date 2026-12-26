"use client";

import { cn } from "@/lib/utils";
import {
  Copy01Icon,
  Delete02Icon,
  File01Icon,
  FolderOpenIcon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

import { photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

function ContextMenuDemo() {
  const [favorite, setFavorite] = React.useState(false);

  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        aria-label="Photo of a mountain lake, press Shift + F10 for its menu"
        className="group relative block w-full max-w-lg select-none overflow-hidden rounded-2xl shadow-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <img
          src={photo(scenes.lake, 512, 288)}
          alt=""
          width={512}
          height={288}
          draggable={false}
          className="aspect-video w-full bg-muted object-cover"
        />
        <span className="absolute inset-0 rounded-[inherit] bg-linear-to-t from-black/70 to-transparent to-50% outline-1 outline-white/10 -outline-offset-1" />
        <span className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4 text-white">
          <span>
            <span className="block font-semibold">Lago di Braies</span>
            <span className="block text-sm text-white/80">Right-click or long-press the photo</span>
          </span>
          {favorite ? (
            <span className="rounded-full bg-white/20 px-2.5 py-1 font-medium text-xs backdrop-blur-sm">
              Favorite
            </span>
          ) : null}
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem>
          <HugeiconsIcon icon={FolderOpenIcon} strokeWidth={2} aria-hidden="true" />
          Open
          <ContextMenuShortcut>⌘O</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} aria-hidden="true" />
          Copy photo
          <ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} aria-hidden="true" />
          Rename…
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked={favorite} onCheckedChange={setFavorite}>
          Favorite
        </ContextMenuCheckboxItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger inset>Add to album</ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-44">
            <ContextMenuItem>Dolomites 2026</ContextMenuItem>
            <ContextMenuItem>Water</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem>New album…</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} aria-hidden="true" />
          Move to trash
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

function ContextMenuOptionsDemo() {
  const [showGrid, setShowGrid] = React.useState(true);
  const [snapToGrid, setSnapToGrid] = React.useState(false);
  const [zoom, setZoom] = React.useState("100");
  const scale = Number(zoom) / 100;

  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className={cn(
          panel,
          "relative block h-72 max-w-xl select-none overflow-hidden focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 bg-[radial-gradient(var(--muted-foreground)_1px,transparent_1px)] bg-center opacity-0 transition-opacity",
            showGrid && "opacity-40"
          )}
          style={{ backgroundSize: `${24 * scale}px ${24 * scale}px` }}
        />
        <span aria-hidden="true" className="absolute inset-0 bottom-9 grid place-items-center">
          <span
            className="relative h-28 w-52 transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: `scale(${scale})` }}
          >
            <span className="absolute inset-y-2 start-0 w-28 rounded-2xl bg-primary shadow-lg" />
            <span className="absolute end-0 bottom-0 size-20 rounded-full bg-sky-500 shadow-lg" />
            <span className="absolute end-14 top-0 size-12 rotate-12 rounded-lg bg-amber-400 shadow-lg" />
          </span>
        </span>
        <span className="absolute inset-x-0 bottom-0 flex h-9 items-center justify-between gap-4 border-t bg-card px-4 text-muted-foreground text-xs">
          <span>Right-click or long-press the canvas</span>
          <span className="tabular-nums">
            {snapToGrid ? "Snapping, " : ""}
            {zoom}%
          </span>
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
          Show grid
          <ContextMenuShortcut>⌘G</ContextMenuShortcut>
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked={snapToGrid} onCheckedChange={setSnapToGrid}>
          Snap to grid
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuLabel inset>Zoom</ContextMenuLabel>
        <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
          <ContextMenuRadioItem value="50">50%</ContextMenuRadioItem>
          <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
          <ContextMenuRadioItem value="200">200%</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSeparator />
        <ContextMenuItem inset onSelect={() => setZoom("100")}>
          Reset zoom
          <ContextMenuShortcut>⌘0</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

const files = [
  { name: "Q3-roadmap.pdf", size: "2.4 MB" },
  { name: "brand-guidelines.fig", size: "18 MB" },
  { name: "launch-checklist.md", size: "4 KB" },
];

function ContextMenuListDemo() {
  const [status, setStatus] = React.useState("Right-click a file for more actions.");

  return (
    <div className="grid w-full max-w-sm gap-2">
      <ul className="grid gap-1 rounded-lg border p-1">
        {files.map((file) => (
          <li key={file.name}>
            <ContextMenu>
              <ContextMenuTrigger asChild>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-start text-sm hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=open]:bg-accent data-[state=open]:text-accent-foreground"
                  onClick={() => setStatus(`Opened ${file.name}.`)}
                >
                  <HugeiconsIcon
                    icon={File01Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="flex-1 truncate">{file.name}</span>
                  <span className="shrink-0 text-muted-foreground text-xs tabular-nums">
                    {file.size}
                  </span>
                </button>
              </ContextMenuTrigger>
              <ContextMenuContent className="w-48">
                <ContextMenuItem onSelect={() => setStatus(`Opened ${file.name}.`)}>
                  <HugeiconsIcon icon={FolderOpenIcon} strokeWidth={2} aria-hidden="true" />
                  Open
                </ContextMenuItem>
                <ContextMenuItem onSelect={() => setStatus(`Renaming ${file.name}.`)}>
                  <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} aria-hidden="true" />
                  Rename
                </ContextMenuItem>
                <ContextMenuItem onSelect={() => setStatus(`Duplicated ${file.name}.`)}>
                  <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} aria-hidden="true" />
                  Duplicate
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem
                  variant="destructive"
                  onSelect={() => setStatus(`Moved ${file.name} to the trash.`)}
                >
                  <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} aria-hidden="true" />
                  Move to trash
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="px-1 text-muted-foreground text-xs">
        {status}
      </p>
    </div>
  );
}

const demos: DemoMap = {
  "context-menu": ContextMenuDemo,
  "context-menu-options": ContextMenuOptionsDemo,
  "context-menu-list": ContextMenuListDemo,
};

export default demos;
