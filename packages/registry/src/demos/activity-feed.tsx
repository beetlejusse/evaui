"use client";

import { cn } from "@/lib/utils";
import { ArrowUp02Icon, FireIcon, ZapIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { ActivityFeed, type ActivityFeedItem } from "@/components/ui/activity-feed";
import { Button } from "@/components/ui/button";
import { PixelAvatar } from "@/components/ui/pixel-avatar";

import { panel } from "./scene";
import type { DemoMap } from "./types";

const zap = <HugeiconsIcon icon={ZapIcon} className="text-amber-500" />;
const up = <HugeiconsIcon icon={ArrowUp02Icon} className="text-sky-500" />;
const fire = <HugeiconsIcon icon={FireIcon} className="text-primary" />;

const start: ActivityFeedItem[] = [
  {
    id: "1",
    avatar: <PixelAvatar seed="ines" />,
    content: (
      <>
        <strong>Ines Okafor</strong> passed <strong>Tobias Renn</strong>, now <strong>#3</strong>
      </>
    ),
    time: "6 h ago",
    icon: up,
  },
  {
    id: "2",
    avatar: <PixelAvatar seed="kwame" />,
    content: (
      <>
        <strong>Kwame Asante</strong> hit a <strong>7-day</strong> streak
      </>
    ),
    time: "17 h ago",
    icon: zap,
  },
  {
    id: "3",
    avatar: <PixelAvatar seed="tobias" />,
    content: (
      <>
        <strong>Tobias Renn</strong> reached <strong>28 billion</strong> tokens
      </>
    ),
    time: "Yesterday",
    icon: fire,
  },
  {
    id: "4",
    avatar: <PixelAvatar seed="yuki" />,
    content: (
      <>
        <strong>Yuki Tanabe</strong> climbed <strong>four places</strong> in one night
      </>
    ),
    time: "2 days ago",
    icon: up,
  },
  {
    id: "5",
    avatar: <PixelAvatar seed="mira" />,
    content: (
      <>
        <strong>Mira Halvorsen</strong> joined the board
      </>
    ),
    time: "3 days ago",
  },
];

const next = [
  { seed: "mira", name: "Mira Halvorsen", what: "reached", value: "10 million tokens", icon: fire },
  { seed: "kwame", name: "Kwame Asante", what: "is back at", value: "#4", icon: up },
  { seed: "yuki", name: "Yuki Tanabe", what: "started a", value: "new streak", icon: zap },
];

function ActivityFeedDemo() {
  const [items, setItems] = React.useState(start);

  const add = () =>
    setItems((current) => {
      const event = next[current.length % next.length] ?? next[0];
      if (!event) return current;
      return [
        {
          id: String(current.length + 1),
          avatar: <PixelAvatar seed={event.seed} />,
          content: (
            <>
              <strong>{event.name}</strong> {event.what} <strong>{event.value}</strong>
            </>
          ),
          time: "Just now",
          icon: event.icon,
        },
        ...current,
      ];
    });

  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="flex items-center justify-between gap-4 border-b py-3 ps-5 pe-3">
        <p className="font-semibold">Activity</p>
        <Button variant="outline" size="sm" onClick={add}>
          Add an event
        </Button>
      </div>
      <ActivityFeed label="Recent activity" items={items.slice(0, 5)} className="px-5 py-2" />
    </div>
  );
}

function ActivityFeedEmptyDemo() {
  const [items, setItems] = React.useState<ActivityFeedItem[]>([]);
  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="flex items-center justify-between gap-4 border-b py-3 ps-5 pe-3">
        <p className="font-semibold">Activity</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setItems(items.length > 0 ? [] : start.slice(0, 2))}
        >
          {items.length > 0 ? "Clear" : "Sync now"}
        </Button>
      </div>
      <ActivityFeed
        label="Activity"
        items={items}
        empty="Run a sync to see activity here"
        className="px-5 py-2"
      />
    </div>
  );
}

const demos: DemoMap = {
  "activity-feed": ActivityFeedDemo,
  "activity-feed-empty": ActivityFeedEmptyDemo,
};

export default demos;
