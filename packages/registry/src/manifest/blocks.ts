import { HUGEICONS_DEPS, type RegistryEntry, blockItem } from "./define";

type BlockItem = Parameters<typeof blockItem>[0];

const block = (category: string, item: BlockItem): RegistryEntry => ({
  kind: "block",
  category,
  isNew: true,
  item: blockItem(item),
});

/** Page sections, in the order a landing page would use them. */
export const blockEntries: RegistryEntry[] = [
  block("hero", {
    name: "hero-aurora",
    title: "Aurora hero",
    description:
      "A centered opening section: an announcement, a headline that comes into focus word by word, two actions, and slow northern light behind them in your primary color.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/app-logo",
      "@evaui/aurora-background",
      "@evaui/avatar",
      "@evaui/button",
      "@evaui/motion-toggle",
      "@evaui/text-reveal",
    ],
  }),
  block("hero", {
    name: "hero-product",
    title: "Product hero",
    description:
      "A left-aligned opening with the product itself below it: a small working interface in a browser frame, built from components instead of a screenshot, so it follows your theme.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/app-logo",
      "@evaui/button",
      "@evaui/device-frame",
      "@evaui/grid-beams",
      "@evaui/motion-toggle",
      "@evaui/sparkline",
      "@evaui/text-highlight",
      "@evaui/text-reveal",
      "@evaui/utils",
    ],
  }),
  block("hero", {
    name: "hero-terminal",
    title: "Terminal hero",
    description:
      "An opening for tools that live in a shell: the claim, an install command that copies, and a session that types itself on a field of dots.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/button",
      "@evaui/copy-button",
      "@evaui/dot-grid",
      "@evaui/terminal",
      "@evaui/text-reveal",
    ],
  }),
  block("social proof", {
    name: "logo-cloud",
    title: "Logo line",
    description:
      "Customer logos moving through a single ruled line, with the claim they support set beside them and a button to stop the motion.",
    registryDependencies: ["@evaui/marquee", "@evaui/motion-toggle"],
  }),
  block("social proof", {
    name: "testimonials-wall",
    title: "Testimonial wall",
    description:
      "Nine quotes in three columns that drift past each other. The columns stop for the pointer, for keyboard focus, and from one pause button.",
    registryDependencies: ["@evaui/marquee", "@evaui/motion-toggle", "@evaui/utils"],
  }),
  block("features", {
    name: "features-bento",
    title: "Feature mosaic",
    description:
      "Five features on one grid, each with a small drawing of the thing itself: weighed causes, a noisy line, a reply, a page, and a list of permissions. All of it is markup you can edit.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: ["@evaui/bento-grid", "@evaui/reveal", "@evaui/utils"],
  }),
  block("features", {
    name: "integrations-beams",
    title: "Integrations",
    description:
      "Sources on one side, destinations on the other, and light travelling along curved lines through your mark in the middle. The lines are measured, so they hold at any width.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: ["@evaui/app-logo", "@evaui/beam-connector", "@evaui/motion-toggle"],
  }),
  block("content", {
    name: "stats-band",
    title: "Numbers",
    description:
      "One percentage drawn as a hundred dots that fill in order, beside three figures that roll up to their value when they come into view.",
    registryDependencies: ["@evaui/app-logo", "@evaui/animated-number", "@evaui/utils"],
  }),
  block("pricing", {
    name: "pricing-tiers",
    title: "Plans",
    description:
      "Three plans in one ruled panel. A billing switch rolls the prices digit by digit and keeps every column the same height.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/animated-number",
      "@evaui/badge",
      "@evaui/button",
      "@evaui/segmented-control",
      "@evaui/utils",
    ],
  }),
  block("content", {
    name: "faq-split",
    title: "Split FAQ",
    description:
      "Questions in an accordion on one side; the heading and a way to ask a person stay in view on the other.",
    registryDependencies: ["@evaui/accordion", "@evaui/button"],
  }),
  block("content", {
    name: "team-grid",
    title: "Team grid",
    description:
      "People on one ruled grid with portraits tinted from your chart colors, and the last cell left open for a role.",
  }),
  block("content", {
    name: "blog-list",
    title: "Journal",
    description:
      "A featured article with drawn cover art beside a ruled list of recent posts. Whole rows are clickable while screen readers hear only the title.",
    dependencies: [...HUGEICONS_DEPS],
  }),
  block("call to action", {
    name: "cta-panel",
    title: "Dithered call to action",
    description:
      "A closing panel with a large line of text, an email field that confirms in place, and a dithered waterline in your primary color.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/button",
      "@evaui/dither-background",
      "@evaui/input",
      "@evaui/motion-toggle",
    ],
  }),
  block("forms", {
    name: "login-form",
    title: "Sign in",
    description:
      "A sign-in card with two providers, a password that can be shown, a pending state, and an error tied to the field it belongs to.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/app-logo",
      "@evaui/button",
      "@evaui/checkbox",
      "@evaui/dot-grid",
      "@evaui/field",
      "@evaui/input",
      "@evaui/spinner",
    ],
  }),
  block("forms", {
    name: "signup-split",
    title: "Sign up, split",
    description:
      "Account creation with password rules that check themselves off as you type, beside a moving gradient and a customer quote.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/app-logo",
      "@evaui/button",
      "@evaui/field",
      "@evaui/input",
      "@evaui/mesh-gradient",
      "@evaui/motion-toggle",
      "@evaui/utils",
    ],
  }),
  block("forms", {
    name: "contact-form",
    title: "Contact",
    description:
      "Contact details beside a short form with a topic, a counted message, and a confirmation that takes the place of the form and the focus with it.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/button",
      "@evaui/field",
      "@evaui/input",
      "@evaui/select",
      "@evaui/textarea",
    ],
  }),
  block("footer", {
    name: "footer-columns",
    title: "Footer with wordmark",
    description:
      "Link columns and a newsletter field above your name set as wide as the page and fading into it.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: ["@evaui/app-logo", "@evaui/button", "@evaui/input"],
  }),
  block("utility", {
    name: "not-found",
    title: "404, off the map",
    description:
      "A full-page 404 over a landscape of contour lines that keeps redrawing itself, with a scale bar and two ways back.",
    registryDependencies: ["@evaui/button", "@evaui/motion-toggle", "@evaui/topography-background"],
  }),
  block("hero", {
    name: "hero-pixel",
    title: "Pixel hero",
    description:
      "A pixel fire, a headline to match, one command to copy, and four figures below. A single button stops everything that moves.",
    registryDependencies: [
      "@evaui/command-snippet",
      "@evaui/halo-button",
      "@evaui/live-indicator",
      "@evaui/motion-toggle",
      "@evaui/pixel-flame",
      "@evaui/pixel-text",
      "@evaui/stat-tile",
    ],
  }),
  block("data", {
    name: "leaderboard-live",
    title: "Live leaderboard",
    description:
      "The top three on a podium, the full ranking and the latest events. Changing the time range moves every row to its new place.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/activity-feed",
      "@evaui/leaderboard",
      "@evaui/live-indicator",
      "@evaui/pixel-avatar",
      "@evaui/podium",
      "@evaui/segmented-control",
    ],
  }),
  block("data", {
    name: "usage-overview",
    title: "Usage overview",
    description:
      "Headline figures, a dithered month, a year of days, shares by model, and a workload gauge.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/activity-calendar",
      "@evaui/bar-list",
      "@evaui/dither-chart",
      "@evaui/heat-meter",
      "@evaui/segmented-control",
      "@evaui/stat-tile",
    ],
  }),
  block("data", {
    name: "profile-showcase",
    title: "Profile",
    description:
      "A public profile with a few facts, the tools someone uses, and a wall of pixel badges with progress toward the locked ones.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/achievement-badge",
      "@evaui/copy-button",
      "@evaui/live-indicator",
      "@evaui/pixel-avatar",
      "@evaui/stat-tile",
      "@evaui/tile-pack",
    ],
  }),
  block("data", {
    name: "compare-duel",
    title: "Head to head",
    description: "Two names go in, a side-by-side comparison comes out. The sides can be swapped.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/button",
      "@evaui/input",
      "@evaui/pixel-avatar",
      "@evaui/pixel-flame",
      "@evaui/versus",
    ],
  }),
  block("utility", {
    name: "share-studio",
    title: "Share card studio",
    description:
      "Pick a size, a scene and a color for a card with someone's numbers, and download it as a PNG.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/button",
      "@evaui/segmented-control",
      "@evaui/share-card",
      "@evaui/swatch-picker",
    ],
  }),
  block("footer", {
    name: "footer-ascii",
    title: "ASCII footer",
    description: "A short footer over a slow light made of characters.",
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: ["@evaui/app-logo", "@evaui/ascii-aurora", "@evaui/motion-toggle"],
  }),
];
