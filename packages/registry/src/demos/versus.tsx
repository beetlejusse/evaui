"use client";

import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { Versus } from "@/components/ui/versus";
import { cn } from "@/lib/utils";
import { panel } from "./scene";

import type { DemoMap } from "./types";

function VersusDemo() {
  return (
    <Versus
      className={cn(panel, "max-w-2xl p-6")}
      a={{ name: "Mira Halvorsen", avatar: <PixelAvatar seed="mira" /> }}
      b={{ name: "Tobias Renn", avatar: <PixelAvatar seed="tobias" /> }}
      metrics={[
        { label: "Tokens", a: 9_900_000, b: 5_400_000 },
        { label: "Streak", a: 13, b: 27, format: (value) => `${value} d` },
        { label: "Sessions", a: 209, b: 184 },
        { label: "Tools", a: 4, b: 4 },
      ]}
    />
  );
}

function VersusLowerDemo() {
  return (
    <Versus
      className={cn(panel, "max-w-2xl p-6")}
      a={{ name: "Before", detail: "November" }}
      b={{ name: "After", detail: "December" }}
      metrics={[
        {
          label: "Load time",
          a: 2.4,
          b: 0.9,
          lowerIsBetter: true,
          format: (value) => `${value} s`,
        },
        { label: "Errors", a: 31, b: 12, lowerIsBetter: true },
        { label: "Visits", a: 48_200, b: 61_900 },
      ]}
    />
  );
}

const demos: DemoMap = { versus: VersusDemo, "versus-lower": VersusLowerDemo };

export default demos;
