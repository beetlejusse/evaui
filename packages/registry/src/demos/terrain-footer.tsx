"use client";

import { TerrainFooter } from "@/components/ui/terrain-footer";

import type { DemoMap } from "./types";

const legalLinks = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
];

function TerrainFooterDemo() {
  return (
    <TerrainFooter
      tagline="Everything we make, copied into your app and yours to change."
      legalLinks={legalLinks}
    />
  );
}

function TerrainFooterLettersDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <TerrainFooter
        brand="Basecamp 9"
        letters="/\^"
        accent="oklch(0.75 0.16 60)"
        size={13}
        tagline="Guided climbs above four thousand meters."
        columns={[
          {
            title: "Routes",
            links: [
              { label: "North ridge", href: "#north" },
              { label: "Glacier traverse", href: "#glacier" },
              { label: "Winter ascents", href: "#winter" },
            ],
          },
          {
            title: "Plan",
            links: [
              { label: "Dates", href: "#dates" },
              { label: "Kit list", href: "#kit" },
              { label: "Weather", href: "https://example.com", external: true },
            ],
          },
        ]}
        legal="© 2026 Basecamp 9"
      />
    </div>
  );
}

function TerrainFooterMinimalDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <TerrainFooter
        brand="northwind"
        letters="01"
        columns={[]}
        legal="© 2026 Northwind Labs"
        legalLinks={[
          { label: "Status", href: "#status" },
          { label: "Security", href: "#security" },
        ]}
        accent="var(--foreground)"
        speed={2}
        terrainClassName="h-40 @2xl:h-40"
      />
    </div>
  );
}

const demos: DemoMap = {
  "terrain-footer": TerrainFooterDemo,
  "terrain-footer-letters": TerrainFooterLettersDemo,
  "terrain-footer-minimal": TerrainFooterMinimalDemo,
};

export default demos;
