import { type RegistryEntry, uiItem } from "../define";

export const balanceScaleEntry: RegistryEntry = {
  category: "data display",
  isNew: true,
  item: uiItem({
    name: "balance-scale",
    title: "Balance Scale",
    description:
      "A brass beam balance that tips toward the heavier side, for weighing one option against another: pros and cons, votes, costs. Weights drop onto the pans, the beam swings and rocks before it rests, and the pans sway on their chains. Press a pan down with the mouse and let go. No dependencies.",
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
        "Set on the pan, stacked up from its middle: BalanceWeight, icons, avatars. Size your own in cqw so they grow with the scale. They are decoration and are not read aloud.",
    },
    {
      name: "side.color",
      type: "string",
      description:
        "Enamels the pan in this CSS color and puts a dot of it in the legend. Without one the pan is bare metal.",
    },
    {
      name: "metal",
      type: "string",
      default: '"oklch(0.79 0.125 82)"',
      description:
        "CSS color of the metal, brass by default. The highlights and shadows are derived from it, so one color is enough for steel or copper.",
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
    {
      name: "BalanceWeight.value",
      type: "number",
      default: "1",
      description:
        "Its mass, which sets its size. One that is eight times as heavy is twice as wide. It is only a picture: the beam follows side.value.",
    },
    {
      name: "BalanceWeight.shape",
      type: '"weight" | "disc"',
      default: '"weight"',
      description: "A weight with a knob to lift it by, or a flat disc for stacking many.",
    },
    {
      name: "BalanceWeight.children",
      type: "string | number",
      description: "Stamped into the front of the weight, such as its value.",
    },
  ],
  examples: [
    {
      name: "balance-scale-votes",
      title: "Adding weight",
      description:
        "Each vote drops another disc onto a pan. A vote that arrives while the beam is still rocking carries on from where the beam is. Reset both to zero and the pans balance.",
      code: `const discs = (count: number) =>
  Array.from({ length: count }, (_, i) => <BalanceWeight key={i} shape="disc" />);

const [votes, setVotes] = React.useState({ tabs: 4, spaces: 6 });

<BalanceScale
  left={{
    label: "Tabs",
    value: votes.tabs,
    items: discs(votes.tabs),
    color: "oklch(0.62 0.17 250)",
  }}
  right={{
    label: "Spaces",
    value: votes.spaces,
    items: discs(votes.spaces),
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
