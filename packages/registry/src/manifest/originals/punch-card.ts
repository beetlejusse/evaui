import { type RegistryEntry, uiItem } from "../define";

export const punchCardEntry: RegistryEntry = {
  category: "feedback",
  isNew: true,
  item: uiItem({
    name: "punch-card",
    title: "Punch Card",
    description:
      "Progress kept on a paper punch card. Punched slots are real holes that the page shows through, the card dips under the puncher, and the cut-out piece drops away. Read-only as a progress bar, or interactive with a button for the next slot. No dependencies.",
    registryDependencies: ["@evaui/utils"],
    css: {
      "@keyframes punch-card-chad": {
        "0%": { transform: "translate(0, 0) rotate(0deg)", opacity: "1" },
        "75%": { opacity: "1" },
        "100%": {
          transform: "translate(var(--punch-card-drift, 0.75rem), 7rem) rotate(220deg)",
          opacity: "0",
        },
      },
    },
  }),
  props: [
    {
      name: "total",
      type: "number",
      default: "10",
      description: "Number of slots to punch.",
    },
    {
      name: "value / defaultValue",
      type: "number",
      default: "undefined / 0",
      description:
        "Number of punched slots, controlled or at first. Slots are punched in order, and a value past total is held at total.",
    },
    {
      name: "onValueChange",
      type: "(value: number) => void",
      description: "Called with the new count when a slot is punched or a punch is taken back.",
    },
    {
      name: "title / description",
      type: "ReactNode",
      description:
        "Printed at the top of the card. The title also names the card for screen readers.",
    },
    {
      name: "shape",
      type: '"circle" | "star" | "heart" | "square"',
      default: '"circle"',
      description: "Shape the puncher cuts, and of the piece that falls out.",
    },
    {
      name: "columns",
      type: "number",
      default: "5",
      description: "Slots in a row. The holes scale with the width of the card.",
    },
    {
      name: "color / ink",
      type: "string",
      default: '"oklch(0.93 0.04 85)" / "oklch(0.29 0.035 55)"',
      description:
        "CSS colors of the card stock and of the print. The card keeps them in both themes, so pick a pair with enough contrast.",
    },
    {
      name: "interactive",
      type: "boolean",
      default: "false",
      description:
        "Make the next slot a button, named like “Punch slot 7 of 10”. Focus moves on to the following slot after each punch.",
    },
    {
      name: "allowUndo",
      type: "boolean",
      default: "false",
      description: "With interactive, make the most recent punch a button that takes it back.",
    },
    {
      name: "reward",
      type: "ReactNode",
      description:
        "An extra slot after the last one, such as an icon or “Free”, that fills in once every slot is punched.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Dim the card and keep it from being punched.",
    },
    {
      name: "labels",
      type: "Partial<PunchCardLabels>",
      description:
        "Text for screen readers, for translation: name, punch(slot, total), undo(slot, total) and status(value, total).",
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLDivElement>",
      description: "Forwarded to the root, with the ref. Set the width with a max-width class.",
    },
  ],
  examples: [
    {
      name: "punch-card-checklist",
      title: "Onboarding checklist",
      description:
        "Without interactive the card is a progress bar, read as “1 of 4 punched”. Drive value from your own state and a punch is cut each time it goes up.",
      code: `<PunchCard
  total={steps.length}
  value={done}
  columns={4}
  shape="star"
  color="oklch(0.9 0.06 250)"
  ink="oklch(0.3 0.09 262)"
  title="Getting started"
  description={\`\${done} of \${steps.length} steps done\`}
  className="max-w-64"
/>`,
    },
    {
      name: "punch-card-shapes",
      title: "Shapes and card stock",
      description:
        "Hearts on pink stock and squares on a dark one. On dark stock, give ink a light color.",
      code: `<PunchCard
  interactive
  total={8}
  defaultValue={3}
  columns={4}
  shape="heart"
  color="oklch(0.9 0.06 15)"
  ink="oklch(0.36 0.12 15)"
  title="Flower club"
  description="Every eighth bunch is free."
/>

<PunchCard
  interactive
  total={8}
  defaultValue={5}
  columns={4}
  shape="square"
  color="oklch(0.29 0.02 265)"
  ink="oklch(0.93 0.02 95)"
  title="Night Records"
  description="Eight LPs, then one on the house."
/>`,
    },
  ],
};
