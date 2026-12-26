"use client";

import { DiscordIcon, GithubIcon, InstagramIcon, NewTwitterIcon } from "@hugeicons/core-free-icons";

import { BrutalistFooter, type BrutalistFooterSocial } from "@/components/ui/brutalist-footer";

import type { DemoMap } from "./types";

const socials: BrutalistFooterSocial[] = [
  { label: "GitHub", href: "https://github.com", icon: GithubIcon },
  { label: "X", href: "https://x.com", icon: NewTwitterIcon },
  { label: "Discord", href: "https://discord.com", icon: DiscordIcon },
  { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon },
];

/** Stands in for a request to your mailing list. */
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 900));

function BrutalistFooterDemo() {
  return (
    <BrutalistFooter
      tagline="For people who think the internet got too quiet."
      ticker={[
        "Design louder",
        "Ship the weird one",
        "No gradients were harmed",
        "Corners stay sharp",
      ]}
      newsletter={{ title: "One loud email a month", button: "Join", onSubmit: wait }}
      socials={socials}
    />
  );
}

function BrutalistFooterColorsDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <BrutalistFooter
        brand="Tofu"
        accent="oklch(0.8 0.17 45)"
        tagline="Plant-based lunch, delivered before noon."
        columns={[
          {
            title: "Menu",
            color: "oklch(0.9 0.12 125)",
            links: [
              { label: "This week", href: "#week" },
              { label: "Bowls", href: "#bowls" },
              { label: "Sides", href: "#sides" },
            ],
          },
          {
            title: "Help",
            color: "oklch(0.85 0.09 200)",
            links: [
              { label: "Delivery areas", href: "#areas" },
              { label: "Allergens", href: "#allergens" },
              { label: "Contact", href: "#contact" },
            ],
          },
        ]}
        socials={socials.slice(2)}
        backToTop="Up"
      />
    </div>
  );
}

function BrutalistFooterPlainDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <BrutalistFooter
        brand="Index"
        accent="oklch(0.7 0 0)"
        ticker={["Issue 14 out now", "Essays on tools", "Printed in two colors"]}
        columns={[
          {
            title: "Read",
            links: [
              { label: "Latest issue", href: "#latest" },
              { label: "Archive", href: "#archive" },
            ],
          },
          {
            title: "Write",
            links: [
              { label: "Pitch us", href: "#pitch" },
              { label: "Style guide", href: "#style" },
            ],
          },
          {
            title: "Follow",
            links: [
              { label: "RSS", href: "#rss" },
              { label: "Mastodon", href: "https://mastodon.social", external: true },
            ],
          },
        ]}
      />
    </div>
  );
}

const demos: DemoMap = {
  "brutalist-footer": BrutalistFooterDemo,
  "brutalist-footer-colors": BrutalistFooterColorsDemo,
  "brutalist-footer-plain": BrutalistFooterPlainDemo,
};

export default demos;
