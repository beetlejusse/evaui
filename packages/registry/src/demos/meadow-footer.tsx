"use client";

import { GithubIcon, InstagramIcon, NewTwitterIcon } from "@hugeicons/core-free-icons";

import { MeadowFooter, type MeadowFooterSocial } from "@/components/ui/meadow-footer";

import type { DemoMap } from "./types";

const socials: MeadowFooterSocial[] = [
  { label: "GitHub", href: "https://github.com", icon: GithubIcon },
  { label: "X", href: "https://x.com", icon: NewTwitterIcon },
  { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon },
];

function MeadowFooterDemo() {
  return <MeadowFooter tagline="Made slowly, and left outside to grow." socials={socials} />;
}

function MeadowFooterBloomDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <MeadowFooter
        brand="Marigold"
        color="oklch(0.78 0.17 75)"
        flowers={1}
        wind={1.6}
        tagline="Seeds and bulbs, posted every Friday."
        links={[
          { label: "Shop", href: "#shop" },
          { label: "Planting guide", href: "#guide" },
          { label: "Delivery", href: "#delivery" },
          { label: "Contact", href: "#contact" },
        ]}
        legal="© 2026 Marigold Seed Co."
      />
    </div>
  );
}

function MeadowFooterGrassDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <MeadowFooter
        brand="Fieldnotes"
        flowers={0}
        pixel={2}
        wind={0.6}
        links={[
          { label: "Archive", href: "#archive" },
          { label: "RSS", href: "#rss" },
          { label: "Colophon", href: "#colophon" },
        ]}
        legal="© 2026 Fieldnotes"
        meadowClassName="h-28 @2xl:h-28"
      />
    </div>
  );
}

const demos: DemoMap = {
  "meadow-footer": MeadowFooterDemo,
  "meadow-footer-bloom": MeadowFooterBloomDemo,
  "meadow-footer-grass": MeadowFooterGrassDemo,
};

export default demos;
