import { type RegistryEntry, uiItem } from "../define";

export const zipperEntry: RegistryEntry = {
  category: "effects",
  isNew: true,
  item: uiItem({
    name: "zipper",
    title: "Zipper",
    description:
      "A cover that unzips to show what is underneath. The metal teeth lock into each other, the woven tape bends with the opening, and the pull swings from its slider as you drag it. The pull is a real slider control, so it works with touch, the keyboard, and screen readers. No dependencies.",
    registryDependencies: ["@evaui/utils"],
  }),
  props: [
    {
      name: "children",
      type: "ReactNode",
      description:
        "What is under the fabric. It sizes the component unless you give it a height. Links and buttons work wherever the fabric no longer covers them.",
    },
    {
      name: "cover",
      type: "ReactNode",
      description:
        "Painted on the closed fabric, such as a title. It is cut away as the zipper opens, so keep it clear of the seam.",
    },
    {
      name: "value / defaultValue",
      type: "number",
      default: "undefined / 0",
      description: "How far the zipper is open, from 0 to 100, controlled or at first.",
    },
    {
      name: "onValueChange",
      type: "(value: number) => void",
      description: "Called with the new position while the pull moves.",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description:
        "Called with true when the zipper reaches fully open and with false when it reaches fully closed.",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
      description:
        "Direction the seam runs in. A vertical zipper opens from the top; a horizontal one from the start edge, mirrored in right-to-left layouts.",
    },
    {
      name: "size",
      type: '"sm" | "default" | "lg"',
      default: '"default"',
      description:
        "Gauge of the teeth and the slider. For anything between, or a gauge that changes with the screen, set --zipper-scale in a class, such as [--zipper-scale:1.2] lg:[--zipper-scale:2].",
    },
    {
      name: "color",
      type: "string",
      default: '"var(--primary)"',
      description:
        "CSS color of the fabric. Cover text defaults to the primary foreground color, so set your own on a custom fabric.",
    },
    {
      name: "teeth",
      type: "string",
      default: '"oklch(0.8 0.01 250)"',
      description: "CSS color of the teeth and the slider. The metal shading is derived from it.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Lock the pull where it is.",
    },
    {
      name: "aria-label",
      type: "string",
      default: '"Unzip"',
      description: "Accessible name of the slider.",
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLDivElement>",
      description: "All native div attributes, and the ref, go to the root.",
    },
  ],
  examples: [
    {
      name: "zipper-vertical",
      title: "Vertical, in brass",
      description:
        "A vertical zipper opens from the top. The fabric and the teeth each take a color, and defaultValue leaves it part of the way open.",
      code: `<Zipper
  orientation="vertical"
  defaultValue={35}
  color="oklch(0.27 0.03 255)"
  teeth="oklch(0.78 0.1 85)"
  aria-label="Unzip the tent"
  className="h-80 w-64"
  cover={<p className="absolute bottom-4 left-4 max-w-16 text-white/80 text-xs uppercase">Tent door</p>}
>
  <img src="/night-sky.jpg" alt="The Milky Way over a ridge of dark mountains" className="size-full object-cover" />
</Zipper>`,
    },
    {
      name: "zipper-controlled",
      title: "Controlled",
      description:
        "Hold the position in state to open and close it from buttons; it glides to the new value. onOpenChange fires at either end.",
      code: `const [value, setValue] = useState(0);

<Zipper
  value={value}
  onValueChange={setValue}
  onOpenChange={(open) => open && track("case opened")}
  color="oklch(0.62 0.17 45)"
  className="h-40"
  cover={<p className="absolute top-4 left-5 text-black/80">Pencil case</p>}
>
  <ul className="flex h-full items-center justify-center gap-6">
    <li>2B pencil</li>
    <li>Eraser</li>
    <li>Ruler</li>
  </ul>
</Zipper>

<Button onClick={() => setValue(100)}>Unzip</Button>
<Button onClick={() => setValue(0)}>Zip up</Button>`,
    },
  ],
};
