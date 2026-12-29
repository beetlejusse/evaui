import { HUGEICONS_DEPS, type PropDef, type RegistryEntry, uiItem } from "./define";

const linkComponentProp: PropDef = {
  name: "linkComponent",
  type: "React.ElementType",
  default: '"a"',
  description: "Rendered in place of <a> for every link, such as the Link of your router.",
};

export const footerEntries: RegistryEntry[] = [
  {
    category: "footers",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "wordmark-footer",
      title: "Wordmark Footer",
      description:
        "A page footer that signs off with your app's name set across its full width. A soft light in your primary color rests under the letters and follows the pointer. Comes with link columns, social links, a status pill, and a frosted glass variant.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/app-logo", "@evaui/utils"],
    }),
    props: [
      {
        name: "wordmark",
        type: "string",
        default: "your app's name",
        description:
          "The brand name at the bottom, read from your pages unless you pass one. It is measured to span the footer, so short names stand taller than long ones. Pass an empty string to leave it out.",
      },
      {
        name: "logo / tagline / action",
        type: "ReactNode",
        description:
          "The first column: a brand mark (your app's icon and name by default, or the wordmark if you pass one), a sentence under it, and a slot for a button or a field.",
      },
      {
        name: "columns",
        type: "WordmarkFooterColumn[]",
        default: "defaultWordmarkFooterColumns",
        description:
          "Link columns. A link takes a label, an href, an optional badge, and external to open in a new tab. Pass an empty array for a footer with only the legal bar.",
      },
      {
        name: "socials",
        type: "WordmarkFooterSocial[]",
        description: "Icon links under the brand. The label is read by screen readers.",
      },
      {
        name: "status",
        type: '{ label: string; href?: string; tone?: "operational" | "degraded" | "down" }',
        description:
          "A live status pill in the bottom bar. With an href it links to your status page.",
      },
      {
        name: "legal / legalLinks",
        type: "ReactNode / WordmarkFooterLink[]",
        description:
          "The copyright line, which defaults to the year and your app's name, and the small links beside it.",
      },
      {
        name: "variant",
        type: '"plain" | "glass"',
        default: '"plain"',
        description:
          "glass lifts the content onto a frosted panel that overlaps the wordmark and strengthens the light behind it.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "CSS color of the light on the wordmark.",
      },
      {
        name: "interactive",
        type: "boolean",
        default: "true",
        description:
          "Let the light follow the pointer. When off, and on touch screens, it rests at the bottom center.",
      },
      {
        name: "wordmarkClassName",
        type: "string",
        description:
          "Classes for the wordmark, such as a display font, a weight, or letter spacing.",
      },
      linkComponentProp,
    ],
    examples: [
      {
        name: "wordmark-footer-glass",
        title: "Frosted glass",
        description:
          "The panel floats over the wordmark and the light, so both show through it. The status pill takes a tone.",
        code: `<WordmarkFooter
  variant="glass"
  color="oklch(0.72 0.19 300)"
  tagline="Be the first to try what comes next."
  action={<Button size="sm">Get early access</Button>}
  socials={socials}
  legalLinks={[
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ]}
  status={{ label: "Degraded performance", tone: "degraded" }}
/>`,
      },
      {
        name: "wordmark-footer-minimal",
        title: "Monochrome, no columns",
        description:
          "An empty columns array leaves the legal bar and the wordmark. Set the light to the foreground color for a footer with no accent at all.",
        code: `<WordmarkFooter
  wordmark="studio north"
  columns={[]}
  legal="© 2026 Studio North. Made in Tromsø."
  legalLinks={[
    { label: "Instagram", href: "https://instagram.com", external: true },
    { label: "hello@studionorth.no", href: "mailto:hello@studionorth.no" },
  ]}
  color="var(--foreground)"
  wordmarkClassName="font-medium tracking-[-0.06em]"
/>`,
      },
    ],
  },
  {
    category: "footers",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "brutalist-footer",
      title: "Brutalist Footer",
      description:
        "A neo-brutalist page footer: thick rules, flat blocks of color, and hard shadows that buttons sink into when pressed. Comes with a ticker, a newsletter field, social links, and a back-to-top button.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/app-logo", "@evaui/marquee", "@evaui/utils"],
    }),
    props: [
      {
        name: "brand / tagline",
        type: "ReactNode",
        default: "your app's icon and name / undefined",
        description:
          "The brand, set large over a hard shadow, and a sentence under it. Pass your own to replace the icon and the name.",
      },
      {
        name: "columns",
        type: "BrutalistFooterColumn[]",
        default: "defaultBrutalistFooterColumns",
        description:
          "Link columns, each in its own cell. Give a column a color for a flat fill; its text stays dark in both themes.",
      },
      {
        name: "ticker / tickerPaused",
        type: "ReactNode[] / boolean",
        default: "undefined / false",
        description:
          "Phrases that scroll across the top, and a freeze for them. The ticker also pauses on hover and while focus is inside it.",
      },
      {
        name: "newsletter",
        type: "BrutalistFooterNewsletter",
        description:
          "An email field in the brand cell: title, placeholder, button, success, and onSubmit. Return a promise from onSubmit to hold the button while it settles; reject it to show an error.",
      },
      {
        name: "socials",
        type: "BrutalistFooterSocial[]",
        description: "Square icon links under the brand. The label is read by screen readers.",
      },
      {
        name: "accent",
        type: "string",
        default: '"oklch(0.9 0.17 98)"',
        description: "CSS color of the ticker, the buttons, and the shadow under the brand name.",
      },
      {
        name: "legal",
        type: "ReactNode",
        description: "The copyright line in the bottom bar.",
      },
      {
        name: "backToTop",
        type: "boolean | string",
        default: "true",
        description: "The back-to-top button. Pass false to hide it, or a string for its label.",
      },
      linkComponentProp,
    ],
    examples: [
      {
        name: "brutalist-footer-colors",
        title: "Your own colors",
        description: "One accent for the buttons and a fill for each column. No ticker.",
        code: `<BrutalistFooter
  brand="Tofu"
  accent="oklch(0.8 0.17 45)"
  tagline="Plant-based lunch, delivered before noon."
  columns={[
    {
      title: "Menu",
      color: "oklch(0.9 0.12 125)",
      links: [
        { label: "This week", href: "/week" },
        { label: "Bowls", href: "/bowls" },
        { label: "Sides", href: "/sides" },
      ],
    },
    {
      title: "Help",
      color: "oklch(0.85 0.09 200)",
      links: [
        { label: "Delivery areas", href: "/areas" },
        { label: "Allergens", href: "/allergens" },
        { label: "Contact", href: "/contact" },
      ],
    },
  ]}
  socials={socials}
  backToTop="Up"
/>`,
      },
      {
        name: "brutalist-footer-plain",
        title: "Monochrome",
        description:
          "Leave the column colors out and pick a grey accent. The rules and shadows already follow the foreground color.",
        code: `<BrutalistFooter
  brand="Index"
  accent="oklch(0.7 0 0)"
  ticker={["Issue 14 out now", "Essays on tools", "Printed in two colors"]}
  columns={[
    { title: "Read", links: [{ label: "Latest issue", href: "/latest" }] },
    { title: "Write", links: [{ label: "Pitch us", href: "/pitch" }] },
    { title: "Follow", links: [{ label: "RSS", href: "/rss" }] },
  ]}
/>`,
      },
    ],
  },
  {
    category: "footers",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "terrain-footer",
      title: "Terrain Footer",
      description:
        "A page footer that ends in a mountain range drawn with the letters of your app's name. Three ranges drift past each other, rise into place when the footer is first seen, and swell and light up under the pointer. Comes with numbered link columns.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/app-logo", "@evaui/utils"],
    }),
    props: [
      {
        name: "letters",
        type: "string",
        default: "your app's name",
        description:
          "The characters the hills are drawn with, read from your pages unless you pass some. Symbols work as well as letters.",
      },
      {
        name: "brand / tagline",
        type: "ReactNode",
        default: "your app's icon and name / undefined",
        description: "The first column: the brand and a sentence under it.",
      },
      {
        name: "columns",
        type: "TerrainFooterColumn[]",
        default: "defaultTerrainFooterColumns",
        description:
          "Link columns, numbered in the order given. A link takes a label, an href, and external to open in a new tab. Pass an empty array for a footer with only the legal bar.",
      },
      {
        name: "legal / legalLinks",
        type: "ReactNode / TerrainFooterLink[]",
        description:
          "The copyright line, which defaults to the year and your app's name, and the small links beside it.",
      },
      {
        name: "accent",
        type: "string",
        default: '"var(--primary)"',
        description: "CSS color of the characters the pointer lights up.",
      },
      {
        name: "size",
        type: "number",
        default: "11",
        description: "Size of the characters in pixels.",
      },
      {
        name: "speed",
        type: "number",
        default: "1",
        description: "How fast the hills drift.",
      },
      {
        name: "interactive",
        type: "boolean",
        default: "true",
        description: "Let the hills rise and light up under the pointer. Touch screens skip it.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the hills still.",
      },
      {
        name: "terrainClassName",
        type: "string",
        description: "Classes for the band the hills are drawn in, such as a height.",
      },
      linkComponentProp,
    ],
    examples: [
      {
        name: "terrain-footer-letters",
        title: "Your own characters",
        description:
          "Slashes and carets in place of the name, drawn larger, with an amber light under the pointer.",
        code: `<TerrainFooter
  brand="Basecamp 9"
  letters="/\\^"
  accent="oklch(0.75 0.16 60)"
  size={13}
  tagline="Guided climbs above four thousand meters."
  columns={columns}
  legal="© 2026 Basecamp 9"
/>`,
      },
      {
        name: "terrain-footer-minimal",
        title: "Legal bar only",
        description:
          "An empty columns array leaves the brand and the legal bar over a lower, faster range of ones and zeros.",
        code: `<TerrainFooter
  brand="northwind"
  letters="01"
  columns={[]}
  legal="© 2026 Northwind Labs"
  legalLinks={[
    { label: "Status", href: "/status" },
    { label: "Security", href: "/security" },
  ]}
  accent="var(--foreground)"
  speed={2}
  terrainClassName="h-40 @2xl:h-40"
/>`,
      },
    ],
  },
  {
    category: "footers",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "dither-footer",
      title: "Dither Footer",
      description:
        "A page footer that ends in water drawn with ordered dithering, where every pixel is either your primary color or nothing. Two swells roll past each other and the pointer sends rings across them. Comes with a closing headline, link columns, and social links.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/app-logo", "@evaui/utils"],
    }),
    props: [
      {
        name: "headline / action",
        type: "ReactNode",
        description:
          "A closing line set large at the top, and a slot beside it for a button. Leave both out for a footer without that row.",
      },
      {
        name: "brand / tagline",
        type: "ReactNode",
        default: "your app's icon and name / undefined",
        description: "The first column: the brand and a sentence under it.",
      },
      {
        name: "columns",
        type: "DitherFooterColumn[]",
        default: "defaultDitherFooterColumns",
        description:
          "Link columns. A link takes a label, an href, and external to open in a new tab. Pass an empty array for a footer with only the brand and the legal bar.",
      },
      {
        name: "socials",
        type: "DitherFooterSocial[]",
        description: "Icon links under the brand. The label is read by screen readers.",
      },
      {
        name: "legal",
        type: "ReactNode",
        description: "The copyright line, which defaults to the year and your app's name.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "CSS color of the water and of the square beside each column title.",
      },
      {
        name: "pixel",
        type: "number",
        default: "4",
        description: "Size of one pixel of the water, in CSS pixels. Larger reads as coarser.",
      },
      {
        name: "speed",
        type: "number",
        default: "1",
        description: "How fast the water moves.",
      },
      {
        name: "interactive",
        type: "boolean",
        default: "true",
        description:
          "Let the pointer send ripples across the water. A press or a tap sends a stronger one.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the water still.",
      },
      {
        name: "tideClassName",
        type: "string",
        description: "Classes for the band the water is drawn in, such as a height.",
      },
      linkComponentProp,
    ],
    examples: [
      {
        name: "dither-footer-coarse",
        title: "Coarse pixels, your own color",
        description: "Six-pixel squares in blue, moving a little slower. No headline.",
        code: `<DitherFooter
  brand="Harbor"
  color="oklch(0.62 0.19 255)"
  pixel={6}
  speed={0.7}
  tagline="Tide tables and moorings for small boats."
  columns={columns}
  legal="© 2026 Harbor Sailing Club"
/>`,
      },
      {
        name: "dither-footer-mono",
        title: "Monochrome",
        description:
          "Set the water to the foreground color and make the pixels finer for a footer with no accent at all.",
        code: `<DitherFooter
  brand="Plain Text Press"
  color="var(--foreground)"
  pixel={3}
  columns={[]}
  legal="© 2026 Plain Text Press. Printed in one color."
  tideClassName="h-32 @2xl:h-32"
/>`,
      },
    ],
  },
  {
    category: "footers",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "meadow-footer",
      title: "Meadow Footer",
      description:
        "A short, centered page footer that ends in a meadow of pixels. Grass grows in when the footer is first seen and sways as gusts cross it, and flowers in your primary color open on the tallest stalks. The pointer parts the grass and a click plants one more flower.",
      dependencies: ["@hugeicons/react"],
      registryDependencies: ["@evaui/app-logo", "@evaui/utils"],
    }),
    props: [
      {
        name: "brand / tagline",
        type: "ReactNode",
        default: "your app's icon and name / undefined",
        description: "The brand at the top and a sentence under it.",
      },
      {
        name: "links",
        type: "MeadowFooterLink[]",
        default: "defaultMeadowFooterLinks",
        description:
          "One row of links that wraps on narrow screens. A link takes a label, an href, and external to open in a new tab.",
      },
      {
        name: "socials",
        type: "MeadowFooterSocial[]",
        description: "Icon links under the row. The label is read by screen readers.",
      },
      {
        name: "legal",
        type: "ReactNode",
        description: "The copyright line, which defaults to the year and your app's name.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "CSS color of the flowers. The grass follows the text color.",
      },
      {
        name: "flowers",
        type: "number",
        default: "0.5",
        description: "How many flowers grow, from 0 for none to 1 for the most.",
      },
      {
        name: "wind",
        type: "number",
        default: "1",
        description: "How strong the wind is. 0 leaves the grass still until the pointer moves it.",
      },
      {
        name: "pixel",
        type: "number",
        default: "3",
        description: "Size of one pixel of the meadow, in CSS pixels.",
      },
      {
        name: "interactive",
        type: "boolean",
        default: "true",
        description: "Let the pointer part the grass, and a click or a tap plant a flower.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the meadow still.",
      },
      {
        name: "meadowClassName",
        type: "string",
        description: "Classes for the band the meadow is drawn in, such as a height.",
      },
      linkComponentProp,
    ],
    examples: [
      {
        name: "meadow-footer-bloom",
        title: "In full bloom",
        description: "The most flowers, in marigold, under a stronger wind.",
        code: `<MeadowFooter
  brand="Marigold"
  color="oklch(0.78 0.17 75)"
  flowers={1}
  wind={1.6}
  tagline="Seeds and bulbs, posted every Friday."
  links={links}
  legal="© 2026 Marigold Seed Co."
/>`,
      },
      {
        name: "meadow-footer-grass",
        title: "Grass only",
        description: "No flowers, finer pixels and a light breeze, in a lower band.",
        code: `<MeadowFooter
  brand="Fieldnotes"
  flowers={0}
  pixel={2}
  wind={0.6}
  links={links}
  legal="© 2026 Fieldnotes"
  meadowClassName="h-28 @2xl:h-28"
/>`,
      },
    ],
  },
  {
    category: "footers",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "halftone-footer",
      title: "Halftone Footer",
      description:
        "A page footer that prints your app's name across its full width in halftone dots, the way a newspaper prints a photograph. The word prints from left to right when the footer is first seen, a shimmer keeps crossing it, and the pointer carries a lens that swells the dots and turns them your primary color.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/app-logo", "@evaui/utils"],
    }),
    props: [
      {
        name: "wordmark",
        type: "string",
        default: "your app's name",
        description:
          "The word printed in dots, read from your pages unless you pass one. It is measured to fill the band, so short words stand taller than long ones. Pass an empty string to leave it out.",
      },
      {
        name: "brand / tagline",
        type: "ReactNode",
        default: "your app's icon and name / undefined",
        description: "The first column: the brand and a sentence under it.",
      },
      {
        name: "columns",
        type: "HalftoneFooterColumn[]",
        default: "defaultHalftoneFooterColumns",
        description:
          "Link columns. A link takes a label, an href, and external to open in a new tab. Pass an empty array for a footer with only the legal bar.",
      },
      {
        name: "legal / legalLinks",
        type: "ReactNode / HalftoneFooterLink[]",
        description:
          "The copyright line, which defaults to the year and your app's name, and the small links beside it.",
      },
      {
        name: "accent",
        type: "string",
        default: '"var(--primary)"',
        description: "CSS color of the dots under the pointer.",
      },
      {
        name: "dot",
        type: "number",
        default: "7",
        description: "Distance between two dots, in pixels. Larger prints a coarser word.",
      },
      {
        name: "speed",
        type: "number",
        default: "1",
        description: "How fast the shimmer crosses the word.",
      },
      {
        name: "interactive",
        type: "boolean",
        default: "true",
        description: "Let the dots swell and take the accent color under the pointer.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the dots still.",
      },
      {
        name: "wordmarkClassName",
        type: "string",
        description:
          "Classes for the band the word is printed in: a height, a display font, a weight, or letter spacing.",
      },
      linkComponentProp,
    ],
    examples: [
      {
        name: "halftone-footer-coarse",
        title: "Coarse dots, your own word",
        description: "Eleven pixels between dots, a slower shimmer, and an orange lens.",
        code: `<HalftoneFooter
  brand="The Daily Proof"
  wordmark="PROOF"
  accent="oklch(0.7 0.19 45)"
  dot={11}
  speed={0.6}
  tagline="A morning paper for people who ship."
  columns={columns}
  legal="© 2026 The Daily Proof"
/>`,
      },
      {
        name: "halftone-footer-minimal",
        title: "Fine dots, no columns",
        description:
          "An empty columns array leaves the brand and the legal bar. Fine dots and a lighter weight read almost like solid type.",
        code: `<HalftoneFooter
  brand="studio north"
  wordmark="north"
  columns={[]}
  legal="© 2026 Studio North. Made in Tromsø."
  legalLinks={[{ label: "hello@studionorth.no", href: "mailto:hello@studionorth.no" }]}
  accent="var(--foreground)"
  dot={5}
  wordmarkClassName="font-medium"
/>`,
      },
    ],
  },
  {
    category: "footers",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "strings-footer",
      title: "Strings Footer",
      description:
        "A page footer strung like an instrument. The pointer plucks each string it crosses, and the wave runs to both ends, reflects and dies away while the string glows in your primary color. Low strings are thicker and slower, and now and then one rings by itself.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/app-logo", "@evaui/utils"],
    }),
    props: [
      {
        name: "strings",
        type: "number",
        default: "6",
        description: "How many strings are strung across the footer.",
      },
      {
        name: "brand / tagline",
        type: "ReactNode",
        default: "your app's icon and name / undefined",
        description: "The first column: the brand and a sentence under it.",
      },
      {
        name: "columns",
        type: "StringsFooterColumn[]",
        default: "defaultStringsFooterColumns",
        description:
          "Link columns. A link takes a label, an href, and external to open in a new tab. Pass an empty array for a footer with only the brand and the copyright line.",
      },
      {
        name: "socials",
        type: "StringsFooterSocial[]",
        description: "Icon links under the brand. The label is read by screen readers.",
      },
      {
        name: "legal",
        type: "ReactNode",
        description: "The copyright line, which defaults to the year and your app's name.",
      },
      {
        name: "accent",
        type: "string",
        default: '"var(--primary)"',
        description: "CSS color a string takes while it rings.",
      },
      {
        name: "ambient",
        type: "boolean",
        default: "true",
        description:
          "Let a string ring by itself every few seconds. Turn it off and the strings move only when someone plucks them.",
      },
      {
        name: "interactive",
        type: "boolean",
        default: "true",
        description:
          "Let the pointer pluck a string by crossing it, harder the faster it moves. A press or a tap plucks the nearest one.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the strings still.",
      },
      {
        name: "stringsClassName",
        type: "string",
        description: "Classes for the band the strings are strung in, such as a height.",
      },
      linkComponentProp,
    ],
    examples: [
      {
        name: "strings-footer-harp",
        title: "Twelve strings",
        description: "More strings in a taller band, ringing in teal.",
        code: `<StringsFooter
  brand="Overtone"
  strings={12}
  accent="oklch(0.74 0.15 190)"
  tagline="Lessons for harp, cello and double bass."
  columns={columns}
  legal="© 2026 Overtone School of Music"
  stringsClassName="h-64 @2xl:h-72"
/>`,
      },
      {
        name: "strings-footer-quiet",
        title: "Only when plucked",
        description:
          "Three strings that stay still until the pointer crosses them, with no accent color.",
        code: `<StringsFooter
  brand="Monochord"
  strings={3}
  accent="var(--foreground)"
  ambient={false}
  columns={[]}
  legal="© 2026 Monochord. Three strings, no more."
  stringsClassName="h-28 @2xl:h-28"
/>`,
      },
    ],
  },
  {
    category: "footers",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "eclipse-footer",
      title: "Eclipse Footer",
      description:
        "A page footer that ends at the edge of a planet with a light behind it. The light glows into a sky of stars and travels along the rim, toward the pointer or slowly from side to side. Comes with a bar of links, a closing headline, and social links that rest on the planet. Drawn with CSS alone.",
      dependencies: ["@hugeicons/react"],
      registryDependencies: ["@evaui/app-logo", "@evaui/utils"],
    }),
    props: [
      {
        name: "headline / action",
        type: "ReactNode",
        description:
          "A closing line set large above the horizon, and a slot under it for a button. Leave both out for a footer with only the bar and the planet.",
      },
      {
        name: "brand",
        type: "ReactNode",
        default: "your app's icon and name",
        description: "The brand at the start of the bar.",
      },
      {
        name: "links",
        type: "EclipseFooterLink[]",
        default: "defaultEclipseFooterLinks",
        description:
          "The links in the bar, which wrap on narrow screens. A link takes a label, an href, and external to open in a new tab.",
      },
      {
        name: "socials",
        type: "EclipseFooterSocial[]",
        description:
          "Icon links on the planet, above the copyright line. The label is read by screen readers.",
      },
      {
        name: "legal",
        type: "ReactNode",
        description: "The copyright line, which defaults to the year and your app's name.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "CSS color of the light behind the planet.",
      },
      {
        name: "stars",
        type: "number",
        default: "48",
        description: "How many stars are in the sky. Half of them twinkle.",
      },
      {
        name: "interactive",
        type: "boolean",
        default: "true",
        description: "Let the light follow the pointer along the rim. Touch screens skip it.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the light where it is and stop the stars twinkling.",
      },
      {
        name: "skyClassName",
        type: "string",
        description: "Classes for the band the planet rises in, such as a height.",
      },
      linkComponentProp,
    ],
    examples: [
      {
        name: "eclipse-footer-color",
        title: "Your own light",
        description: "A blue light, almost twice the stars, and a headline without a button.",
        code: `<EclipseFooter
  brand="Perigee"
  color="oklch(0.72 0.17 250)"
  stars={90}
  headline="Mail, once a day."
  links={links}
  legal="© 2026 Perigee Mail"
/>`,
      },
      {
        name: "eclipse-footer-bar",
        title: "Bar and planet only",
        description: "No headline: the bar of links sits straight above a lower sky.",
        code: `<EclipseFooter
  brand="Umbra"
  color="oklch(0.8 0.14 85)"
  stars={30}
  legal="© 2026 Umbra Observatory"
  skyClassName="h-48 @2xl:h-56"
/>`,
      },
    ],
  },
];
