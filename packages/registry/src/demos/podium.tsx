import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { Podium } from "@/components/ui/podium";

import type { DemoMap } from "./types";

const top = [
  { id: "mira", name: "Mira Halvorsen", value: "9.9B", detail: "Night shift" },
  { id: "tobias", name: "Tobias Renn", value: "5.4B", detail: "Main character" },
  { id: "ines", name: "Ines Okafor", value: "3.2B", detail: "Early bird" },
];

function PodiumDemo() {
  return (
    <Podium
      entries={top.map((person) => ({ ...person, avatar: <PixelAvatar seed={person.id} /> }))}
    />
  );
}

function PodiumPairDemo() {
  return (
    <Podium
      className="max-w-xs"
      entries={[
        { id: "a", name: "Team Fjord", value: "128 pts" },
        { id: "b", name: "Team Dune", value: "121 pts" },
      ]}
    />
  );
}

const demos: DemoMap = { podium: PodiumDemo, "podium-pair": PodiumPairDemo };

export default demos;
