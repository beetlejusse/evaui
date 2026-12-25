"use client";

import { ArrowUp02Icon, FireIcon, ZapIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { ActivityFeed, type ActivityFeedItem } from "@/components/ui/activity-feed";
import { Button } from "@/components/ui/button";
import { PixelAvatar } from "@/components/ui/pixel-avatar";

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
];

function ActivityFeedDemo() {
  const [items, setItems] = React.useState(start);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ActivityFeed label="Recent activity" items={items.slice(0, 5)} />
      <Button
        variant="outline"
        size="sm"
        className="self-center"
        onClick={() =>
          setItems((current) => [
            {
              id: String(current.length + 1),
              avatar: <PixelAvatar seed="mira" />,
              content: (
                <>
                  <strong>Mira Halvorsen</strong> reached{" "}
                  <strong>{current.length + 7} million</strong> tokens
                </>
              ),
              time: "Just now",
              icon: fire,
            },
            ...current,
          ])
        }
      >
        Add an event
      </Button>
    </div>
  );
}

function ActivityFeedEmptyDemo() {
  return <ActivityFeed label="Activity" items={[]} empty="Run a sync to see activity here" />;
}

const demos: DemoMap = {
  "activity-feed": ActivityFeedDemo,
  "activity-feed-empty": ActivityFeedEmptyDemo,
};

export default demos;
