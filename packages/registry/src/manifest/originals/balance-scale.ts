import { type RegistryEntry, uiItem } from "../define";

export const balanceScaleEntry: RegistryEntry = {
  category: "data display",
  isNew: true,
  item: uiItem({
    name: "balance-scale",
    title: "Balance Scale",
    description:
      "Two pans on a beam that tips toward the heavier side, for weighing one option against another: pros and cons, votes, costs. When a value changes the beam swings to its new angle and rocks before it rests, while the pans hang level. No dependencies.",
    registryDependencies: ["@evaui/utils"],
  }),
  props: [
    {
      name: "left / right",
      type: "BalanceScaleSide",
      required: true,
      description:
        "The two sides: { label, value, items?, color? }. They are the sides as drawn, in every writing direction.",
    },
    {
      name: "side.value",
      type: "number",
      description:
        "The weight. The beam follows the share of the difference in the total, so 2 against 1 leans as far as 200 against 100. Negative numbers count as zero.",
    },
    {
      name: "side.items",
      type: "ReactNode",
      description:
        "Set on the pan, stacked up from its middle: weights, icons, avatars. Size them in cqw so they scale with the scale. They are decoration and are not read aloud.",
    },
    {
      name: "side.color",
      type: "string",
      default: '"var(--primary)" / "var(--muted-foreground)"',
      description: "CSS color of the pan and of the side's dot in the legend.",
    },
    {
      name: "max",
      type: "number",
      default: "14",
      description: "Steepest angle of the beam, in degrees.",
    },
    {
      name: "sensitivity",
      type: "number",
      default: "2",
      description:
        "How readily the beam tips. At 1 it reaches max only when one pan is empty; at 2, when one side is three times the other.",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      default: "String",
      description:
        "Formats the values in the legend and in the description read by screen readers, such as a currency or a unit.",
    },
    {
      name: "size",
      type: '"sm" | "default" | "lg"',
      default: '"default"',
      description:
        "Widest the scale grows: 16, 22, or 30rem. It always shrinks to fit a narrower space.",
    },
    {
      name: "legend",
      type: "boolean",
      default: "true",
      description:
        "Show both labels and values as text under the scale, the heavier one in bold. Turn it off only when the values are written nearby.",
    },
    {
      name: "aria-label",
      type: "string",
      description:
        "Replaces the generated description of the picture, which reads like “Tabs 12, Spaces 9. Tabs outweighs Spaces by 3.”",
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLDivElement>",
      description: "Forwarded to the root, with the ref.",
    },
  ],
  examples: [
    {
      name: "balance-scale-votes",
      title: "Adding weight",
      description:
        "Each vote sets another weight on a pan. A vote that arrives while the beam is still rocking carries on from where the beam is. Reset both to zero and the pans balance.",
      code: `const [votes, setVotes] = React.useState({ tabs: 4, spaces: 6 });

<BalanceScale
  left={{
    label: "Tabs",
    value: votes.tabs,
    items: weights(votes.tabs),
    color: "oklch(0.62 0.17 250)",
  }}
  right={{
    label: "Spaces",
    value: votes.spaces,
    items: weights(votes.spaces),
    color: "oklch(0.7 0.16 60)",
  }}
  formatValue={(value) => (value === 1 ? "1 vote" : \`\${value} votes\`)}
/>

<Button onClick={() => setVotes((v) => ({ ...v, tabs: v.tabs + 1 }))}>Vote tabs</Button>`,
    },
    {
      name: "balance-scale-cost",
      title: "Formatted values, gentler tilt",
      description:
        "Empty pans, a currency format, and a beam that tips less far and less readily. The description of the picture is written by hand to add the context.",
      code: `<BalanceScale
  size="sm"
  max={10}
  sensitivity={1.5}
  left={{ label: "Self-hosted", value: 140, color: "oklch(0.6 0.13 175)" }}
  right={{ label: "Managed", value: 300, color: "oklch(0.55 0.2 300)" }}
  formatValue={(value) => \`$\${value}\`}
  aria-label="Monthly cost for 25 seats: self-hosted $140, managed $300."
/>`,
    },
  ],
};
