import { HUGEICONS_DEPS, type RegistryEntry, templateItem } from "./define";

type TemplateItem = Parameters<typeof templateItem>[0];

const template = (category: string, item: TemplateItem): RegistryEntry => ({
  kind: "template",
  category,
  isNew: true,
  item: templateItem(item),
});

/** Whole pages, in the order the gallery shows them. */
export const templateEntries: RegistryEntry[] = [
  template("marketing", {
    name: "saas-landing",
    title: "SaaS landing page",
    description:
      "A complete product page in eleven sections, from a hero that shows the product to a footer with your name across it. Each section is its own block, so you can reorder, drop, or reuse them.",
    route: "landing",
    parts: ["landing-header"],
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/app-logo",
      "@evaui/button",
      "@evaui/cta-panel",
      "@evaui/faq-split",
      "@evaui/features-bento",
      "@evaui/footer-columns",
      "@evaui/hero-product",
      "@evaui/integrations-beams",
      "@evaui/logo-cloud",
      "@evaui/pricing-tiers",
      "@evaui/sheet",
      "@evaui/stats-band",
      "@evaui/testimonials-wall",
    ],
  }),
  template("product", {
    name: "dashboard",
    title: "Dashboard",
    description:
      "The overview of a small shop: four figures that roll when the period changes, sales against the period before, best sellers, a filterable order table, and stock that needs attention.",
    route: "dashboard",
    parts: ["dashboard-shell", "overview", "orders-table", "data"],
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/app-logo",
      "@evaui/animated-number",
      "@evaui/area-chart",
      "@evaui/avatar",
      "@evaui/badge",
      "@evaui/button",
      "@evaui/input",
      "@evaui/progress",
      "@evaui/segmented-control",
      "@evaui/sheet",
      "@evaui/sparkline",
      "@evaui/table",
      "@evaui/utils",
    ],
  }),
  template("product", {
    name: "ai-chat",
    title: "AI chat",
    description:
      "A complete chat: saved conversations, streaming answers with their reasoning and tool calls, suggestions to start from, and a composer that can stop the model. It answers from a script until you connect your own.",
    route: "chat",
    parts: ["chat-app", "chat-sidebar", "assistant-turn", "use-assistant"],
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/app-logo",
      "@evaui/avatar",
      "@evaui/button",
      "@evaui/chat-container",
      "@evaui/chat-message",
      "@evaui/copy-button",
      "@evaui/prompt-input",
      "@evaui/prompt-suggestions",
      "@evaui/reasoning",
      "@evaui/sheet",
      "@evaui/text-reveal",
      "@evaui/toggle",
      "@evaui/tool-call",
      "@evaui/utils",
    ],
  }),
  template("personal", {
    name: "portfolio",
    title: "Portfolio",
    description:
      "One page for an independent designer or developer: a statement, an index of work whose covers fill the frame from below, a short history, and an address set large.",
    route: "portfolio",
    parts: ["work-index", "covers", "local-time"],
    registryDependencies: [
      "@evaui/copy-button",
      "@evaui/reveal",
      "@evaui/text-reveal",
      "@evaui/utils",
    ],
  }),
  template("launch", {
    name: "waitlist",
    title: "Waitlist",
    description:
      "A single screen for something that is not out yet: one sentence, one field, a countdown to the minute, and a planet ringed with letters in orbit. When someone joins, theirs flies up to the others.",
    route: "waitlist",
    parts: ["waitlist-screen", "orbit", "planet", "countdown"],
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/animated-number",
      "@evaui/button",
      "@evaui/input",
      "@evaui/motion-toggle",
      "@evaui/shader-canvas",
      "@evaui/spinner",
      "@evaui/starfield",
      "@evaui/text-reveal",
      "@evaui/utils",
    ],
  }),
  template("content", {
    name: "changelog",
    title: "Changelog",
    description:
      "Release notes people can read: a version and date that stay beside each entry, drawn figures, grouped changes, and a control that narrows the page to what is new, improved, or fixed.",
    route: "changelog",
    parts: ["changelog-feed", "releases", "release-visuals"],
    dependencies: [...HUGEICONS_DEPS],
    registryDependencies: [
      "@evaui/app-logo",
      "@evaui/button",
      "@evaui/segmented-control",
      "@evaui/utils",
    ],
  }),
];
