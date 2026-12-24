"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Leaderboard } from "@/components/ui/leaderboard";
import { PixelAvatar } from "@/components/ui/pixel-avatar";

import type { DemoMap } from "./types";

const people = [
  { id: "mira", name: "Mira Halvorsen", detail: "Atlas", score: 9_900_000, streak: 13 },
  { id: "tobias", name: "Tobias Renn", detail: "Relay", score: 5_400_000, streak: 27 },
  { id: "ines", name: "Ines Okafor", detail: "Atlas", score: 3_200_000, streak: 4 },
  { id: "kwame", name: "Kwame Asante", detail: "Cobalt", score: 2_900_000, streak: 38 },
  { id: "yuki", name: "Yuki Tanabe", detail: "Relay", score: 956_700, streak: 7 },
];

const rows = people.map((person) => ({
  ...person,
  avatar: <PixelAvatar seed={person.id} />,
  meta: <span>{person.streak} day streak</span>,
}));

function LeaderboardDemo() {
  const [scores, setScores] = React.useState<Record<string, number>>({});
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      <Leaderboard
        label="Top users this week"
        entries={rows.map((row) => ({ ...row, score: scores[row.id] ?? row.score }))}
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          setScores(
            Object.fromEntries(
              people.map((person) => [person.id, Math.round(Math.random() * 9_000_000) + 500_000])
            )
          )
        }
      >
        New scores
      </Button>
    </div>
  );
}

function LeaderboardSelectDemo() {
  const [selected, setSelected] = React.useState<string[]>(["mira"]);
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Leaderboard
        label="Pick two to compare"
        entries={rows}
        selectable={2}
        selected={selected}
        onSelectedChange={setSelected}
      />
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {selected.length} of 2 picked
      </p>
    </div>
  );
}

function LeaderboardChangeDemo() {
  const changes = [0, 2, -1, -1, 0];
  return (
    <Leaderboard
      label="Places won and lost"
      highlightId="ines"
      startRank={11}
      entries={rows.map(({ meta: _, ...row }, index) => ({ ...row, change: changes[index] }))}
      className="max-w-md"
    />
  );
}

const demos: DemoMap = {
  leaderboard: LeaderboardDemo,
  "leaderboard-select": LeaderboardSelectDemo,
  "leaderboard-change": LeaderboardChangeDemo,
};

export default demos;
