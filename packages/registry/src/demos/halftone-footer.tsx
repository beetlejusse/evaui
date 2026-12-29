"use client";

import { HalftoneFooter } from "@/components/ui/halftone-footer";

import type { DemoMap } from "./types";

const legalLinks = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
];

function HalftoneFooterDemo() {
  return (
    <HalftoneFooter
      tagline="Everything we make, copied into your app and yours to change."
      legalLinks={legalLinks}
      wordmarkClassName="font-display"
    />
  );
}

function HalftoneFooterCoarseDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <HalftoneFooter
        brand="The Daily Proof"
        wordmark="PROOF"
        accent="oklch(0.7 0.19 45)"
        dot={11}
        speed={0.6}
        tagline="A morning paper for people who ship."
        columns={[
          {
            title: "Sections",
            links: [
              { label: "Front page", href: "#front" },
              { label: "Engineering", href: "#engineering" },
              { label: "Design", href: "#design" },
            ],
          },
          {
            title: "Paper",
            links: [
              { label: "Subscribe", href: "#subscribe" },
              { label: "Archive", href: "#archive" },
              { label: "Masthead", href: "#masthead" },
            ],
          },
        ]}
        legal="© 2026 The Daily Proof"
      />
    </div>
  );
}

function HalftoneFooterMinimalDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <HalftoneFooter
        brand="studio north"
        wordmark="north"
        columns={[]}
        legal="© 2026 Studio North. Made in Tromsø."
        legalLinks={[{ label: "hello@studionorth.no", href: "mailto:hello@studionorth.no" }]}
        accent="var(--foreground)"
        dot={5}
        wordmarkClassName="font-medium"
      />
    </div>
  );
}

const demos: DemoMap = {
  "halftone-footer": HalftoneFooterDemo,
  "halftone-footer-coarse": HalftoneFooterCoarseDemo,
  "halftone-footer-minimal": HalftoneFooterMinimalDemo,
};

export default demos;
