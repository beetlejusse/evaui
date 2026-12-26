import { type RegistryEntry, uiItem } from "../define";

export const labelMakerEntry: RegistryEntry = {
  category: "text",
  isNew: true,
  item: uiItem({
    name: "label-maker",
    title: "Label Maker",
    description:
      "Text as an embossed label from a handheld label maker: glossy tape with raised white capitals, each a little off from the next. Drawn in CSS alone, in any tape color. The tape can feed out while the letters are punched in one by one, and it follows typing.",
    registryDependencies: ["@evaui/utils"],
    css: {
      "@keyframes label-maker-punch": {
        from: { opacity: "0", scale: "0.8", filter: "blur(0.05em)" },
      },
      "@keyframes label-maker-feed": {
        from: { "clip-path": "inset(-0.5em 100% -0.5em -0.5em)" },
        to: { "clip-path": "inset(-0.5em)" },
      },
    },
  }),
  props: [
    {
      name: "children / text",
      type: "string",
      description:
        "The text on the label. It is shown in capitals; screen readers and copying get it as written.",
    },
    {
      name: "color",
      type: "string",
      default: "labelMakerColors.black",
      description:
        "CSS color of the tape. labelMakerColors has black, red, blue, green, and orange.",
    },
    {
      name: "size",
      type: '"sm" | "default" | "lg"',
      default: '"default"',
      description:
        "Height of the tape. The label is sized in em, so a text-* class sets any size in between.",
    },
    {
      name: "animate",
      type: '"none" | "punch"',
      default: '"none"',
      description:
        "punch feeds the tape out and embosses the letters one at a time. After that, only letters that change are punched again. Reduced motion shows the finished label.",
    },
    {
      name: "delay / speed",
      type: "number",
      default: "0 / 90",
      description: "Milliseconds before the first letter, and between one letter and the next.",
    },
    {
      name: "tilt",
      type: "number",
      default: "0",
      description: "Degrees the label is turned by, as if stuck on by hand.",
    },
    {
      name: "replayKey",
      type: "string | number",
      description: "Change it to feed and punch the whole label again.",
    },
    {
      name: "as",
      type: "React.ElementType",
      default: '"span"',
      description: "The element to render, such as h2 for a heading.",
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLElement>",
      description: "All other attributes, and the ref, go to the root element.",
    },
  ],
  examples: [
    {
      name: "label-maker-colors",
      title: "Tape colors and sizes",
      description:
        "Five tapes come built in, and color takes any CSS color. A small tilt makes a label look stuck on by hand.",
      code: `<LabelMaker color={labelMakerColors.black}>Flour</LabelMaker>
<LabelMaker color={labelMakerColors.red} tilt={-2}>Fragile</LabelMaker>
<LabelMaker color={labelMakerColors.blue}>Hall</LabelMaker>
<LabelMaker color={labelMakerColors.green} tilt={1.5}>Basil</LabelMaker>
<LabelMaker color={labelMakerColors.orange}>Spare key</LabelMaker>
<LabelMaker color="oklch(0.42 0.13 320)" tilt={-1}>Demo 04</LabelMaker>

<LabelMaker size="sm">Small</LabelMaker>
<LabelMaker>Default</LabelMaker>
<LabelMaker size="lg">Large</LabelMaker>`,
    },
    {
      name: "label-maker-live",
      title: "Following a field",
      description:
        "Pass the value of a field as the text. Each character is punched as it is typed, and the letters before it stay put. Change replayKey to print the whole label again.",
      code: `const [text, setText] = useState("Charger");
const [replay, setReplay] = useState(0);

<LabelMaker animate="punch" speed={70} color={labelMakerColors.green} replayKey={replay}>
  {text}
</LabelMaker>

<Input value={text} maxLength={14} onChange={(event) => setText(event.target.value)} />
<Button variant="outline" onClick={() => setReplay((count) => count + 1)}>
  Print again
</Button>`,
    },
  ],
};
