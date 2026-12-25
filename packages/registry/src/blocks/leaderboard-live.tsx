"use client";

import { ArrowUp02Icon, FireIcon, ZapIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { ActivityFeed } from "@/components/ui/activity-feed";
import { Leaderboard } from "@/components/ui/leaderboard";
import { LiveIndicator } from "@/components/ui/live-indicator";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { Podium } from "@/components/ui/podium";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

type Range = "week" | "month" | "all";

const people: {
  id: string;
  name: string;
  agent: string;
  streak: number;
  scores: Record<Range, number>;
}[] = [
  {
    id: "mira",
    name: "Mira Halvorsen",
    agent: "Atlas",
    streak: 13,
    scores: { week: 9.9e9, month: 18.4e9, all: 21.7e9 },
  },
  {
    id: "tobias",
    name: "Tobias Renn",
    agent: "Relay",
    streak: 27,
    scores: { week: 5.4e9, month: 22.1e9, all: 26.6e9 },
  },
  {
    id: "ines",
    name: "Ines Okafor",
    agent: "Atlas",
    streak: 4,
    scores: { week: 3.2e9, month: 9.8e9, all: 34.4e9 },
  },
  {
    id: "kwame",
    name: "Kwame Asante",
    agent: "Cobalt",
    streak: 38,
    scores: { week: 2.9e9, month: 12.6e9, all: 24.5e9 },
  },
  {
    id: "yuki",
    name: "Yuki Tanabe",
    agent: "Relay",
    streak: 7,
    scores: { week: 956e6, month: 3.1e9, all: 10.6e9 },
  },
  {
    id: "ravi",
    name: "Ravi Menon",
    agent: "Nimbus",
    streak: 33,
    scores: { week: 640e6, month: 4.4e9, all: 7.1e9 },
  },
];

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const events = [
  {
    id: "1",
    avatar: <PixelAvatar seed="ines" />,
    content: (
      <>
        <strong>Ines Okafor</strong> passed <strong>Kwame Asante</strong>, now <strong>#3</strong>
      </>
    ),
    time: "11 min ago",
    icon: <HugeiconsIcon icon={ArrowUp02Icon} className="text-sky-500" />,
  },
  {
    id: "2",
    avatar: <PixelAvatar seed="yuki" />,
    content: (
      <>
        <strong>Yuki Tanabe</strong> hit a <strong>7-day</strong> streak
      </>
    ),
    time: "6 h ago",
    icon: <HugeiconsIcon icon={ZapIcon} className="text-amber-500" />,
  },
  {
    id: "3",
    avatar: <PixelAvatar seed="tobias" />,
    content: (
      <>
        <strong>Tobias Renn</strong> reached <strong>26 billion</strong> tokens
      </>
    ),
    time: "9 h ago",
    icon: <HugeiconsIcon icon={FireIcon} className="text-primary" />,
  },
];

/** The top three, the full ranking and the latest events, for a time range you pick. */
export default function LeaderboardLive() {
  const [range, setRange] = React.useState<Range>("week");
  const ranked = [...people].sort((a, b) => b.scores[range] - a.scores[range]);

  return (
    <section aria-labelledby="board-title" className="bg-background py-16 text-foreground sm:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <LiveIndicator>Live, updated just now</LiveIndicator>
            <h2 id="board-title" className="mt-3 font-medium text-4xl tracking-tight">
              Leaderboard
            </h2>
            <p className="mt-2 text-muted-foreground">Ranked by tokens, from real usage logs</p>
          </div>
          <SegmentedControl
            aria-label="Time range"
            value={range}
            onValueChange={(next) => setRange(next as Range)}
          >
            <SegmentedControlItem value="week">7 days</SegmentedControlItem>
            <SegmentedControlItem value="month">30 days</SegmentedControlItem>
            <SegmentedControlItem value="all">All time</SegmentedControlItem>
          </SegmentedControl>
        </div>

        <div className="mt-8 flex justify-center overflow-hidden rounded-2xl border bg-card px-4 pt-8 text-card-foreground">
          <Podium
            entries={ranked.slice(0, 3).map((person) => ({
              id: person.id,
              name: person.name,
              detail: person.agent,
              value: compact.format(person.scores[range]),
              avatar: <PixelAvatar seed={person.id} />,
            }))}
          />
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
          <Leaderboard
            label="Everyone, by tokens"
            formatScore={compact.format}
            entries={people.map((person) => ({
              id: person.id,
              name: person.name,
              detail: person.agent,
              score: person.scores[range],
              avatar: <PixelAvatar seed={person.id} />,
              meta: <span>{person.streak} day streak</span>,
            }))}
          />
          <div className="rounded-xl border bg-card p-5 text-card-foreground">
            <h3 className="mb-2 font-medium">Latest</h3>
            <ActivityFeed label="Latest events" items={events} />
          </div>
        </div>
      </div>
    </section>
  );
}
