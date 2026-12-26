"use client";

import { cn } from "@/lib/utils";
import {
  Copy01Icon,
  CropIcon,
  Download01Icon,
  FavouriteIcon,
  Share08Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import { photo, scenes } from "./photos";
import { SettingRow, compass, panel } from "./scene";
import type { DemoMap } from "./types";

const photoTools = [
  { label: "Crop", icon: CropIcon },
  { label: "Copy photo", icon: Copy01Icon },
  { label: "Add to favorites", icon: FavouriteIcon },
  { label: "Share", icon: Share08Icon },
  { label: "Download original, 8.4 MB", icon: Download01Icon },
];

function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className={cn(panel, "max-w-md overflow-hidden")}>
        <img
          src={photo(scenes.seaSunset, 448, 224)}
          alt="The sun setting over a calm sea"
          width={448}
          height={224}
          className="h-56 w-full bg-muted object-cover"
        />
        <div className="flex items-center justify-between gap-4 py-2 pr-2 pl-4">
          <p className="truncate font-medium text-sm">Last light, Paros</p>
          <div className="flex">
            {photoTools.map(({ label, icon }) => (
              <Tooltip key={label}>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={label}>
                    <HugeiconsIcon icon={icon} strokeWidth={2} aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

const sides = ["top", "right", "bottom", "left"] as const;

function TooltipSidesDemo() {
  return (
    <div className={compass.root}>
      {sides.map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger asChild>
            <Button variant="outline" className={cn("capitalize", compass[side])}>
              {side}
            </Button>
          </TooltipTrigger>
          <TooltipContent side={side}>Opens on the {side}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

const formats = [
  { label: "Bold", shortcut: "Ctrl B", icon: TextBoldIcon },
  { label: "Italic", shortcut: "Ctrl I", icon: TextItalicIcon },
  { label: "Underline", shortcut: "Ctrl U", icon: TextUnderlineIcon },
];

function TooltipProviderDemo() {
  return (
    <TooltipProvider delayDuration={500} skipDelayDuration={400}>
      <div className={cn(panel, "max-w-lg")}>
        <div role="group" aria-label="Text formatting" className="flex gap-1 border-b p-1.5">
          {formats.map((format) => (
            <Tooltip key={format.label}>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8" aria-label={format.label}>
                  <HugeiconsIcon icon={format.icon} strokeWidth={2} aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="flex items-center gap-2">
                {format.label}
                <kbd className="whitespace-nowrap rounded-sm bg-background/20 px-1 font-sans text-[0.625rem]">
                  {format.shortcut}
                </kbd>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
        <p className="text-pretty p-6 text-lg leading-relaxed">
          Rest on the first button for half a second. After that its neighbors answer at once.
        </p>
      </div>
    </TooltipProvider>
  );
}

function TooltipDisabledDemo() {
  return (
    <Tooltip>
      <SettingRow title="Version 2.4.0" detail="Ready, waiting for a maintainer">
        <TooltipTrigger asChild>
          <Button
            aria-disabled="true"
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:translate-y-0"
            onClick={(event) => event.preventDefault()}
          >
            Publish
          </Button>
        </TooltipTrigger>
      </SettingRow>
      <TooltipContent>Only maintainers can publish a release.</TooltipContent>
    </Tooltip>
  );
}

const demos: DemoMap = {
  tooltip: TooltipDemo,
  "tooltip-sides": TooltipSidesDemo,
  "tooltip-provider": TooltipProviderDemo,
  "tooltip-disabled": TooltipDisabledDemo,
};

export default demos;
