import { LiveIndicator } from "@/components/ui/live-indicator";
import { cn } from "@/lib/utils";
import {
  ComputerIcon,
  HardDriveIcon,
  LaptopIcon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { photo, scenes } from "./photos";
import { panel } from "./scene";

import type { DemoMap } from "./types";

function LiveIndicatorDemo() {
  return (
    <div className={cn(panel, "max-w-md overflow-hidden")}>
      <div className="relative">
        <img
          src={photo(scenes.crowd, 448, 252)}
          alt="A concert crowd with raised hands"
          width={448}
          height={252}
          className="aspect-video w-full bg-muted object-cover"
        />
        <LiveIndicator className="absolute top-3 left-3 rounded-full bg-black/60 px-2.5 py-1 font-medium text-white backdrop-blur-sm">
          Live
        </LiveIndicator>
        <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-1 font-medium text-white text-xs tabular-nums backdrop-blur-sm">
          2,140 watching
        </span>
      </div>
      <div className="p-4">
        <p className="font-semibold">Low Tide Choir, last night of the tour</p>
        <p className="mt-0.5 text-muted-foreground text-sm">Started 40 minutes ago in Tallinn</p>
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 border-t px-4 py-3">
        <li>
          <LiveIndicator pulse={false}>Main stage</LiveIndicator>
        </li>
        <li>
          <LiveIndicator status="away">Tent, back at 21:30</LiveIndicator>
        </li>
        <li>
          <LiveIndicator status="offline">Courtyard</LiveIndicator>
        </li>
      </ul>
    </div>
  );
}

function LiveIndicatorStatusesDemo() {
  const devices = [
    {
      name: "Studio computer",
      icon: ComputerIcon,
      status: <LiveIndicator>Syncing now</LiveIndicator>,
    },
    {
      name: "Phone",
      icon: SmartPhone01Icon,
      status: <LiveIndicator status="away">Away for 20 minutes</LiveIndicator>,
    },
    {
      name: "Archive drive",
      icon: HardDriveIcon,
      status: (
        <LiveIndicator status="down" pulse>
          Connection lost
        </LiveIndicator>
      ),
    },
    {
      name: "Old laptop",
      icon: LaptopIcon,
      status: <LiveIndicator status="offline">Offline</LiveIndicator>,
    },
  ];
  return (
    <ul aria-label="Devices" className={cn(panel, "max-w-md divide-y")}>
      {devices.map(({ name, icon, status }) => (
        <li key={name} className="flex items-center gap-3 px-5 py-3.5 text-sm">
          <HugeiconsIcon
            icon={icon}
            strokeWidth={1.8}
            aria-hidden="true"
            className="size-5 text-muted-foreground"
          />
          <span className="flex-1 font-medium">{name}</span>
          {status}
        </li>
      ))}
    </ul>
  );
}

const demos: DemoMap = {
  "live-indicator": LiveIndicatorDemo,
  "live-indicator-statuses": LiveIndicatorStatusesDemo,
};

export default demos;
