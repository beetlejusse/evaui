"use client";

import { cn } from "@/lib/utils";
import {
  Archive02Icon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  FileAddIcon,
  FolderAddIcon,
  Link01Icon,
  Mail01Icon,
  Share08Icon,
  UserAdd01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";

import { photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const outline = ["The idea", "Who it is for", "What we cut", "Dates"];

function MenubarDemo() {
  const [showSidebar, setShowSidebar] = React.useState(true);
  const [showWordCount, setShowWordCount] = React.useState(true);
  const [account, setAccount] = React.useState("ada");

  return (
    <div className={cn(panel, "max-w-2xl overflow-hidden")}>
      <div className="border-b p-1.5">
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>
                New document
                <MenubarShortcut>⌘N</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Open…
                <MenubarShortcut>⌘O</MenubarShortcut>
              </MenubarItem>
              <MenubarSub>
                <MenubarSubTrigger>Open recent</MenubarSubTrigger>
                <MenubarSubContent className="w-48">
                  <MenubarItem>Q3-roadmap.md</MenubarItem>
                  <MenubarItem>launch-checklist.md</MenubarItem>
                  <MenubarItem>release-notes.md</MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem>Clear recent</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem>
                Save
                <MenubarShortcut>⌘S</MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>Revert to saved</MenubarItem>
              <MenubarSeparator />
              <MenubarItem>
                Print…
                <MenubarShortcut>⌘P</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>
                Undo
                <MenubarShortcut>⌘Z</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Redo
                <MenubarShortcut>⇧⌘Z</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem>
                Cut
                <MenubarShortcut>⌘X</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Copy
                <MenubarShortcut>⌘C</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Paste
                <MenubarShortcut>⌘V</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarSub>
                <MenubarSubTrigger>Find</MenubarSubTrigger>
                <MenubarSubContent className="w-52">
                  <MenubarItem>
                    Find…
                    <MenubarShortcut>⌘F</MenubarShortcut>
                  </MenubarItem>
                  <MenubarItem>
                    Find and replace…
                    <MenubarShortcut>⌥⌘F</MenubarShortcut>
                  </MenubarItem>
                  <MenubarItem>
                    Find next
                    <MenubarShortcut>⌘G</MenubarShortcut>
                  </MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem checked={showSidebar} onCheckedChange={setShowSidebar}>
                Show sidebar
                <MenubarShortcut>⌘\</MenubarShortcut>
              </MenubarCheckboxItem>
              <MenubarCheckboxItem checked={showWordCount} onCheckedChange={setShowWordCount}>
                Show word count
              </MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarItem inset>
                Zoom in
                <MenubarShortcut>⌘+</MenubarShortcut>
              </MenubarItem>
              <MenubarItem inset>
                Zoom out
                <MenubarShortcut>⌘−</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem inset>Enter full screen</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Account</MenubarTrigger>
            <MenubarContent>
              <MenubarLabel inset>Signed in as</MenubarLabel>
              <MenubarRadioGroup value={account} onValueChange={setAccount}>
                <MenubarRadioItem value="ada">Ada Lovelace</MenubarRadioItem>
                <MenubarRadioItem value="grace">Grace Hopper</MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSeparator />
              <MenubarItem inset>Add account…</MenubarItem>
              <MenubarItem inset>Sign out</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </div>
      <div className="flex min-h-64">
        {showSidebar ? (
          <ul aria-label="Outline" className="w-44 shrink-0 border-r p-3 text-sm max-sm:hidden">
            {outline.map((heading, index) => (
              <li
                key={heading}
                className={cn(
                  "truncate rounded-md px-2.5 py-1.5",
                  index === 0 ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                )}
              >
                {heading}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col p-6">
          <p className="font-semibold text-xl tracking-tight">Q3 roadmap</p>
          <p className="mt-3 max-w-prose text-pretty text-muted-foreground text-sm leading-relaxed">
            One thing people can feel, instead of six they have to read about. Search gets fast
            first, then it gets good, and nothing else ships until both are true.
          </p>
          {showWordCount ? (
            <p className="mt-auto pt-6 text-muted-foreground text-xs tabular-nums">32 words</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const assets = [
  { id: scenes.ink, name: "cover.jpg" },
  { id: scenes.duskLake, name: "harbor.jpg" },
  { id: scenes.marble, name: "texture.jpg" },
  { id: scenes.goldenCity, name: "city.jpg" },
];

function MenubarIconsDemo() {
  return (
    <div className={cn(panel, "max-w-2xl overflow-hidden")}>
      <div className="flex items-center justify-between gap-4 border-b p-1.5 pe-4">
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>Project</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>
                <HugeiconsIcon icon={FileAddIcon} strokeWidth={2} aria-hidden="true" />
                New file
              </MenubarItem>
              <MenubarItem>
                <HugeiconsIcon icon={FolderAddIcon} strokeWidth={2} aria-hidden="true" />
                New folder
              </MenubarItem>
              <MenubarItem>
                <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} aria-hidden="true" />
                Duplicate
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem>
                <HugeiconsIcon icon={Download01Icon} strokeWidth={2} aria-hidden="true" />
                Export as ZIP
              </MenubarItem>
              <MenubarItem>
                <HugeiconsIcon icon={Archive02Icon} strokeWidth={2} aria-hidden="true" />
                Archive
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem variant="destructive">
                <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} aria-hidden="true" />
                Delete project
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Share</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>
                <HugeiconsIcon icon={Link01Icon} strokeWidth={2} aria-hidden="true" />
                Copy link
              </MenubarItem>
              <MenubarSub>
                <MenubarSubTrigger>
                  <HugeiconsIcon icon={Share08Icon} strokeWidth={2} aria-hidden="true" />
                  Send to
                </MenubarSubTrigger>
                <MenubarSubContent className="w-44">
                  <MenubarItem>
                    <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} aria-hidden="true" />
                    Email
                  </MenubarItem>
                  <MenubarItem>
                    <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} aria-hidden="true" />
                    Whole team
                  </MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem>
                <HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} aria-hidden="true" />
                Invite people…
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <span className="truncate text-muted-foreground text-sm">Spring campaign</span>
      </div>
      <ul className="grid grid-cols-2 gap-4 p-5 text-xs sm:grid-cols-4">
        {assets.map((asset) => (
          <li key={asset.name}>
            <img
              src={photo(asset.id, 140, 105)}
              alt=""
              width={140}
              height={105}
              className="aspect-4/3 w-full rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
            />
            <p className="mt-2 truncate text-center text-muted-foreground">{asset.name}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const fonts = [
  "Atkinson Hyperlegible",
  "DM Sans",
  "Fira Sans",
  "Geist",
  "IBM Plex Sans",
  "Inter",
  "Lato",
  "Manrope",
  "Merriweather",
  "Montserrat",
  "Noto Sans",
  "Nunito",
  "Open Sans",
  "Outfit",
  "Poppins",
  "Public Sans",
  "Roboto",
  "Source Sans 3",
  "Space Grotesk",
  "Work Sans",
];

const sizes = ["12", "14", "16", "18", "24", "32"];

function MenubarScrollDemo() {
  const [font, setFont] = React.useState("Inter");
  const [size, setSize] = React.useState("18");

  return (
    <div className={cn(panel, "max-w-xl overflow-hidden")}>
      <div className="flex items-center justify-between gap-4 border-b p-1.5 pe-4">
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>Font</MenubarTrigger>
            <MenubarContent className="max-h-[min(16rem,var(--radix-menubar-content-available-height))]">
              <MenubarRadioGroup value={font} onValueChange={setFont}>
                {fonts.map((name) => (
                  <MenubarRadioItem key={name} value={name}>
                    {name}
                  </MenubarRadioItem>
                ))}
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Size</MenubarTrigger>
            <MenubarContent className="min-w-32">
              <MenubarRadioGroup value={size} onValueChange={setSize}>
                {sizes.map((value) => (
                  <MenubarRadioItem key={value} value={value}>
                    {value}&nbsp;px
                  </MenubarRadioItem>
                ))}
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <span aria-live="polite" className="text-muted-foreground text-sm">
          {font}, {size}&nbsp;px
        </span>
      </div>
      <p
        className="min-h-44 text-pretty p-6 leading-relaxed"
        style={{ fontFamily: `"${font}", var(--font-sans), sans-serif`, fontSize: `${size}px` }}
      >
        Write the first draft for yourself and the second one for somebody in a hurry.
      </p>
    </div>
  );
}

const demos: DemoMap = {
  menubar: MenubarDemo,
  "menubar-icons": MenubarIconsDemo,
  "menubar-scroll": MenubarScrollDemo,
};

export default demos;
