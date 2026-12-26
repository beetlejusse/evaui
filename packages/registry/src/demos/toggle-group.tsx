"use client";

import { cn } from "@/lib/utils";
import {
  GridViewIcon,
  KanbanIcon,
  ListViewIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { photo, scenes } from "./photos";
import { Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

function ToggleGroupDemo() {
  const [format, setFormat] = React.useState(["bold"]);

  return (
    <div className={cn(panel, "max-w-lg overflow-hidden")}>
      <div className="flex items-center justify-between gap-4 border-b p-3">
        <ToggleGroup
          type="multiple"
          variant="outline"
          value={format}
          onValueChange={setFormat}
          aria-label="Text formatting"
        >
          <ToggleGroupItem value="bold" aria-label="Bold">
            <HugeiconsIcon icon={TextBoldIcon} strokeWidth={2} />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <HugeiconsIcon icon={TextItalicIcon} strokeWidth={2} />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <HugeiconsIcon icon={TextUnderlineIcon} strokeWidth={2} />
          </ToggleGroupItem>
        </ToggleGroup>
        <p className="truncate pr-2 text-muted-foreground text-sm">Wedding toast, draft 3</p>
      </div>
      <p className="text-pretty p-6 text-xl leading-relaxed">
        I have known Sam for eleven years, and in all that time Sam has been{" "}
        <span
          className={cn(
            "rounded-sm bg-primary/15 px-1",
            format.includes("bold") && "font-bold",
            format.includes("italic") && "italic",
            format.includes("underline") && "underline underline-offset-4"
          )}
        >
          on time exactly once
        </span>
        . It was today.
      </p>
    </div>
  );
}

const views = [
  { value: "list", label: "List", icon: ListViewIcon },
  { value: "grid", label: "Grid", icon: GridViewIcon },
  { value: "board", label: "Board", icon: KanbanIcon },
];

const projects = [
  { id: scenes.duskLake, name: "Harbor", detail: "Booking site", stage: "Doing" },
  { id: scenes.concrete, name: "Quarry", detail: "Stone supplier", stage: "Review" },
  { id: scenes.poppies, name: "Meadow", detail: "Seed shop", stage: "Done" },
];

function ToggleGroupSingleDemo() {
  const [view, setView] = React.useState("grid");

  return (
    <div className={cn(panel, "max-w-xl")}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <p className="font-semibold">Projects</p>
        <ToggleGroup
          type="single"
          variant="outline"
          value={view}
          onValueChange={(next) => {
            if (next) setView(next);
          }}
          aria-label="View"
        >
          {views.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value} className="px-3">
              <HugeiconsIcon icon={option.icon} strokeWidth={2} />
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <ul
        className={cn(
          "grid min-h-60 content-start gap-3 p-5 text-sm",
          view !== "list" && "grid-cols-3"
        )}
      >
        {projects.map((project) => (
          <li
            key={project.name}
            className={cn(
              view === "list" && "flex items-center gap-4",
              view === "board" && "rounded-xl bg-muted/50 p-2"
            )}
          >
            {view === "board" ? (
              <p className="px-1 pb-2 text-muted-foreground text-xs">{project.stage}</p>
            ) : null}
            <img
              src={photo(project.id, 180, 135)}
              alt=""
              width={180}
              height={135}
              className={cn(
                "bg-muted object-cover",
                view === "list" ? "size-12 rounded-md" : "aspect-4/3 w-full rounded-lg"
              )}
            />
            <div className={cn(view === "list" ? "flex-1" : "px-1 pt-2")}>
              <p className="font-medium">{project.name}</p>
              <p className="text-muted-foreground">{project.detail}</p>
            </div>
            {view === "list" ? (
              <span className="text-muted-foreground">{project.stage}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

const ranges = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function ToggleGroupSizesDemo() {
  return (
    <Specimens className="max-w-3xl">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Specimen key={size} name={size} className="basis-56">
          <ToggleGroup
            type="single"
            variant="outline"
            size={size}
            defaultValue="week"
            aria-label={`Date range, size ${size}`}
          >
            {ranges.map((range) => (
              <ToggleGroupItem key={range.value} value={range.value} className="px-3">
                {range.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Specimen>
      ))}
    </Specimens>
  );
}

function ToggleGroupVerticalDemo() {
  const [align, setAlign] = React.useState("left");
  const [marks, setMarks] = React.useState(["italic"]);

  return (
    <div className={cn(panel, "flex max-w-xl overflow-hidden")}>
      <div className="flex flex-col gap-3 border-e bg-muted/30 p-2">
        <ToggleGroup
          type="single"
          variant="outline"
          orientation="vertical"
          value={align}
          onValueChange={(next) => {
            if (next) setAlign(next);
          }}
          aria-label="Text alignment"
        >
          <ToggleGroupItem value="left" aria-label="Align left">
            <HugeiconsIcon icon={TextAlignLeftIcon} strokeWidth={2} />
          </ToggleGroupItem>
          <ToggleGroupItem value="center" aria-label="Align center">
            <HugeiconsIcon icon={TextAlignCenterIcon} strokeWidth={2} />
          </ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Align right" disabled>
            <HugeiconsIcon icon={TextAlignRightIcon} strokeWidth={2} />
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup
          type="multiple"
          orientation="vertical"
          value={marks}
          onValueChange={setMarks}
          aria-label="Text formatting"
        >
          <ToggleGroupItem value="bold" aria-label="Bold">
            <HugeiconsIcon icon={TextBoldIcon} strokeWidth={2} />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <HugeiconsIcon icon={TextItalicIcon} strokeWidth={2} />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <HugeiconsIcon icon={TextUnderlineIcon} strokeWidth={2} />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <p
        className={cn(
          "flex-1 self-center text-pretty p-8 text-xl leading-relaxed",
          align === "center" && "text-center",
          marks.includes("bold") && "font-semibold",
          marks.includes("italic") && "italic",
          marks.includes("underline") && "underline underline-offset-4"
        )}
      >
        The tide does not read the timetable, and nobody has ever complained about that.
      </p>
    </div>
  );
}

const demos: DemoMap = {
  "toggle-group": ToggleGroupDemo,
  "toggle-group-single": ToggleGroupSingleDemo,
  "toggle-group-sizes": ToggleGroupSizesDemo,
  "toggle-group-vertical": ToggleGroupVerticalDemo,
};

export default demos;
