"use client";

import * as React from "react";

import { BalanceScale } from "@/components/ui/balance-scale";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

/** A weight for a pan. A heavier one is taller. */
function Weight({ heavy = 1, className }: { heavy?: number; className?: string }) {
  return (
    <span
      className={cn("w-[4.4cqw] rounded-[0.8cqw] bg-foreground/80", className)}
      style={{ height: `${2.4 + heavy * 1.6}cqw` }}
    />
  );
}

const considerations = [
  { id: "speed", label: "Twice as fast to load", side: "for", weight: 3 },
  { id: "plugins", label: "Opens the door to plugins", side: "for", weight: 2 },
  { id: "debt", label: "Clears four years of debt", side: "for", weight: 2 },
  { id: "freeze", label: "Feature freeze for a quarter", side: "against", weight: 3 },
  { id: "bugs", label: "New bugs in a stable editor", side: "against", weight: 2 },
  { id: "docs", label: "Every guide needs redoing", side: "against", weight: 1 },
] as const;

function BalanceScaleDemo() {
  const [picked, setPicked] = React.useState<readonly string[]>(["speed", "freeze", "bugs"]);
  const counted = considerations.filter((item) => picked.includes(item.id));
  const sum = (side: "for" | "against") =>
    counted.filter((item) => item.side === side).reduce((total, item) => total + item.weight, 0);
  const weights = (side: "for" | "against") =>
    counted
      .filter((item) => item.side === side)
      .map((item) => <Weight key={item.id} heavy={item.weight} />);

  return (
    <div className="grid w-full max-w-2xl @2xl:grid-cols-2 items-center gap-8">
      <BalanceScale
        className="mx-auto"
        left={{ label: "Rewrite", value: sum("for"), items: weights("for") }}
        right={{ label: "Keep", value: sum("against"), items: weights("against") }}
      />
      <fieldset className="min-w-0">
        <legend className="font-medium text-sm">Rewrite the editor?</legend>
        <ul className="mt-3 flex flex-col gap-1.5">
          {considerations.map((item) => {
            const on = picked.includes(item.id);
            return (
              <li key={item.id}>
                <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() =>
                      setPicked((current) =>
                        on ? current.filter((id) => id !== item.id) : [...current, item.id]
                      )
                    }
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span className={on ? "text-foreground" : "text-muted-foreground"}>
                    {item.label}
                  </span>
                  <span className="ms-auto shrink-0 text-muted-foreground text-xs tabular-nums">
                    {item.side === "for" ? "Rewrite" : "Keep"} +{item.weight}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
    </div>
  );
}

function BalanceScaleVotesDemo() {
  const [votes, setVotes] = React.useState({ tabs: 4, spaces: 6 });
  const stack = (count: number) =>
    Array.from({ length: Math.min(count, 12) }, (_, index) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: identical weights, told apart only by position
      <Weight key={index} heavy={0} className="rounded-full" />
    ));

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <BalanceScale
        left={{
          label: "Tabs",
          value: votes.tabs,
          items: stack(votes.tabs),
          color: "oklch(0.62 0.17 250)",
        }}
        right={{
          label: "Spaces",
          value: votes.spaces,
          items: stack(votes.spaces),
          color: "oklch(0.7 0.16 60)",
        }}
        formatValue={(value) => (value === 1 ? "1 vote" : `${value} votes`)}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setVotes((current) => ({ ...current, tabs: current.tabs + 1 }))}
        >
          Vote tabs
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setVotes((current) => ({ ...current, spaces: current.spaces + 1 }))}
        >
          Vote spaces
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setVotes({ tabs: 0, spaces: 0 })}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}

const teams = [
  { seats: 5, hosted: 95, managed: 60 },
  { seats: 25, hosted: 140, managed: 300 },
  { seats: 100, hosted: 310, managed: 1200 },
];

const dollars = (value: number) => `$${value}`;

function BalanceScaleCostDemo() {
  const [team, setTeam] = React.useState(teams[1]);
  if (!team) return null;

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4">
      <BalanceScale
        size="sm"
        max={10}
        sensitivity={1.5}
        left={{ label: "Self-hosted", value: team.hosted, color: "oklch(0.6 0.13 175)" }}
        right={{ label: "Managed", value: team.managed, color: "oklch(0.55 0.2 300)" }}
        formatValue={dollars}
        aria-label={`Monthly cost for ${team.seats} seats: self-hosted ${dollars(team.hosted)}, managed ${dollars(team.managed)}.`}
      />
      <fieldset className="flex flex-wrap justify-center gap-2">
        <legend className="sr-only">Team size</legend>
        {teams.map((option) => (
          <Button
            key={option.seats}
            type="button"
            size="sm"
            variant={option === team ? "secondary" : "ghost"}
            aria-pressed={option === team}
            onClick={() => setTeam(option)}
          >
            {option.seats} seats
          </Button>
        ))}
      </fieldset>
    </div>
  );
}

const demos: DemoMap = {
  "balance-scale": BalanceScaleDemo,
  "balance-scale-votes": BalanceScaleVotesDemo,
  "balance-scale-cost": BalanceScaleCostDemo,
};

export default demos;
