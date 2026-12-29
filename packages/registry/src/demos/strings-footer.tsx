"use client";

import { GithubIcon, NewTwitterIcon, YoutubeIcon } from "@hugeicons/core-free-icons";

import { StringsFooter, type StringsFooterSocial } from "@/components/ui/strings-footer";

import type { DemoMap } from "./types";

const socials: StringsFooterSocial[] = [
  { label: "GitHub", href: "https://github.com", icon: GithubIcon },
  { label: "X", href: "https://x.com", icon: NewTwitterIcon },
  { label: "YouTube", href: "https://youtube.com", icon: YoutubeIcon },
];

function StringsFooterDemo() {
  return <StringsFooter tagline="Run the pointer across the strings." socials={socials} />;
}

function StringsFooterHarpDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <StringsFooter
        brand="Overtone"
        strings={12}
        accent="oklch(0.74 0.15 190)"
        tagline="Lessons for harp, cello and double bass."
        columns={[
          {
            title: "Learn",
            links: [
              { label: "Courses", href: "#courses" },
              { label: "Teachers", href: "#teachers" },
            ],
          },
          {
            title: "School",
            links: [
              { label: "Term dates", href: "#dates" },
              { label: "Visit us", href: "#visit" },
            ],
          },
        ]}
        legal="© 2026 Overtone School of Music"
        stringsClassName="h-64 @2xl:h-72"
      />
    </div>
  );
}

function StringsFooterQuietDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <StringsFooter
        brand="Monochord"
        strings={3}
        accent="var(--foreground)"
        ambient={false}
        columns={[]}
        legal="© 2026 Monochord. Three strings, no more."
        stringsClassName="h-28 @2xl:h-28"
      />
    </div>
  );
}

const demos: DemoMap = {
  "strings-footer": StringsFooterDemo,
  "strings-footer-harp": StringsFooterHarpDemo,
  "strings-footer-quiet": StringsFooterQuietDemo,
};

export default demos;
