import { LiveIndicator } from "@/components/ui/live-indicator";

import type { DemoMap } from "./types";

function LiveIndicatorDemo() {
  return <LiveIndicator className="text-sm">Live, updated just now</LiveIndicator>;
}

function LiveIndicatorStatusesDemo() {
  return (
    <div className="grid gap-3">
      <LiveIndicator>Syncing now</LiveIndicator>
      <LiveIndicator status="away">Away for 20 minutes</LiveIndicator>
      <LiveIndicator status="down" pulse>
        Connection lost
      </LiveIndicator>
      <LiveIndicator status="offline">Offline</LiveIndicator>
    </div>
  );
}

const demos: DemoMap = {
  "live-indicator": LiveIndicatorDemo,
  "live-indicator-statuses": LiveIndicatorStatusesDemo,
};

export default demos;
