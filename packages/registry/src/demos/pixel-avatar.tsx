import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { cn } from "@/lib/utils";
import { panel } from "./scene";

import type { DemoMap } from "./types";

const names = ["mira", "tobias", "ines", "kwame", "yuki", "sol", "ada", "ravi", "lena", "otto"];

function PixelAvatarDemo() {
  return (
    <div className="flex max-w-88 flex-wrap justify-center gap-4">
      {names.map((name) => (
        <PixelAvatar key={name} seed={name} label={name} className="size-14" />
      ))}
    </div>
  );
}

const titles = [
  { title: "Night shift", reason: "Most commits after 22:00" },
  { title: "Early bird", reason: "First push before 07:00" },
  { title: "Bug magnet", reason: "Most issues closed" },
  { title: "Merge queen", reason: "Most reviews finished" },
];

function PixelAvatarTitlesDemo() {
  return (
    <ul className={cn(panel, "max-w-sm divide-y text-sm")}>
      {titles.map(({ title, reason }) => (
        <li key={title} className="flex items-center gap-3 px-5 py-3">
          <PixelAvatar seed={title} className="size-9" />
          <div className="min-w-0">
            <p className="truncate font-medium">{title}</p>
            <p className="truncate text-muted-foreground">{reason}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

const demos: DemoMap = {
  "pixel-avatar": PixelAvatarDemo,
  "pixel-avatar-titles": PixelAvatarTitlesDemo,
};

export default demos;
