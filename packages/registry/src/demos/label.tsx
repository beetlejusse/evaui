"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { panel } from "./scene";

import type { DemoMap } from "./types";

const addressFields = [
  { id: "name", label: "Full name", autoComplete: "name", value: "Ada Lovelace", wide: true },
  {
    id: "street",
    label: "Street",
    autoComplete: "address-line1",
    value: "12 St James’s Square",
    wide: true,
  },
  { id: "city", label: "City", autoComplete: "address-level2", value: "London", wide: false },
  {
    id: "postcode",
    label: "Postcode",
    autoComplete: "postal-code",
    value: "SW1Y 4JH",
    wide: false,
  },
];

function LabelDemo() {
  return (
    <div className={cn(panel, "max-w-md p-5")}>
      <p className="font-semibold">Delivery address</p>
      <p className="mt-0.5 text-muted-foreground text-sm">
        Press a label and its field takes the focus.
      </p>
      <div className="mt-5 grid grid-cols-2 gap-4">
        {addressFields.map(({ id, label, autoComplete, value, wide }) => (
          <div key={id} className={cn("grid gap-2", wide && "col-span-2")}>
            <Label htmlFor={`label-demo-${id}`}>{label}</Label>
            <Input
              id={`label-demo-${id}`}
              name={id}
              autoComplete={autoComplete}
              defaultValue={value}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function LabelDisabledDemo() {
  return (
    <div className={cn(panel, "max-w-sm p-6")}>
      <div className="grid gap-2">
        <Input
          id="label-demo-disabled"
          className="peer order-2"
          defaultValue="Harbor Studio"
          disabled
        />
        <Label htmlFor="label-demo-disabled" className="order-1">
          Workspace
        </Label>
      </div>
      <p className="mt-3 text-muted-foreground text-sm">Only an owner can rename it.</p>
    </div>
  );
}

function LabelRequiredDemo() {
  return (
    <div className={cn(panel, "grid max-w-sm gap-2 p-6")}>
      <Label htmlFor="label-demo-required">
        Full name
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      </Label>
      <Input
        id="label-demo-required"
        name="name"
        autoComplete="name"
        required
        placeholder="Ada Lovelace"
        aria-describedby="label-demo-required-hint"
      />
      <p id="label-demo-required-hint" className="text-muted-foreground text-sm">
        Printed on the invoice exactly as you write it.
      </p>
    </div>
  );
}

const demos: DemoMap = {
  label: LabelDemo,
  "label-disabled": LabelDisabledDemo,
  "label-required": LabelRequiredDemo,
};

export default demos;
