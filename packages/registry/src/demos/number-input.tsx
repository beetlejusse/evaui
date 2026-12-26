"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import * as React from "react";

import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";

import { photo, scenes } from "./photos";
import { Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const CUP_PRICE = 16;

function NumberInputDemo() {
  const [cups, setCups] = React.useState<number | null>(4);

  return (
    <div className={cn(panel, "flex max-w-lg overflow-hidden max-sm:flex-col")}>
      <img
        src={photo(scenes.stoneware, 208, 240)}
        alt="Speckled stoneware cups on a shelf"
        width={208}
        height={240}
        className="w-52 shrink-0 bg-muted object-cover max-sm:h-40 max-sm:w-full"
      />
      <div className="flex flex-1 flex-col p-5">
        <p className="font-semibold text-lg leading-tight">Stoneware cup</p>
        <p className="mt-1 text-muted-foreground text-sm">{usd.format(CUP_PRICE)} each, speckled</p>
        <Label htmlFor="number-input-demo-cups" className="mt-5">
          How many?
        </Label>
        <NumberInput
          id="number-input-demo-cups"
          className="mt-2 max-w-36"
          value={cups}
          onValueChange={setCups}
          min={1}
          max={50}
          aria-describedby="number-input-demo-cups-total"
        />
        <div className="mt-5 flex items-center justify-between gap-4 border-t pt-4">
          <p id="number-input-demo-cups-total" className="font-semibold text-lg tabular-nums">
            {usd.format((cups ?? 0) * CUP_PRICE)}
          </p>
          <Button size="sm" disabled={cups === null}>
            Add to basket
          </Button>
        </div>
      </div>
    </div>
  );
}

function NumberInputDecimalDemo() {
  const [opacity, setOpacity] = React.useState<number | null>(0.3);

  return (
    <div className={cn(panel, "grid gap-4 max-w-xs p-6")}>
      <div className="grid gap-2">
        <Label htmlFor="number-input-demo-opacity">Opacity</Label>
        <NumberInput
          id="number-input-demo-opacity"
          value={opacity}
          onValueChange={setOpacity}
          min={0}
          max={1}
          step={0.1}
          largeStep={0.5}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="number-input-demo-price">Unit price (USD)</Label>
        <NumberInput
          id="number-input-demo-price"
          name="price"
          defaultValue={19.99}
          min={0}
          step={0.01}
          largeStep={1}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="number-input-demo-offset">Offset (px)</Label>
        <NumberInput id="number-input-demo-offset" defaultValue={-8} step={4} />
      </div>
    </div>
  );
}

function NumberInputSizesDemo() {
  return (
    <Specimens>
      <Specimen name="sm" className="basis-48">
        <NumberInput size="sm" defaultValue={8} aria-label="Small" className="w-32" />
      </Specimen>
      <Specimen name="default" className="basis-48">
        <NumberInput defaultValue={9} aria-label="Default" className="w-32" />
      </Specimen>
      <Specimen name="lg" className="basis-48">
        <NumberInput size="lg" defaultValue={10} aria-label="Large" className="w-32" />
      </Specimen>
      <Specimen name="disabled" className="basis-48">
        <NumberInput defaultValue={3} disabled aria-label="Disabled" className="w-32" />
      </Specimen>
      <Specimen name="readOnly" className="basis-48">
        <NumberInput defaultValue={3} readOnly aria-label="Read only" className="w-32" />
      </Specimen>
      <Specimen name="aria-invalid" className="basis-48">
        <div className="grid w-32 gap-2">
          <NumberInput
            defaultValue={0}
            min={0}
            aria-invalid="true"
            aria-label="Guests"
            aria-describedby="number-input-demo-guests-error"
          />
          <p id="number-input-demo-guests-error" className="text-destructive text-xs">
            Add at least one.
          </p>
        </div>
      </Specimen>
    </Specimens>
  );
}

const demos: DemoMap = {
  "number-input": NumberInputDemo,
  "number-input-decimal": NumberInputDecimalDemo,
  "number-input-sizes": NumberInputSizesDemo,
};

export default demos;
