"use client";

import { AchievementBadge } from "@/components/ui/achievement-badge";

import type { DemoMap } from "./types";

function AchievementBadgeDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
      <AchievementBadge title="First burn" glyph="flame" />
      <AchievementBadge title="Night owl" glyph="moon" tier="silver" />
      <AchievementBadge title="Top 10" glyph="trophy" tier="gold" />
      <AchievementBadge title="Liftoff" glyph="rocket" tier="accent" />
    </div>
  );
}

function AchievementBadgeLockedDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3">
      <AchievementBadge
        title="Month on fire"
        description="Keep a 30-day streak"
        glyph="calendar"
        locked
        progress={0.4}
      />
      <AchievementBadge
        title="Unstoppable"
        description="Keep a 100-day streak"
        glyph="bolt"
        locked
        progress={0.12}
      />
    </div>
  );
}

function AchievementBadgeCustomDemo() {
  return (
    <AchievementBadge
      title="Checkmate"
      description="Drawn from rows of # and ."
      tier="gold"
      glyph={["..#.#..", "..###..", "..###..", "...#...", "..###..", ".#####.", ".#####."]}
      className="w-48"
    />
  );
}

const demos: DemoMap = {
  "achievement-badge": AchievementBadgeDemo,
  "achievement-badge-locked": AchievementBadgeLockedDemo,
  "achievement-badge-custom": AchievementBadgeCustomDemo,
};

export default demos;
