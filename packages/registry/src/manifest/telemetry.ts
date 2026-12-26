import { type PropDef, type RegistryEntry, uiItem } from "./define";

const prop = (
  name: string,
  type: string,
  description: string,
  extra: Partial<PropDef> = {}
): PropDef => ({ name, type, description, ...extra });

const UTILS = ["@evaui/utils"];

/**
 * Pieces for dashboards, rankings and usage pages with a pixel streak: dithered
 * charts, leaderboards, badges, and the small parts around them.
 */
export const telemetryEntries: RegistryEntry[] = [
  {
    category: "charts",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "dither-chart",
      title: "Dither Chart",
      description:
        "Columns, an area, or a line made of dots that thin out toward the baseline. Reads one value at a time for pointer and arrow keys, and ships its data as a table for screen readers.",
      registryDependencies: UTILS,
    }),
    props: [
      prop(
        "data",
        "{ label: string; value: number }[]",
        "The values, in order. Labels must be unique, and negative values are drawn as zero.",
        { required: true }
      ),
      prop("label", "string", "Name of the chart for assistive tech, and caption of its table.", {
        required: true,
      }),
      prop("variant", '"bar" | "area" | "line"', "Columns, a filled area, or the line alone.", {
        default: '"bar"',
      }),
      prop("height", "number", "Height of the plot in pixels, without the labels below it.", {
        default: "220",
      }),
      prop("cell", "number", "Size of one dot and its gap, in pixels.", { default: "4" }),
      prop("color", "string", "CSS color of the dots.", { default: '"var(--chart-1)"' }),
      prop("ticks", "number", "About how many steps the value axis has. Zero hides the axis.", {
        default: "4",
      }),
      prop("highlightPeak", "boolean", "Draw the highest column solid.", { default: "true" }),
      prop(
        "formatValue",
        "(value: number) => string",
        "Writes the values in the axis, the tooltip and the table. Compact numbers by default."
      ),
    ],
    examples: [
      {
        name: "dither-chart-variants",
        title: "Variants",
        description: "The same data as an area, a line, or columns.",
        code: `<DitherChart label="Tokens so far" variant="area" data={running} color="var(--chart-2)" />`,
      },
      {
        name: "dither-chart-compact",
        title: "Compact",
        description: "Smaller dots and no axis, for a card.",
        code: `<DitherChart
  label="Average minutes per weekday"
  data={weekdays}
  height={150}
  cell={3}
  ticks={0}
  formatValue={(value) => \`\${value} min\`}
/>`,
      },
    ],
  },
  {
    category: "charts",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "activity-calendar",
      title: "Activity Calendar",
      description:
        "A year of activity with one square per day, solid or dithered. One tab stop: the arrow keys move from day to day, and a line below reads each one.",
      registryDependencies: UTILS,
    }),
    props: [
      prop(
        "data",
        "{ date: string; value: number }[]",
        "Days with activity, dated YYYY-MM-DD, in any order. Missing days count as zero.",
        { required: true }
      ),
      prop("label", "string", "Name of the calendar for assistive tech.", { required: true }),
      prop("weeks", "number", "Weeks to show, ending with the week of endDate.", { default: "53" }),
      prop("endDate", "string", "Last day as YYYY-MM-DD. Defaults to the latest day in the data."),
      prop("weekStartsOn", "0 | 1", "Start weeks on Sunday (0) or Monday (1).", { default: "1" }),
      prop("variant", '"solid" | "dither"', "Solid squares, or dots that grow denser.", {
        default: '"solid"',
      }),
      prop("color", "string", "CSS color of the busiest days.", { default: '"var(--primary)"' }),
      prop("formatValue", "(value: number) => string", 'Writes a value, such as "12 commits".'),
    ],
    examples: [
      {
        name: "activity-calendar-dither",
        title: "Dithered half year",
        description: "Fewer weeks for a narrow card, starting on Sundays.",
        code: `<ActivityCalendar
  label="Commits per day"
  variant="dither"
  color="var(--chart-2)"
  data={data}
  weeks={26}
  weekStartsOn={0}
/>`,
      },
    ],
  },
  {
    category: "charts",
    isNew: true,
    item: uiItem({
      name: "bar-list",
      title: "Bar List",
      description:
        "A ranking of names with bars, for shares and top lists. Draw the bars as a line, a fill behind the row, or dithered dots, and fold long lists away.",
      registryDependencies: UTILS,
      css: { "@keyframes bar-list-grow": { from: { transform: "scaleX(0)" } } },
    }),
    props: [
      prop(
        "items",
        "{ label: string; value: number; detail?: ReactNode; icon?: ReactNode }[]",
        "The rows, in the order to show them. Labels must be unique.",
        { required: true }
      ),
      prop("variant", '"line" | "fill" | "dither"', "How the bars are drawn.", {
        default: '"line"',
      }),
      prop("scale", '"largest" | "total" | number', "What a full bar stands for.", {
        default: '"largest"',
      }),
      prop("limit", "number", "Rows to show before the rest is folded behind a button."),
      prop("color", "string", "CSS color of the bars.", { default: '"var(--primary)"' }),
      prop(
        "formatValue",
        "(value: number, share: number) => string",
        "Writes the values. By default each is shown as a share of the total."
      ),
    ],
    examples: [
      {
        name: "bar-list-fill",
        title: "Fill",
        description: "Bars behind the rows, with the tail folded away.",
        code: `<BarList
  variant="fill"
  items={tools}
  limit={4}
  formatValue={(value) => value.toLocaleString("en-US")}
/>`,
      },
      {
        name: "bar-list-dither",
        title: "Dither",
        code: `<BarList variant="dither" items={mix} formatValue={(value) => \`\${value}M\`} />`,
      },
    ],
  },
  {
    category: "charts",
    isNew: true,
    item: uiItem({
      name: "heat-meter",
      title: "Heat Meter",
      description:
        "A gauge that runs from cool to hot, with named stages. The gradient belongs to the whole track, so a low value only shows the cool end.",
      registryDependencies: UTILS,
    }),
    props: [
      prop("value", "number", "The reading.", { required: true }),
      prop("label", "string", "What is being measured, for assistive tech.", { required: true }),
      prop("min / max", "number", "Ends of the scale.", { default: "0 / 100" }),
      prop("stages", "string[]", "Names from low to high. The current one stands out."),
      prop("colors", "string[]", "CSS colors from low to high.", { default: "green to red" }),
    ],
    examples: [
      {
        name: "heat-meter-colors",
        title: "Your own scale",
        description: "Reversed colors, for something where more is better.",
        code: `<HeatMeter
  label="Password strength"
  value={Math.min(password.length, 20)}
  max={20}
  stages={["Weak", "Fair", "Good", "Strong"]}
  colors={["oklch(0.63 0.22 25)", "oklch(0.8 0.16 85)", "oklch(0.68 0.16 155)"]}
/>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "stat-tile",
      title: "Stat Tile",
      description:
        "One figure with its label, an optional icon, and a note that can be good or bad news. A group lays tiles out in as many equal columns as fit.",
      registryDependencies: UTILS,
    }),
    props: [
      prop("label", "ReactNode", "What the number counts.", { required: true }),
      prop("value", "ReactNode", "The number, already formatted.", { required: true }),
      prop("note", "ReactNode", "A short note in a chip, such as a change since last week."),
      prop("tone", '"positive" | "negative" | "neutral"', "Whether the note is good news.", {
        default: '"neutral"',
      }),
      prop("hint", "ReactNode", "Quiet text below the value."),
      prop("icon", "ReactNode", "A small icon in the corner."),
      prop("variant", '"card" | "inset"', "A card of its own, or a tile inside one.", {
        default: '"card"',
      }),
      prop("align", '"start" | "center"', "Where the text sits.", { default: '"start"' }),
      prop("StatTileGroup minWidth", "string", "Narrowest a tile may get before the row wraps.", {
        default: '"9rem"',
      }),
    ],
    examples: [
      {
        name: "stat-tile-inset",
        title: "Inside a card",
        code: `<StatTileGroup minWidth="7rem">
  <StatTile variant="inset" label="Sessions" value="209" />
  <StatTile variant="inset" label="Average" value="4.7 h" hint="15 active days" />
  <StatTile variant="inset" label="Longest" value="2.5 h" hint="December 1" />
</StatTileGroup>`,
      },
      {
        name: "stat-tile-centered",
        title: "Centered",
        code: `<StatTileGroup>
  <StatTile align="center" value="1.18B" label="tokens today" />
  <StatTile align="center" value="21" label="people on the board" />
</StatTileGroup>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "leaderboard",
      title: "Leaderboard",
      description:
        "A ranked list that keeps itself in order: rows glide to their new place when scores change. Shows places won and lost, and lets people pick rows to compare.",
      registryDependencies: UTILS,
    }),
    props: [
      prop(
        "entries",
        "LeaderboardEntry[]",
        "Rows with an id, name and score, plus optional avatar, detail, badges, meta, change and href. Ranked by score, whatever their order.",
        { required: true }
      ),
      prop("label", "string", "Name of the list for assistive tech.", { required: true }),
      prop("formatScore", "(score: number) => string", "Writes the scores. Compact by default."),
      prop("startRank", "number", "Rank of the first row, for later pages.", { default: "1" }),
      prop("highlightId", "string", "Marks one row as the viewer's own."),
      prop("selectable", "number", "Show checkboxes and allow this many picks.", { default: "0" }),
      prop(
        "selected / onSelectedChange",
        "string[] / (ids: string[]) => void",
        "Control or follow the picked rows."
      ),
    ],
    examples: [
      {
        name: "leaderboard-select",
        title: "Pick two",
        description: "Once the limit is reached, the other checkboxes switch off.",
        code: `<Leaderboard
  label="Pick two to compare"
  entries={rows}
  selectable={2}
  selected={selected}
  onSelectedChange={setSelected}
/>`,
      },
      {
        name: "leaderboard-change",
        title: "Places won and lost",
        description: "A later page of the ranking, with one row marked as yours.",
        code: `<Leaderboard label="Ranking" startRank={11} highlightId="ines" entries={rows} />`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "podium",
      title: "Podium",
      description:
        "The top three on their steps, first place in the middle. The list is still in order of rank for screen readers.",
      registryDependencies: UTILS,
      css: {
        "@keyframes podium-rise": { from: { transform: "scaleY(0)", opacity: "0" } },
      },
    }),
    props: [
      prop(
        "entries",
        "{ id: string; name: string; value: ReactNode; avatar?: ReactNode; detail?: ReactNode }[]",
        "The best three, first place first. Fewer are fine.",
        { required: true }
      ),
    ],
    examples: [
      {
        name: "podium-pair",
        title: "Two entries",
        code: `<Podium
  entries={[
    { id: "a", name: "Team Fjord", value: "128 pts" },
    { id: "b", name: "Team Dune", value: "121 pts" },
  ]}
/>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "versus",
      title: "Versus",
      description:
        "Two sides compared number by number. Bars grow outward from the middle, and the better value stands out in weight as well as color.",
      registryDependencies: UTILS,
    }),
    props: [
      prop(
        "a / b",
        "{ name: string; avatar?: ReactNode; detail?: ReactNode }",
        "The two sides. Without a detail, each shows how often it is ahead.",
        { required: true }
      ),
      prop(
        "metrics",
        "{ label: string; a: number; b: number; lowerIsBetter?: boolean; format?: (value: number) => string }[]",
        "What to compare.",
        { required: true }
      ),
    ],
    examples: [
      {
        name: "versus-lower",
        title: "When less is more",
        description: "Set lowerIsBetter for times, costs and error counts.",
        code: `<Versus
  a={{ name: "Before", detail: "November" }}
  b={{ name: "After", detail: "December" }}
  metrics={[
    { label: "Load time", a: 2.4, b: 0.9, lowerIsBetter: true, format: (value) => \`\${value} s\` },
    { label: "Visits", a: 48200, b: 61900 },
  ]}
/>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "activity-feed",
      title: "Activity Feed",
      description:
        "Who did what, newest first. Events that arrive later open their own space at the top, and busy feeds stay quiet for screen readers unless you ask.",
      registryDependencies: UTILS,
      css: {
        "@keyframes activity-feed-open": { from: { "grid-template-rows": "0fr", opacity: "0" } },
      },
    }),
    props: [
      prop(
        "items",
        "ActivityFeedItem[]",
        "Events with an id, content and time, plus optional dateTime, avatar and icon. Newest first.",
        { required: true }
      ),
      prop("label", "string", "Name of the feed for assistive tech.", { required: true }),
      prop("announce", "boolean", "Read new events aloud.", { default: "false" }),
      prop("empty", "ReactNode", "Shown when there are no events.", {
        default: '"Nothing has happened yet"',
      }),
    ],
    examples: [
      {
        name: "activity-feed-empty",
        title: "Empty",
        code: `<ActivityFeed label="Activity" items={[]} empty="Run a sync to see activity here" />`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "achievement-badge",
      title: "Achievement Badge",
      description:
        "A pixel medal in bronze, silver, gold or your accent color. Locked badges turn gray and can show progress. Comes with eight drawings, or takes your own as rows of text.",
      registryDependencies: UTILS,
    }),
    props: [
      prop("title", "string", "Name of the achievement.", { required: true }),
      prop(
        "glyph",
        '"flame" | "moon" | "trophy" | "bolt" | "calendar" | "star" | "rocket" | "heart" | string[]',
        "A drawing by name, or your own as rows of # and dots.",
        { required: true }
      ),
      prop("description", "string", "What it takes to earn it."),
      prop("tier", '"bronze" | "silver" | "gold" | "accent"', "Color of the medal.", {
        default: '"bronze"',
      }),
      prop("locked", "boolean", "Not earned yet: gray, with a lock.", { default: "false" }),
      prop("progress", "number", "Progress toward a locked badge, from 0 to 1."),
    ],
    examples: [
      {
        name: "achievement-badge-locked",
        title: "Locked, with progress",
        code: `<AchievementBadge
  title="Month on fire"
  description="Keep a 30-day streak"
  glyph="calendar"
  locked
  progress={0.4}
/>`,
      },
      {
        name: "achievement-badge-custom",
        title: "Your own drawing",
        code: `<AchievementBadge
  title="Checkmate"
  tier="gold"
  glyph={["..#.#..", "..###..", "..###..", "...#...", "..###..", ".#####.", ".#####."]}
/>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "tile-pack",
      title: "Tile Pack",
      description:
        "A loose row of tilted tiles for tools, integrations or brands. A tile straightens and lifts under the pointer or on focus.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: UTILS,
    }),
    props: [
      prop("TilePackItem label", "string", "Name of the tool, read aloud.", { required: true }),
      prop("caption", "boolean | ReactNode", "Show the name below, with an optional second line."),
      prop("size", '"default" | "lg"', "Draw one tile larger than the others.", {
        default: '"default"',
      }),
      prop("asChild", "boolean", "Pass a link as the child to make the tile clickable.", {
        default: "false",
      }),
    ],
    examples: [
      {
        name: "tile-pack-captions",
        title: "With captions",
        code: `<TilePack aria-label="Share by tool">
  <TilePackItem label="Atlas" caption="42.7%" size="lg"><AtlasLogo /></TilePackItem>
  <TilePackItem label="Relay" caption="36.8%"><RelayLogo /></TilePackItem>
</TilePack>`,
      },
      {
        name: "tile-pack-links",
        title: "As links",
        code: `<TilePackItem label="Atlas" asChild>
  <a href="/guides/atlas"><AtlasLogo /></a>
</TilePackItem>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "pixel-avatar",
      title: "Pixel Avatar",
      description:
        "A little pixel face made from any text, for people without a picture. The same seed always gives the same face. Plain SVG that works in server components.",
      registryDependencies: UTILS,
    }),
    props: [
      prop("seed", "string", "Any text, such as a user name.", { required: true }),
      prop("label", "string", "Accessible name. Without it the face is decorative."),
    ],
    examples: [
      {
        name: "pixel-avatar-titles",
        title: "Beside a title",
        code: `<PixelAvatar seed="Night shift" className="size-6" />`,
      },
    ],
  },
  {
    category: "feedback",
    isNew: true,
    item: uiItem({
      name: "live-indicator",
      title: "Live Indicator",
      description: "A status dot with its text. While something is live, a ring moves out from it.",
      registryDependencies: UTILS,
      css: {
        "@keyframes live-indicator-ring": {
          from: { transform: "scale(1)", opacity: "0.6" },
          to: { transform: "scale(2.6)", opacity: "0" },
        },
      },
    }),
    props: [
      prop("status", '"live" | "away" | "down" | "offline"', "What the dot reports.", {
        default: '"live"',
      }),
      prop("pulse", "boolean", "Send a ring out from the dot.", { default: "true while live" }),
      prop("children", "ReactNode", "The status in words. Color alone is not enough."),
    ],
    examples: [
      {
        name: "live-indicator-statuses",
        title: "Statuses",
        code: `<LiveIndicator>Syncing now</LiveIndicator>
<LiveIndicator status="away">Away for 20 minutes</LiveIndicator>
<LiveIndicator status="down" pulse>Connection lost</LiveIndicator>
<LiveIndicator status="offline">Offline</LiveIndicator>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "command-snippet",
      title: "Command Snippet",
      description: "One command in a pill, with a button that copies it without the prompt sign.",
      registryDependencies: ["@evaui/copy-button", "@evaui/utils"],
    }),
    props: [
      prop("command", "string", "The command to show and copy.", { required: true }),
      prop("prompt", "string", "Sign before the command. It is not copied.", { default: '"$"' }),
      prop("size", '"default" | "lg"', "Height and type size.", { default: '"default"' }),
      prop("onCopy", "(text: string) => void", "Called once the command is on the clipboard."),
    ],
    examples: [
      {
        name: "command-snippet-prompt",
        title: "Prompts and long commands",
        description: "A command that does not fit scrolls sideways.",
        code: `<CommandSnippet command="bun run dev" />
<CommandSnippet prompt=">" command="git log --oneline --graph --decorate --all" />`,
      },
    ],
  },
  {
    category: "forms",
    isNew: true,
    item: uiItem({
      name: "swatch-picker",
      title: "Swatch Picker",
      description:
        "Pick one color from a few. The swatches are native radio buttons, so arrow keys and forms work as expected.",
      registryDependencies: UTILS,
    }),
    props: [
      prop(
        "swatches",
        "{ value: string; label: string; color: string }[]",
        "The colors to offer.",
        {
          required: true,
        }
      ),
      prop("value / defaultValue", "string", "The picked value, controlled or not."),
      prop("onValueChange", "(value: string) => void", "Called with the value a person picks."),
      prop("name", "string", "Submits the value with the surrounding form."),
      prop("disabled", "boolean", "Dim the picker and ignore input.", { default: "false" }),
    ],
    examples: [
      {
        name: "swatch-picker-disabled",
        title: "Disabled",
        code: `<SwatchPicker aria-label="Accent" swatches={swatches} defaultValue="rose" disabled />`,
      },
    ],
  },
  {
    category: "buttons",
    isNew: true,
    item: uiItem({
      name: "halo-button",
      title: "Halo Button",
      description:
        "A pill with a light travelling around its edge. Under the pointer, a second light follows the cursor.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: UTILS,
      css: {
        "@keyframes halo-button-orbit": {
          from: { "offset-distance": "0%" },
          to: { "offset-distance": "100%" },
        },
      },
    }),
    props: [
      prop("haloColor", "string", "CSS color of the light.", { default: '"var(--primary)"' }),
      prop("duration", "number", "Seconds the light takes to go around once.", { default: "5" }),
      prop("paused", "boolean", "Hold the travelling light where it is.", { default: "false" }),
      prop("asChild", "boolean", "Render the child, such as a link, instead of a button.", {
        default: "false",
      }),
    ],
    examples: [
      {
        name: "halo-button-colors",
        title: "Colors, links and disabled",
        code: `<HaloButton haloColor="oklch(0.65 0.2 262)" duration={7}>Take your time</HaloButton>
<HaloButton haloColor="oklch(0.75 0.17 160)" duration={3} asChild>
  <a href="/board">Open the board</a>
</HaloButton>
<HaloButton disabled>Closed for now</HaloButton>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "pixel-text",
      title: "Pixel Text",
      description:
        "Redraws any text in chunky pixels, in the font it already has. The real text stays in place, so it wraps, can be selected, and is read aloud.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: UTILS,
    }),
    props: [
      prop("resolution", "number", "Pixels per font size. Fewer are coarser.", { default: "13" }),
      prop("gap", "number", "Space between the pixels, as a share of one pixel.", {
        default: "0.12",
      }),
      prop("asChild", "boolean", "Render the child, such as an h1, instead of a span.", {
        default: "false",
      }),
    ],
    examples: [
      {
        name: "pixel-text-resolution",
        title: "Resolution",
        code: `<PixelText resolution={12} className="font-semibold text-6xl">Resolution</PixelText>`,
      },
      {
        name: "pixel-text-fonts",
        title: "Any font",
        code: `<PixelText className="font-mono">196.59B</PixelText>
<PixelText className="font-serif italic" resolution={16}>196.59B</PixelText>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "split-flap",
      title: "Split Flap",
      description:
        "A departure board for numbers and short words. Only the characters that change turn over.",
      registryDependencies: UTILS,
      css: {
        "@keyframes split-flap-fall": {
          from: { transform: "rotateX(0deg)" },
          to: { transform: "rotateX(-90deg)" },
        },
        "@keyframes split-flap-land": {
          from: { transform: "rotateX(90deg)" },
          to: { transform: "rotateX(0deg)" },
        },
        "@keyframes split-flap-hide": { to: { visibility: "hidden" } },
      },
    }),
    props: [
      prop("value", "string", "The text on the board.", { required: true }),
      prop("length", "number", "Pad to this many flaps, so the board keeps its width.", {
        default: "0",
      }),
      prop("align", '"start" | "end"', "Which side the text sits on.", { default: '"end"' }),
      prop("stagger", "number", "Milliseconds between one flap and the next.", { default: "45" }),
    ],
    examples: [
      {
        name: "split-flap-words",
        title: "Words",
        code: `<SplitFlap value="KYOTO" length={7} align="start" />`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "pixel-flame",
      title: "Pixel Flame",
      description:
        "A small fire simulated on a grid and drawn with ordered dithering. It rests off screen and shows one still flame under reduced motion.",
      registryDependencies: UTILS,
    }),
    props: [
      prop("intensity", "number", "From 0 (embers) to 1 (a full blaze).", { default: "0.8" }),
      prop("columns / rows", "number", "Size of the grid. More pixels make a finer flame.", {
        default: "21 / 27",
      }),
      prop("color", "string", "CSS color of the outer flame.", { default: '"var(--primary)"' }),
      prop("coreColor", "string", "CSS color of the hottest pixels.", { default: "warm white" }),
      prop("fps", "number", "Frames per second.", { default: "14" }),
      prop("paused", "boolean", "Hold the current frame.", { default: "false" }),
    ],
    examples: [
      {
        name: "pixel-flame-intensity",
        title: "Intensity",
        code: "<PixelFlame intensity={0.5} />",
      },
      {
        name: "pixel-flame-colors",
        title: "Colors and grid",
        code: `<PixelFlame color="oklch(0.62 0.21 262)" />
<PixelFlame color="oklch(0.68 0.2 45)" columns={13} rows={17} />`,
      },
    ],
  },
  {
    category: "media",
    isNew: true,
    item: uiItem({
      name: "share-card",
      title: "Share Card",
      description:
        "A picture of someone's numbers, ready to post, over a dithered scene. Drawn on a canvas in your own font at full size, so it saves as a sharp PNG.",
      registryDependencies: UTILS,
    }),
    props: [
      prop("name", "string", "Whose card it is.", { required: true }),
      prop("caption / value", "string", "What the large figure counts, and the figure.", {
        required: true,
      }),
      prop("handle / footer", "string", "A line below the name, and text in the bottom corner."),
      prop("stats", "{ label: string; value: string }[]", "Up to four small figures."),
      prop("series", "number[]", "Values for a small column chart."),
      prop("format", '"wide" | "square" | "portrait"', "1200×630, 1080×1080 or 1080×1350.", {
        default: '"wide"',
      }),
      prop("scene", '"waves" | "dunes" | "orbit" | "plain"', "The picture behind the text.", {
        default: '"waves"',
      }),
      prop("accent", "string", "CSS color the picture is tinted with.", {
        default: '"var(--primary)"',
      }),
      prop("ref", "Ref<HTMLCanvasElement>", "Call toBlob() on it to save or share the PNG."),
    ],
    examples: [
      {
        name: "share-card-scenes",
        title: "Scenes",
        code: `<ShareCard {...card} scene="dunes" accent="oklch(0.68 0.18 50)" />
<ShareCard {...card} scene="orbit" accent="oklch(0.6 0.2 290)" />`,
      },
      {
        name: "share-card-formats",
        title: "Formats",
        code: `<ShareCard {...card} format="square" />
<ShareCard {...card} format="portrait" scene="dunes" />`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "ascii-aurora",
      title: "ASCII Aurora",
      description:
        "A band of light drawn in monospaced characters over a soft glow. Made for footers and closing sections.",
      registryDependencies: UTILS,
    }),
    props: [
      prop("color", "string", "CSS color of the light.", { default: '"var(--primary)"' }),
      prop("characters", "string", "Characters from dim to bright.", { default: '"·:-=+*#"' }),
      prop("size", "number", "Size of the characters in pixels.", { default: "11" }),
      prop("speed", "number", "How fast the light moves.", { default: "1" }),
      prop("origin", '"top" | "bottom"', "Which edge the light rises from.", {
        default: '"bottom"',
      }),
      prop("paused", "boolean", "Hold the current frame.", { default: "false" }),
    ],
    examples: [
      {
        name: "ascii-aurora-top",
        title: "From the top",
        description: "Other characters, another color, and no movement.",
        code: `<AsciiAurora origin="top" color="var(--chart-2)" characters=" .:oO@" size={13} paused />`,
      },
    ],
  },
];
