import { getTemplateEntries } from "@evaui/registry/registry";

/** A main page's cover: two headline lines, a sentence, and one thing to copy. */
export interface PageCover {
  /** First line in the text color, second in the accent. */
  headline: [string, string];
  lead: string;
  /** A command to run or an address to visit. */
  chip: string;
}

/**
 * The words on each cover. The pictures are taken from `/view/cover/<name>`
 * by `bun run covers`, so run it again after changing anything here.
 */
export const pageCovers = {
  components: {
    headline: ["Browse 100+", "components."],
    lead: "Accessible and animated. One command copies the source into your repo.",
    chip: "bunx shadcn@latest add @evaui/calendar",
  },
  blocks: {
    headline: ["Build with", "blocks."],
    lead: "Heroes, pricing, sign-in and more. Finished page sections you can edit.",
    chip: "bunx shadcn@latest add @evaui/pricing-tiers",
  },
  templates: {
    headline: ["Start from", "a template."],
    lead: "Whole pages for React. One command adds every file they need.",
    chip: "bunx shadcn@latest add @evaui/saas-landing",
  },
  themes: {
    headline: ["Pick your", "theme."],
    lead: "Choose an accent and a radius, see it on real components, copy the CSS.",
    chip: "evaui.tech/themes",
  },
  docs: {
    headline: ["Read", "the docs."],
    lead: "Set up the registry, add your first component and make it yours.",
    chip: "docs.evaui.tech",
  },
} satisfies Record<string, PageCover>;

export type PageCoverName = keyof typeof pageCovers;

const TEMPLATE_PREFIX = "template-";

/** The empty frame, which component covers are drawn on. */
export const FRAME = "frame";

/**
 * Every cover that is photographed: the empty frame, one per main page, then
 * one per template. Component covers are generated (app/covers/component).
 */
export const coverNames: string[] = [
  FRAME,
  ...Object.keys(pageCovers),
  ...getTemplateEntries().map((entry) => `${TEMPLATE_PREFIX}${entry.item.name}`),
];

export function isPageCover(name: string): name is PageCoverName {
  return Object.hasOwn(pageCovers, name);
}

/** The template a `template-<name>` cover is for. */
export function getCoverTemplate(name: string) {
  if (!name.startsWith(TEMPLATE_PREFIX)) return undefined;
  const slug = name.slice(TEMPLATE_PREFIX.length);
  return getTemplateEntries().find((entry) => entry.item.name === slug)?.item;
}
