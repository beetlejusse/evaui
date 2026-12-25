import { PixelAvatar } from "@/components/ui/pixel-avatar";

import type { DemoMap } from "./types";

const names = ["mira", "tobias", "ines", "kwame", "yuki", "sol", "ada", "ravi", "lena", "otto"];

function PixelAvatarDemo() {
  return (
    <div className="flex max-w-md flex-wrap justify-center gap-4">
      {names.map((name) => (
        <PixelAvatar key={name} seed={name} label={name} className="size-14" />
      ))}
    </div>
  );
}

function PixelAvatarTitlesDemo() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3 font-medium text-sm">
      {["Night shift", "Early bird", "Bug magnet", "Merge queen"].map((title) => (
        <li key={title} className="flex items-center gap-2">
          <PixelAvatar seed={title} className="size-6" />
          {title}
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
