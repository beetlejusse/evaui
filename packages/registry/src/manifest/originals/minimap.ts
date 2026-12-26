import { type RegistryEntry, uiItem } from "../define";

export const minimapEntry: RegistryEntry = {
  category: "navigation",
  isNew: true,
  item: uiItem({
    name: "minimap",
    title: "Minimap",
    description:
      "A miniature of a scrolling region, like the minimap of a code editor. Headings, lines of text, images, and code are drawn at their true position and size, with a window you drag to scroll. Redraws when the content or the theme changes, and works as a scrollbar for keyboards and screen readers. No dependencies.",
    registryDependencies: ["@evaui/utils"],
  }),
  props: [
    {
      name: "target",
      type: "React.RefObject<HTMLElement | null> | HTMLElement | null",
      description:
        "The scrolling element to draw, or a ref to it. Defaults to the nearest scrollable ancestor, and to the page when there is none.",
    },
    {
      name: "selector",
      type: "string",
      default: '"h1, h2, … p, li, img, pre, table, [data-minimap]"',
      description:
        'Which descendants of the target are drawn. Tag an element with data-minimap="heading | text | media | code | rule" to choose how it is drawn, or "ignore" to leave it out.',
    },
    {
      name: "width",
      type: "number",
      default: "96",
      description:
        "Width of the map in pixels. The scale follows from the width of the content. Give the map a height with a class or its container.",
    },
    {
      name: "fit",
      type: "boolean",
      default: "false",
      description:
        "Squeeze a long page into the height of the map. By default the map keeps its proportions and scrolls along with the page.",
    },
    {
      name: "markers",
      type: "MinimapMarker[]",
      description:
        "Marks on the edge of the map, such as search results. Each has `at`, a share of the content from 0 to 1 or a selector inside the target, and an optional `color`.",
    },
    {
      name: "aria-label",
      type: "string",
      default: '"Minimap"',
      description: "Accessible name of the scrollbar. Name what it scrolls.",
    },
    {
      name: "className",
      type: "string",
      description:
        "Classes for the root. Set --minimap-heading, --minimap-text, --minimap-media, --minimap-code, and --minimap-marker here to recolor the map.",
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLDivElement>",
      description: "All native div attributes are forwarded to the root.",
    },
  ],
  examples: [
    {
      name: "minimap-markers",
      title: "Fitted, with markers",
      description:
        "`fit` shows the whole document at once. Markers take a selector inside the target, so they stay with their passage when the text reflows.",
      code: `const scroller = useRef<HTMLDivElement>(null);

<div className="flex h-72">
  <div ref={scroller} role="region" aria-label="Field notes" tabIndex={0} className="flex-1 overflow-y-auto">
    <Article />
  </div>
  <Minimap
    target={scroller}
    fit
    width={64}
    aria-label="Search results minimap"
    markers={[
      { at: '[data-mark="star"]' },
      { at: '[data-mark="anemone"]' },
      { at: '[data-mark="leaving"]' },
    ]}
  />
</div>`,
    },
    {
      name: "minimap-colors",
      title: "Your own colors, on the leading side",
      description:
        "The colors are CSS variables. Here headings take the primary color and breaking releases get a mark in the destructive color.",
      code: `<div className="flex h-72">
  <Minimap
    target={scroller}
    width={48}
    aria-label="Changelog minimap"
    className="rounded-none bg-muted [--minimap-heading:var(--primary)] [--minimap-marker:var(--destructive)]"
    markers={[{ at: '[data-breaking="true"]' }]}
  />
  <div ref={scroller} role="region" aria-label="Changelog" tabIndex={0} className="flex-1 overflow-y-auto">
    <Changelog />
  </div>
</div>`,
    },
  ],
};
