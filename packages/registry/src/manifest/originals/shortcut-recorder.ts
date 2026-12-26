import { type RegistryEntry, uiItem } from "../define";

export const shortcutRecorderEntry: RegistryEntry = {
  category: "forms",
  isNew: true,
  item: uiItem({
    name: "shortcut-recorder",
    title: "Shortcut Recorder",
    description:
      "A field that records a keyboard shortcut. Held modifiers appear as key caps while you press them, the value is one portable string such as Mod+Shift+K, and reserved or already-used shortcuts are caught. Shows ⌘ ⇧ ⌥ on Apple keyboards and written names elsewhere. No dependencies.",
    registryDependencies: ["@evaui/utils"],
    css: {
      "@keyframes shortcut-recorder-cap": {
        from: { opacity: "0", transform: "scale(0.8)" },
        to: { opacity: "1", transform: "scale(1)" },
      },
    },
  }),
  props: [
    {
      name: "value / defaultValue",
      type: "string",
      default: '""',
      description:
        'Controlled and uncontrolled shortcut, such as "Mod+Shift+K". Mod is Command on Apple keyboards and Control elsewhere. An empty string is no shortcut.',
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Called with the new shortcut when one is recorded or cleared.",
    },
    {
      name: "reserved",
      type: "string[]",
      description:
        "Shortcuts that are refused with a message, such as the ones the browser keeps for tabs and windows. Recording carries on so another can be tried.",
    },
    {
      name: "conflicts",
      type: "Record<string, string>",
      description:
        "Shortcuts already in use, mapped to what they do. They are accepted, with a warning under the field that names the other action.",
    },
    {
      name: "requireModifier",
      type: "boolean",
      default: "true",
      description:
        "Refuse a key pressed on its own or with only Shift. Function keys are always accepted.",
    },
    {
      name: "placeholder",
      type: "string",
      default: '"Record shortcut"',
      description: "Shown while the field is empty.",
    },
    {
      name: "name",
      type: "string",
      description: "Field name. Renders a hidden input so the value submits with a native form.",
    },
    {
      name: "hideClear",
      type: "boolean",
      default: "false",
      description: "Hide the button that removes the shortcut. Backspace and Delete still clear.",
    },
    {
      name: "labels",
      type: "Partial<ShortcutRecorderLabels>",
      description:
        "Replaces the built-in messages and announcements, for translation: recording, clear, empty, started, cancelled, cleared, saved, needsModifier, reserved, and conflict.",
    },
    {
      name: "onRecordingChange",
      type: "(recording: boolean) => void",
      description:
        "Called when recording starts and stops. Pause your own global shortcuts while it is on.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Prevent interaction and exclude the value from form submission.",
    },
    {
      name: "className",
      type: "string",
      description: "Classes for the root element. Full width by default.",
    },
    {
      name: "...props",
      type: "React.ButtonHTMLAttributes<HTMLButtonElement>",
      description:
        "id, aria-label, aria-describedby, aria-invalid and other native attributes, and the ref, go to the button that records.",
    },
  ],
  examples: [
    {
      name: "shortcut-recorder-conflicts",
      title: "Reserved and taken shortcuts",
      description:
        "Try Ctrl or Command with W: it is refused. A shortcut from `conflicts` is kept, with a warning that says what else uses it.",
      code: `<label htmlFor="duplicate">Duplicate line</label>
<ShortcutRecorder
  id="duplicate"
  defaultValue="Mod+S"
  reserved={["Mod+W", "Mod+T", "Mod+N", "Mod+Q"]}
  conflicts={{
    "Mod+S": "Save",
    "Mod+P": "Print",
    "Mod+Z": "Undo",
  }}
/>`,
    },
    {
      name: "shortcut-recorder-single-key",
      title: "A single key, and the value in a menu",
      description:
        "Without `requireModifier` one key is enough, as for push to talk. `formatShortcut` turns the stored string into the caps of the visitor's keyboard.",
      code: `const [value, setValue] = useState("Space");

<ShortcutRecorder
  name="push-to-talk"
  value={value}
  onValueChange={setValue}
  requireModifier={false}
  placeholder="Press any key"
/>

// ["⌘", "⇧", "K"] on a Mac, ["Ctrl", "Shift", "K"] elsewhere
formatShortcut("Mod+Shift+K", { apple: isMac });`,
    },
  ],
};
