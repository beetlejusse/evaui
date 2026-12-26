import { type RegistryEntry, uiItem } from "../define";

export const nixieDisplayEntry: RegistryEntry = {
  category: "text",
  isNew: true,
  item: uiItem({
    name: "nixie-display",
    title: "Nixie Display",
    description:
      "Numbers on Nixie tubes: glass, mesh, and all ten cathodes stacked one behind the other, with the right one glowing. A digit that changes cross-fades and catches with a short flicker. Drawn in CSS alone, in any glow color, with neon lamps for colons, points, and minus signs.",
    registryDependencies: ["@evaui/utils"],
    css: {
      "@keyframes nixie-display-ignite": {
        "0%": { opacity: "0.2" },
        "30%": { opacity: "1" },
        "45%": { opacity: "0.5" },
        "70%": { opacity: "1" },
        "85%": { opacity: "0.8" },
        "100%": { opacity: "1" },
      },
      "@keyframes nixie-display-flicker": {
        "0%, 41%, 43%, 44.5%, 78%, 79.5%, 100%": { opacity: "1" },
        "42%": { opacity: "0.82" },
        "44%": { opacity: "0.9" },
        "79%": { opacity: "0.86" },
      },
    },
  }),
  props: [
    {
      name: "value",
      type: "number | string",
      required: true,
      description:
        "What to show. Digits get a tube each; a colon, a point, and a minus sign become neon lamps; a space is a dark tube. Anything else is left out.",
    },
    {
      name: "digits",
      type: "number",
      default: "0",
      description: "Fewest tubes to show. Shorter values get more tubes on the leading side.",
    },
    {
      name: "padWith",
      type: '"blank" | "zero"',
      default: '"blank"',
      description: "What the added tubes show: nothing, or a zero.",
    },
    {
      name: "color",
      type: "string",
      default: '"oklch(0.74 0.19 52)"',
      description: "CSS color of the glow. The default is the orange of neon.",
    },
    {
      name: "size",
      type: '"sm" | "default" | "lg"',
      default: '"default"',
      description:
        "Width of one tube: 28, 44, or 64 pixels. The display is sized in em, so a text-* class sets any size.",
    },
    {
      name: "flicker",
      type: "boolean",
      default: "false",
      description:
        "Let the glow waver now and then, as an aging tube does. It never runs under reduced motion.",
    },
    {
      name: "off",
      type: "boolean",
      default: "false",
      description: "Switch the tubes off. The cathodes stay visible, unlit.",
    },
    {
      name: "aria-label",
      type: "string",
      default: "the value",
      description:
        'Name of the display, which is one image to a screen reader. Say what the number is, such as "Time, 21:04".',
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLDivElement>",
      description: "All other div attributes, and the ref, go to the root element.",
    },
  ],
  examples: [
    {
      name: "nixie-display-counter",
      title: "A counter with fixed tubes",
      description:
        "digits keeps four tubes whatever the number, and padWith fills the leading ones with zeros. Only the digits that change flicker. The display is an image, so a status region announces the new count.",
      code: `const [count, setCount] = useState(128);

<NixieDisplay value={count} digits={4} padWith="zero" aria-label={\`Count, \${count}\`} />

<Button variant="outline" onClick={() => setCount(count + 1)}>Add 1</Button>
<p role="status" className="sr-only">{count}</p>`,
    },
    {
      name: "nixie-display-colors",
      title: "Colors, lamps, and off",
      description:
        "Any glow color works. A minus sign, a point, and a space each take their own place, flicker adds an idle shimmer, and off leaves the cathodes dark.",
      code: `<NixieDisplay value="-12.5" size="sm" flicker off={off} aria-label="Minus 12.5 degrees" />
<NixieDisplay value="3.1416" size="sm" color="oklch(0.72 0.17 285)" flicker off={off} />
<NixieDisplay value="07 42" size="sm" color="oklch(0.8 0.17 160)" flicker off={off} />

<Button variant="outline" onClick={() => setOff(!off)}>
  {off ? "Switch on" : "Switch off"}
</Button>`,
    },
  ],
};
