import { type RegistryEntry, uiItem } from "../define";

export const lenticularCardEntry: RegistryEntry = {
  category: "effects",
  isNew: true,
  item: uiItem({
    name: "lenticular-card",
    title: "Lenticular Card",
    description:
      "A lenticular print: two or more pictures interlaced behind fine lens ridges, so the one you see depends on the angle. Move the pointer across it, drag on a touch screen, or tilt a phone, and it turns from frame to frame, ridge by ridge. No dependencies.",
    registryDependencies: ["@evaui/utils"],
  }),
  props: [
    {
      name: "images",
      type: "(string | { src: string; alt?: string } | ReactElement)[]",
      description:
        "The frames, in order: image addresses, addresses with a description, or any elements. Children work too, one frame per child. The first frame sizes the card.",
    },
    {
      name: "labels",
      type: "string[]",
      description:
        "A description of each frame, read out as it comes into view. Falls back to the alt of the frame.",
    },
    {
      name: "value / defaultValue",
      type: "number",
      default: "undefined / 0",
      description:
        "The frame in view, counted from 0; values between whole numbers are the turn from one frame to the next. defaultValue is the frame the card rests on.",
    },
    {
      name: "onValueChange",
      type: "(index: number) => void",
      description: "Called with the index of the frame that has come into view.",
    },
    {
      name: "lens",
      type: "number",
      default: "6",
      description: "Width of one lens ridge, in pixels. Finer ridges give a smoother turn.",
    },
    {
      name: "axis",
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
      description:
        "Direction the pointer travels to turn the card. The ridges run across it, and scrolling the other way still works on touch screens.",
    },
    {
      name: "interactive",
      type: "boolean",
      default: "true",
      description:
        "Follow the pointer and the arrow keys, as a focusable slider. When off, the card is a single image that only follows value.",
    },
    {
      name: "gyroscope",
      type: "boolean",
      default: "false",
      description:
        "Also turn with the tilt of a phone or tablet. iOS asks for permission on the first tap.",
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLDivElement>",
      description:
        "All native div attributes, and the ref, go to the root. Name the card with aria-label.",
    },
  ],
  examples: [
    {
      name: "lenticular-card-drawn",
      title: "Any content as frames",
      description:
        "Children are frames too. Two drawings of the same scene make a day and night card; a finer lens suits flat artwork.",
      code: `<LenticularCard
  aria-label="Harbor trading card"
  lens={4}
  labels={["The harbor at noon, under the sun", "The harbor at night, under a moon"]}
  className="aspect-[3/4] w-60 rounded-2xl"
>
  <Harbor night={false} />
  <Harbor night />
</LenticularCard>`,
    },
    {
      name: "lenticular-card-controlled",
      title: "Controlled, vertical",
      description:
        "With interactive off the card follows value alone and glides between frames. A vertical axis lays the ridges across the card.",
      code: `const [frame, setFrame] = useState(0);

<LenticularCard
  axis="vertical"
  lens={8}
  interactive={false}
  value={frame}
  labels={["Now", "30%", "Off"]}
  className="aspect-[5/3] w-72"
>
  <div className="grid place-items-center bg-yellow-300 text-7xl">Now</div>
  <div className="grid place-items-center bg-red-600 text-7xl text-white">30%</div>
  <div className="grid place-items-center bg-slate-900 text-7xl text-white">Off</div>
</LenticularCard>

<button onClick={() => setFrame(1)}>30%</button>`,
    },
  ],
};
