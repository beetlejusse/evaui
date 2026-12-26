"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { panel } from "./scene";
import type { DemoMap } from "./types";

const notifyChoices = [
  { value: "all", label: "Everything", hint: "About 40 a day in your channels" },
  { value: "mentions", label: "Mentions and direct messages", hint: "About 6 a day" },
  { value: "none", label: "Nothing", hint: "A summary waits for you every morning" },
];

function RadioGroupDemo() {
  return (
    <div className={cn(panel, "max-w-md p-5")}>
      <p id="radio-group-demo-notify-label" className="font-semibold">
        Notify me about
      </p>
      <p className="mt-0.5 text-muted-foreground text-sm">
        Applies to your phone and this browser.
      </p>
      <RadioGroup
        defaultValue="mentions"
        aria-labelledby="radio-group-demo-notify-label"
        className="mt-4 gap-0"
      >
        {notifyChoices.map(({ value, label, hint }) => (
          <Label
            key={value}
            htmlFor={`radio-group-demo-notify-${value}`}
            className="-mx-2 flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/50"
          >
            <RadioGroupItem
              value={value}
              id={`radio-group-demo-notify-${value}`}
              className="mt-px"
            />
            <span className="grid gap-1">
              {label}
              <span className="font-normal text-muted-foreground">{hint}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>
    </div>
  );
}

const plans = [
  {
    value: "starter",
    name: "Starter",
    price: "Free",
    description: "Up to 3 projects and community support.",
  },
  {
    value: "team",
    name: "Team",
    price: "$12 per seat",
    description: "Unlimited projects, shared themes, and review links.",
  },
  {
    value: "enterprise",
    name: "Enterprise",
    price: "Custom",
    description: "Single sign-on, audit logs, and a dedicated support engineer.",
  },
];

function RadioGroupCardsDemo() {
  return (
    <RadioGroup defaultValue="team" aria-label="Plan" className="w-full max-w-sm">
      {plans.map((plan) => {
        const id = `radio-group-demo-plan-${plan.value}`;
        return (
          <Label
            key={plan.value}
            htmlFor={id}
            className="cursor-pointer items-start gap-3 rounded-lg border p-4 font-normal leading-normal transition-colors hover:bg-accent/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
          >
            <RadioGroupItem
              value={plan.value}
              id={id}
              aria-labelledby={`${id}-name`}
              aria-describedby={`${id}-description`}
              className="mt-0.5"
            />
            <span className="grid flex-1 gap-1">
              <span className="flex items-baseline justify-between gap-3">
                <span id={`${id}-name`} className="font-medium">
                  {plan.name}
                </span>
                <span className="text-muted-foreground text-xs">{plan.price}</span>
              </span>
              <span id={`${id}-description`} className="text-muted-foreground">
                {plan.description}
              </span>
            </span>
          </Label>
        );
      })}
    </RadioGroup>
  );
}

function RadioGroupHorizontalDemo() {
  return (
    <div className={cn(panel, "grid gap-3 max-w-md p-6")}>
      <p id="radio-group-demo-billing-label" className="font-medium text-sm">
        Billing period
      </p>
      <RadioGroup
        defaultValue="monthly"
        aria-labelledby="radio-group-demo-billing-label"
        className="flex flex-wrap gap-x-6 gap-y-3"
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem value="monthly" id="radio-group-demo-billing-monthly" />
          <Label htmlFor="radio-group-demo-billing-monthly" className="font-normal">
            Monthly
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="yearly" id="radio-group-demo-billing-yearly" />
          <Label htmlFor="radio-group-demo-billing-yearly" className="font-normal">
            Yearly
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="lifetime" id="radio-group-demo-billing-lifetime" disabled />
          <Label htmlFor="radio-group-demo-billing-lifetime" className="font-normal">
            Lifetime (sold out)
          </Label>
        </div>
      </RadioGroup>
    </div>
  );
}

const regions = [
  { value: "fra1", label: "Frankfurt" },
  { value: "iad1", label: "Washington, D.C." },
  { value: "sin1", label: "Singapore" },
];

function RadioGroupFormDemo() {
  const [region, setRegion] = React.useState<string | null>(null);

  return (
    <form
      className={cn(panel, "grid gap-4 max-w-sm p-6")}
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get("region");
        setRegion(typeof value === "string" ? value : null);
      }}
    >
      <div className="grid gap-3">
        <p id="radio-group-demo-region-label" className="font-medium text-sm">
          Deploy region
        </p>
        <RadioGroup
          name="region"
          defaultValue="fra1"
          required
          aria-labelledby="radio-group-demo-region-label"
        >
          {regions.map((option) => (
            <div key={option.value} className="flex items-center gap-3">
              <RadioGroupItem value={option.value} id={`radio-group-demo-region-${option.value}`} />
              <Label htmlFor={`radio-group-demo-region-${option.value}`} className="font-normal">
                {option.label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm">
          Deploy
        </Button>
        <output className="text-muted-foreground text-sm" aria-live="polite">
          {region ? `Deploying to ${region}` : null}
        </output>
      </div>
    </form>
  );
}

const demos: DemoMap = {
  "radio-group": RadioGroupDemo,
  "radio-group-cards": RadioGroupCardsDemo,
  "radio-group-horizontal": RadioGroupHorizontalDemo,
  "radio-group-form": RadioGroupFormDemo,
};

export default demos;
