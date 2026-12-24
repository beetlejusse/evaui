"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "yearly";

const plans = [
  {
    name: "Solo",
    line: "For one person with a couple of numbers to mind.",
    price: { monthly: 0, yearly: 0 },
    action: "Start free",
    includes: "Includes",
    features: ["Two sources", "One reader", "A brief every Monday", "30 days of history"],
  },
  {
    name: "Team",
    line: "For a team that would rather read than meet.",
    price: { monthly: 36, yearly: 30 },
    action: "Try it for 14 days",
    includes: "Everything in Solo, and",
    recommended: true,
    features: [
      "Ten sources",
      "As many readers as you like",
      "Likely causes for every change",
      "Delivery in each reader’s time zone",
      "Two years of history",
    ],
  },
  {
    name: "Company",
    line: "For several teams that need to agree on the facts.",
    price: { monthly: 180, yearly: 150 },
    action: "Talk to us",
    includes: "Everything in Team, and",
    features: [
      "Unlimited sources",
      "A separate brief per team",
      "Single sign-on and an audit log",
      "A contract and a named engineer",
    ],
  },
];

/** Three plans in one ruled panel, with prices that roll when billing changes. */
export default function PricingTiers() {
  const [billing, setBilling] = React.useState<Billing>("yearly");

  return (
    <section
      aria-labelledby="pricing-title"
      className="bg-background py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <h2
            id="pricing-title"
            className="max-w-lg text-balance font-semibold text-4xl tracking-tight sm:text-5xl"
          >
            Priced by the team, never by the reader
          </h2>
          <SegmentedControl
            aria-label="Billing period"
            value={billing}
            onValueChange={(value) => setBilling(value as Billing)}
          >
            <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
            <SegmentedControlItem value="yearly">
              Yearly
              <span className="text-primary text-xs">2 months free</span>
            </SegmentedControlItem>
          </SegmentedControl>
        </div>

        <ul className="mt-12 grid gap-y-0 divide-y rounded-2xl border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {plans.map((plan) => (
            <li
              key={plan.name}
              className={cn(
                // Six rows shared by all three columns, so every part lines up.
                "relative grid gap-y-0 p-7 sm:p-9 lg:row-span-6 lg:grid-rows-subgrid",
                plan.recommended &&
                  "bg-card before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:bg-primary"
              )}
            >
              <div className="flex h-6 items-center justify-between">
                <h3 className="font-medium text-lg">{plan.name}</h3>
                {plan.recommended ? <Badge variant="secondary">Most teams</Badge> : null}
              </div>
              <p className="mt-2 text-pretty text-muted-foreground text-sm leading-relaxed">
                {plan.line}
              </p>

              <p className="mt-8 flex items-baseline gap-2">
                <AnimatedNumber
                  value={plan.price[billing]}
                  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
                  className="font-medium text-5xl tracking-[-0.04em]"
                />
                <span className="text-muted-foreground text-sm">a month</span>
              </p>
              <p className="mt-1 text-muted-foreground text-sm">
                {plan.price.monthly === 0
                  ? "Free for as long as you like"
                  : billing === "yearly"
                    ? `Billed as $${(plan.price.yearly * 12).toLocaleString("en-US")} a year`
                    : "Billed every month"}
              </p>

              <Button
                asChild
                size="lg"
                variant={plan.recommended ? "default" : "outline"}
                className="mt-7"
              >
                <a href={`#${plan.name.toLowerCase()}`}>{plan.action}</a>
              </Button>

              <div className="mt-9 text-sm">
                <p>{plan.includes}</p>
                <ul className="mt-4 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        strokeWidth={2.5}
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-primary"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
