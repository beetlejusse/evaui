import { type RegistryEntry, uiItem } from "../define";

export const dayArcEntry: RegistryEntry = {
  category: "forms",
  isNew: true,
  item: uiItem({
    name: "day-arc",
    title: "Day Arc",
    description:
      "A time-of-day picker set over the sea. Drag the sun along its arc: the sky, clouds, hills and water take its light through dawn, day and golden hour, until it sinks into the sea and the moon comes up, with its reflection to hold on to. Drawn live in WebGL, with nothing to download. A real slider with full keyboard support, a form value, and no dependencies.",
    registryDependencies: ["@evaui/utils"],
  }),
  props: [
    {
      name: "value / defaultValue",
      type: "number",
      default: "undefined / 720",
      description:
        "Controlled and uncontrolled time, in minutes since midnight (0 to 1439). 720 is noon.",
    },
    {
      name: "onValueChange",
      type: "(value: number) => void",
      description: "Called with the new time whenever it changes, on every step of a drag.",
    },
    {
      name: "onValueCommit",
      type: "(value: number) => void",
      description: "Called once when a drag ends or a key is pressed. The place to save or fetch.",
    },
    {
      name: "step",
      type: "number",
      default: "15",
      description:
        "Minutes between the times that can be picked. Shift with an arrow, Page Up and Page Down move an hour.",
    },
    {
      name: "min / max",
      type: "number",
      default: "0 / 1439",
      description:
        "Earliest and latest time, in minutes since midnight. With the whole day available the arrow keys wrap past midnight; with a narrower range they stop at the ends.",
    },
    {
      name: "sunrise / sunset",
      type: "number",
      default: "360 / 1080",
      description:
        "When the sun crosses the left and the right horizon. The arc above belongs to the day and the shallow one on the water, where the moon is reflected, to the night, so a short winter day spreads its few hours across the whole sky.",
    },
    {
      name: "hourCycle",
      type: "12 | 24",
      default: "12",
      description: "Clock of the built-in readout: 7:30 PM or 19:30.",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      description:
        "Replaces the built-in format in the readout, the horizon labels, and the value read by screen readers.",
    },
    {
      name: "phaseLabels",
      type: "Partial<Record<DayArcPhase, string>>",
      description:
        "Names of the parts of the day (night, dawn, morning, midday, afternoon, golden, dusk), for translation.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Prevent interaction and leave the value out of form submission.",
    },
    {
      name: "name",
      type: "string",
      description:
        "Field name. Renders a hidden input that submits the time as HH:MM, like a native time input.",
    },
    {
      name: "aria-label / aria-labelledby",
      type: "string",
      default: '"Time of day"',
      description: "Accessible name of the slider. It is announced like “7:30 PM, dusk”.",
    },
    {
      name: "...props",
      type: "React.HTMLAttributes<HTMLDivElement>",
      description:
        "Forwarded to the scene, with the ref. It is as wide as its container up to 24rem; set a max-width class to change that.",
    },
  ],
  examples: [
    {
      name: "day-arc-seasons",
      title: "Sunrise and sunset",
      description:
        "Move the horizon crossings and the same clock time lands in a different sky. Two in the afternoon is broad daylight in August and close to sunset in February. This one uses a 24-hour readout and 5-minute steps.",
      code: `<DayArc
  defaultValue={14 * 60}
  step={5}
  hourCycle={24}
  sunrise={8 * 60 + 10}
  sunset={15 * 60 + 50}
  aria-label="Time of day in February"
/>`,
    },
    {
      name: "day-arc-window",
      title: "A limited range, in a form",
      description:
        "min and max keep the sun inside a window; dragging past either end holds it there. With a name the time submits as HH:MM.",
      code: `const [time, setTime] = React.useState(10 * 60 + 30);

<form action={schedule}>
  <p id="delivery-label">Delivery time</p>
  <DayArc
    name="delivery"
    value={time}
    onValueChange={setTime}
    min={8 * 60}
    max={20 * 60}
    step={30}
    aria-labelledby="delivery-label"
  />
</form>`,
    },
  ],
};
