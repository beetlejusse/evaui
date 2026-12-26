"use client";

import { cn } from "@/lib/utils";
import {
  Bookmark02Icon,
  Mic01Icon,
  MicOff01Icon,
  PinIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Toggle } from "@/components/ui/toggle";

import { people, photo, scenes } from "./photos";
import { Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

function ToggleDemo() {
  const [saved, setSaved] = React.useState(false);

  return (
    <article className={cn(panel, "max-w-sm overflow-hidden")}>
      <img
        src={photo(scenes.canyonRoad, 384, 200)}
        alt="A straight road running into a canyon"
        width={384}
        height={200}
        className="h-50 w-full bg-muted object-cover"
      />
      <div className="p-5">
        <p className="font-semibold text-lg leading-tight">The long way to Moab</p>
        <p className="mt-1.5 text-muted-foreground text-sm">
          Four days, two states, and one very good diner.
        </p>
        <div className="mt-5 flex items-center justify-between gap-4">
          <p className="text-muted-foreground text-sm tabular-nums">{saved ? 129 : 128} saves</p>
          <Toggle
            variant="outline"
            pressed={saved}
            onPressedChange={setSaved}
            className="data-[state=on]:[&_svg]:fill-current"
          >
            <HugeiconsIcon icon={Bookmark02Icon} strokeWidth={2} aria-hidden="true" />
            Save
          </Toggle>
        </div>
      </div>
    </article>
  );
}

const marks = [
  { name: "Bold", icon: TextBoldIcon },
  { name: "Italic", icon: TextItalicIcon },
  { name: "Underline", icon: TextUnderlineIcon },
];

function ToggleVariantsDemo() {
  return (
    <Specimens className="max-w-lg">
      {(["default", "outline"] as const).map((variant) => (
        <Specimen key={variant} name={variant} className="basis-48">
          <div className="flex gap-1.5">
            {marks.map(({ name, icon }, index) => (
              <Toggle key={name} variant={variant} aria-label={name} defaultPressed={index === 0}>
                <HugeiconsIcon icon={icon} strokeWidth={2} />
              </Toggle>
            ))}
          </div>
        </Specimen>
      ))}
    </Specimens>
  );
}

function ToggleSizesDemo() {
  return (
    <Specimens className="max-w-xl">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Specimen key={size} name={size}>
          <Toggle variant="outline" size={size}>
            <HugeiconsIcon icon={PinIcon} strokeWidth={2} />
            Pin
          </Toggle>
        </Specimen>
      ))}
    </Specimens>
  );
}

function ToggleControlledDemo() {
  const [muted, setMuted] = React.useState(false);

  return (
    <div className={cn(panel, "max-w-sm overflow-hidden")}>
      <div className="relative grid aspect-video place-items-center bg-neutral-950 text-white">
        <img
          src={people.maya.avatar}
          alt=""
          width={88}
          height={88}
          className={cn(
            "size-22 rounded-full object-cover outline-4 outline-offset-4 transition-[outline-color] duration-300",
            muted ? "outline-transparent" : "outline-emerald-500/70"
          )}
        />
        <p
          aria-live="polite"
          className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs"
        >
          <HugeiconsIcon
            icon={muted ? MicOff01Icon : Mic01Icon}
            strokeWidth={2}
            className="size-3.5"
            aria-hidden="true"
          />
          {muted ? "Your microphone is muted" : "Everyone can hear you"}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2 p-3">
        <Toggle variant="outline" pressed={muted} onPressedChange={setMuted}>
          <HugeiconsIcon icon={muted ? MicOff01Icon : Mic01Icon} strokeWidth={2} />
          Mute
        </Toggle>
        <Toggle variant="outline" disabled>
          <HugeiconsIcon icon={PinIcon} strokeWidth={2} />
          Pin for everyone
        </Toggle>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  toggle: ToggleDemo,
  "toggle-variants": ToggleVariantsDemo,
  "toggle-sizes": ToggleSizesDemo,
  "toggle-controlled": ToggleControlledDemo,
};

export default demos;
