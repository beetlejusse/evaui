import { Calendar03Icon, Coins01Icon, Database01Icon, FireIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { StatTile, StatTileGroup } from "@/components/ui/stat-tile";

import type { DemoMap } from "./types";

function StatTileDemo() {
  return (
    <StatTileGroup minWidth="11rem" className="max-w-3xl">
      <StatTile
        label="Lifetime tokens"
        value="8.38B"
        note="−47% this week"
        tone="negative"
        icon={<HugeiconsIcon icon={FireIcon} />}
      />
      <StatTile
        label="Estimated spend"
        value="$920"
        note="$6.43 a day"
        icon={<HugeiconsIcon icon={Coins01Icon} />}
      />
      <StatTile
        label="Streak"
        value="26 days"
        note="Personal best"
        tone="positive"
        icon={<HugeiconsIcon icon={Calendar03Icon} />}
      />
      <StatTile
        label="Cache hits"
        value="97%"
        note="+2 points"
        tone="positive"
        icon={<HugeiconsIcon icon={Database01Icon} />}
      />
    </StatTileGroup>
  );
}

function StatTileInsetDemo() {
  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-5">
      <p className="mb-4 font-medium">Hours with your agents</p>
      <StatTileGroup minWidth="7rem">
        <StatTile variant="inset" label="Sessions" value="209" />
        <StatTile variant="inset" label="Average" value="4.7 h" hint="15 active days" />
        <StatTile variant="inset" label="Longest" value="2.5 h" hint="December 1" />
      </StatTileGroup>
    </div>
  );
}

function StatTileCenteredDemo() {
  return (
    <StatTileGroup className="max-w-2xl">
      <StatTile align="center" value="1.18B" label="tokens today" />
      <StatTile align="center" value="21" label="people on the board" />
      <StatTile align="center" value="$43.7K" label="estimated spend" />
    </StatTileGroup>
  );
}

const demos: DemoMap = {
  "stat-tile": StatTileDemo,
  "stat-tile-inset": StatTileInsetDemo,
  "stat-tile-centered": StatTileCenteredDemo,
};

export default demos;
