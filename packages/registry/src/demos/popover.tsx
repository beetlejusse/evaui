"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import * as React from "react";
import { photo, scenes } from "./photos";
import { SettingRow, compass, panel } from "./scene";

import type { DemoMap } from "./types";

function PopoverDemo() {
  const [size, setSize] = React.useState({ width: 220, height: 140 });
  const field = (side: "width" | "height", max: number) => ({
    id: `popover-demo-${side}`,
    type: "number",
    min: 80,
    max,
    value: size[side] || "",
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setSize({ ...size, [side]: Math.min(max, Number(event.target.value)) }),
    className: "col-span-2 h-8 tabular-nums",
  });

  return (
    <div className={cn(panel, "max-w-lg overflow-hidden")}>
      <div className="flex items-center justify-between gap-4 border-b py-2 pr-2 pl-4">
        <p className="truncate font-medium text-sm">Cover, page 3</p>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="tabular-nums">
              {size.width} × {size.height}
              <span className="sr-only">, edit dimensions</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72">
            <div className="grid gap-4">
              <div className="space-y-1">
                <h4 className="font-medium text-sm leading-none">Dimensions</h4>
                <p className="text-muted-foreground text-sm">The picture follows as you type.</p>
              </div>
              <div className="grid gap-2">
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="popover-demo-width">Width</Label>
                  <Input {...field("width", 260)} />
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="popover-demo-height">Height</Label>
                  <Input {...field("height", 180)} />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <div className="grid h-60 place-items-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-[size:16px_16px] bg-muted/30">
        <div
          className="relative outline-2 outline-primary transition-[width,height] duration-200 ease-out motion-reduce:transition-none"
          style={{ width: Math.max(80, size.width), height: Math.max(80, size.height) }}
        >
          <img
            src={photo(scenes.marble, 260, 180)}
            alt="Pink and blue marbled paint"
            className="size-full bg-muted object-cover"
          />
          {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map(
            (corner) => (
              <span
                key={corner}
                className={cn("absolute size-2 border border-primary bg-background", corner)}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
}

const sides = ["top", "right", "bottom", "left"] as const;

function PopoverSidesDemo() {
  return (
    <div className={compass.root}>
      {sides.map((side) => (
        <Popover key={side}>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn("capitalize", compass[side])}>
              {side}
            </Button>
          </PopoverTrigger>
          <PopoverContent side={side} className="w-auto px-3 py-2 text-sm">
            Opens on the {side}.
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

function PopoverCloseDemo() {
  return (
    <Popover>
      <SettingRow title="Team" detail="4 of 10 seats in use">
        <PopoverTrigger asChild>
          <Button>Invite teammate</Button>
        </PopoverTrigger>
      </SettingRow>
      <PopoverContent align="start" className="w-80">
        <form className="grid gap-3" onSubmit={(event) => event.preventDefault()}>
          <div className="grid gap-2">
            <Label htmlFor="popover-demo-invite">Email</Label>
            <Input
              id="popover-demo-invite"
              type="email"
              name="email"
              autoComplete="off"
              spellCheck={false}
              placeholder="grace@evaui.tech"
            />
          </div>
          <div className="flex justify-end gap-2">
            <PopoverClose asChild>
              <Button variant="ghost" size="sm">
                Cancel
              </Button>
            </PopoverClose>
            <PopoverClose asChild>
              <Button size="sm" type="submit">
                Send invite
              </Button>
            </PopoverClose>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

const demos: DemoMap = {
  popover: PopoverDemo,
  "popover-sides": PopoverSidesDemo,
  "popover-close": PopoverCloseDemo,
};

export default demos;
