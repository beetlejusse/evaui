import { type RegistryEntry, uiItem } from "../define";

export const instantPhotoEntry: RegistryEntry = {
  category: "media",
  isNew: true,
  item: uiItem({
    name: "instant-photo",
    title: "Instant Photo",
    description:
      "A photograph in an instant-film frame that develops in front of you: blank grey-green film, then pale shapes under a warm cast, then contrast and color. Pick it up and shake it to hurry it along. No dependencies.",
    registryDependencies: ["@evaui/utils"],
  }),
  props: [
    {
      name: "src / alt",
      type: "string",
      description:
        "The photograph and its description. The alt text is read from the start, not only once the picture has developed.",
    },
    {
      name: "children",
      type: "ReactNode",
      description: "Developed in place of an image when src is left out. Any content works.",
    },
    {
      name: "caption",
      type: "ReactNode",
      description: "Written by hand in the wide bottom border. Long captions are cut short.",
    },
    {
      name: "aspect",
      type: "number",
      default: "1",
      description: "Width over height of the picture. 1 is the classic square; try 4 / 5.",
    },
    {
      name: "tilt",
      type: "number",
      default: "0",
      description: "Degrees the frame is turned, as if dropped on a table.",
    },
    {
      name: "duration",
      type: "number",
      default: "6",
      description: "Seconds the photo takes to develop when left alone.",
    },
    {
      name: "shake",
      type: "boolean",
      default: "true",
      description:
        "Let the photo be picked up and shaken. It follows the pointer a little, and every pixel it travels adds to the development.",
    },
    {
      name: "trigger",
      type: '"view" | "mount" | "manual"',
      default: '"view"',
      description:
        "When development begins: once the photo scrolls into view, on mount, or only when you say so. It always waits for the image to load.",
    },
    {
      name: "developed / defaultDeveloped",
      type: "boolean",
      default: "undefined / false",
      description:
        "Whether the photo has finished developing, controlled or at first. Setting developed to true finishes it with a quick ease; false blanks it.",
    },
    {
      name: "onDevelopedChange",
      type: "(developed: boolean) => void",
      description: "Called when the photo finishes developing, and when it is reset.",
    },
    {
      name: "actionRef",
      type: "React.Ref<InstantPhotoActions>",
      description:
        "Receives start(), develop() and reset(). reset() blanks the film and development begins again as trigger says.",
    },
    {
      name: "developLabel",
      type: "string",
      default: '"Develop"',
      description:
        "Label of the small button that finishes development, which is the keyboard and single-tap way to do what shaking does.",
    },
    {
      name: "imageClassName",
      type: "string",
      description: "Classes for the image, such as object-top to choose what the crop keeps.",
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLElement>",
      description:
        "Forwarded to the <figure>, with the ref. Set the size with a width class; everything inside scales with it.",
    },
  ],
  examples: [
    {
      name: "instant-photo-portrait",
      title: "Portrait film, no shaking",
      description:
        "A taller picture with aspect, a width class for the size, and a different duration for each so they finish one after another.",
      code: `<InstantPhoto
  src="/poppies.jpg"
  alt="Red poppies in a field of tall grass"
  caption="June"
  aspect={4 / 5}
  tilt={-3}
  duration={4}
  shake={false}
  className="w-36"
/>`,
    },
    {
      name: "instant-photo-manual",
      title: "Any content, revealed on demand",
      description:
        "Children are developed in place of an image. With a manual trigger nothing happens until developed turns true.",
      code: `const [developed, setDeveloped] = React.useState(false);

<InstantPhoto
  trigger="manual"
  developed={developed}
  onDevelopedChange={setDeveloped}
  caption="You're invited"
  tilt={-2}
>
  <Invitation />
</InstantPhoto>

<Button onClick={() => setDeveloped((value) => !value)}>
  {developed ? "Hide it again" : "Reveal the invite"}
</Button>`,
    },
  ],
};
