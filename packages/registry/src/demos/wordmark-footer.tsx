"use client";

import {
  DiscordIcon,
  GithubIcon,
  Linkedin01Icon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import { WordmarkFooter, type WordmarkFooterSocial } from "@/components/ui/wordmark-footer";

import type { DemoMap } from "./types";

const socials: WordmarkFooterSocial[] = [
  { label: "GitHub", href: "https://github.com", icon: GithubIcon },
  { label: "X", href: "https://x.com", icon: NewTwitterIcon },
  { label: "Discord", href: "https://discord.com", icon: DiscordIcon },
  { label: "LinkedIn", href: "https://linkedin.com", icon: Linkedin01Icon },
];

const legalLinks = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
];

function WordmarkFooterDemo() {
  return (
    <WordmarkFooter
      tagline="Everything we make, copied into your app and yours to change."
      socials={socials}
      legalLinks={legalLinks}
      status={{ label: "All systems operational", href: "#status" }}
      wordmarkClassName="font-display"
    />
  );
}

function WordmarkFooterGlassDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <WordmarkFooter
        variant="glass"
        color="oklch(0.72 0.19 300)"
        tagline="Be the first to try what comes next."
        action={<Button size="sm">Get early access</Button>}
        socials={socials.slice(0, 3)}
        legalLinks={legalLinks}
        status={{ label: "Degraded performance", tone: "degraded" }}
        wordmarkClassName="font-display"
      />
    </div>
  );
}

function WordmarkFooterMinimalDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <WordmarkFooter
        wordmark="studio north"
        columns={[]}
        legal="© 2026 Studio North. Made in Tromsø."
        legalLinks={[
          { label: "Instagram", href: "https://instagram.com", external: true },
          { label: "hello@studionorth.no", href: "mailto:hello@studionorth.no" },
        ]}
        color="var(--foreground)"
        wordmarkClassName="font-medium tracking-[-0.06em]"
      />
    </div>
  );
}

const demos: DemoMap = {
  "wordmark-footer": WordmarkFooterDemo,
  "wordmark-footer-glass": WordmarkFooterGlassDemo,
  "wordmark-footer-minimal": WordmarkFooterMinimalDemo,
};

export default demos;
