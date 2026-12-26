import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * Components that present content and data: card, avatar, table, kbd,
 * aspect-ratio, carousel, timeline, and empty.
 */
export const displayEntries: RegistryEntry[] = [
  {
    category: "data display",
    item: uiItem({
      name: "card",
      title: "Card",
      description:
        "A surface that groups related content and actions, with header, action, content, and footer parts. Pure markup, so it renders in server components.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "Card / CardTitle: merge props onto the child element, e.g. an <article> for the card or an <h2> for the title. A card rendered as a link shows the focus ring when it is reached with the keyboard.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Every part: merged with the defaults. Add `border-b` to CardHeader or `border-t` to CardFooter for a divider; the matching padding is added for you.",
      },
      {
        name: "CardAction",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description:
          "A slot inside CardHeader, pinned to the top corner beside the title and description. Mirrors in RTL.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description: "Every part forwards native div attributes and its ref.",
      },
    ],
    examples: [
      {
        name: "card-stats",
        title: "Metric cards",
        description:
          "Swap the order of description and title for a label-over-value layout, and tighten the gap.",
        code: `<Card className="gap-3">
  <CardHeader>
    <CardDescription>Weekly installs</CardDescription>
    <CardTitle className="text-2xl tabular-nums">48,120</CardTitle>
  </CardHeader>
  <CardFooter className="gap-2 text-muted-foreground text-xs">
    <Badge variant="success">
      <ArrowUpIcon />
      12.4%
    </Badge>
    vs. last week
  </CardFooter>
</Card>`,
      },
      {
        name: "card-action",
        title: "With an action and footer",
        description:
          "CardAction sits beside the title without affecting how it wraps. Border classes on the header and footer add dividers.",
        code: `<Card>
  <CardHeader className="border-b">
    <CardTitle>Team members</CardTitle>
    <CardDescription>People with access to the EvaUI registry.</CardDescription>
    <CardAction>
      <Button variant="outline" size="sm">
        <PlusIcon />
        Invite
      </Button>
    </CardAction>
  </CardHeader>
  <CardContent>{members}</CardContent>
  <CardFooter className="justify-between border-t">
    <p className="text-muted-foreground text-sm">3 of 5 seats used</p>
    <Button variant="ghost" size="sm">Manage seats</Button>
  </CardFooter>
</Card>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "app-logo",
      title: "App Logo",
      description:
        "Your own logo and name, with nothing to set up. It uses the icon your pages already declare, picks the version that suits the surface it is on, and follows the theme.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "variant",
        type: '"plain" | "tile"',
        default: '"plain"',
        description:
          "The mark alone, or the mark on a raised, rounded tile. An icon that already fills its square fills the tile too.",
      },
      {
        name: "src",
        type: "string",
        description:
          "Use this image instead of the page's icon. It is part of the server's HTML, so it shows without waiting for JavaScript.",
      },
      {
        name: "alt",
        type: "string",
        default: '""',
        description: "Text for screen readers. Leave it empty when the name is written beside it.",
      },
      {
        name: "fallback",
        type: "string",
        description:
          "AppName: keeps the space until the name can be read, and is what people without scripts get. The name comes from application-name, then og:site_name, then the title. Where search engines must see it, write the name out instead.",
      },
    ],
    examples: [
      {
        name: "app-logo-header",
        title: "In a header",
        description: "AppName writes the name your pages declare.",
        code: `<header className="flex items-center gap-2.5">
  <AppLogo className="size-7" />
  <AppName fallback="Your app" className="font-semibold" />
</header>`,
      },
      {
        name: "app-logo-surfaces",
        title: "Light and dark surfaces",
        description:
          "It looks at the color behind it. Declare a light and a dark icon and each one shows where it can be seen.",
        code: `// app/layout.tsx
export const metadata = {
  icons: {
    icon: [
      { url: "/icon-light.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark.png", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

<div className="bg-white">
  <AppLogo className="size-16" />
</div>
<div className="bg-neutral-950">
  <AppLogo className="size-16" />
</div>`,
      },
      {
        name: "app-logo-sizes",
        title: "Sizes",
        description: "Size it with a class. The tile keeps its corners in proportion.",
        code: `<AppLogo variant="tile" className="size-6" />
<AppLogo variant="tile" className="size-9" />
<AppLogo variant="tile" className="size-14" />`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "avatar",
      title: "Avatar",
      description:
        "A picture or initials that stand for a person, with a fallback while the image loads. Built on Radix Avatar, with three sizes, status badges, and overlapping groups that collapse into a counter.",
      dependencies: ["@radix-ui/react-avatar", "class-variance-authority"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "size",
        type: '"sm" | "default" | "lg"',
        default: '"default"',
        description:
          "Avatar / AvatarGroup: 24, 32, or 40 pixels. An avatar inherits the size of its group unless it sets its own.",
      },
      {
        name: "src / alt",
        type: "string",
        description:
          "AvatarImage: the picture and its text alternative. Leave `alt` empty when the name is already beside the avatar.",
      },
      {
        name: "onLoadingStatusChange",
        type: '(status: "idle" | "loading" | "loaded" | "error") => void',
        description: "AvatarImage: called as the image loads or fails.",
      },
      {
        name: "delayMs",
        type: "number",
        description:
          "AvatarFallback: wait this long before showing the fallback, to avoid a flash on fast connections.",
      },
      {
        name: "max",
        type: "number",
        description:
          'AvatarGroup: show at most this many avatars and collapse the rest into a "+N" counter that reads as "N more".',
      },
      {
        name: "total",
        type: "number",
        description:
          "AvatarGroup: how many people there are in total, when you only render the first few. Drives the counter.",
      },
      {
        name: "variant",
        type: '"default" | "secondary" | "destructive" | "success" | "warning"',
        default: '"default"',
        description: "AvatarBadge: color of the status dot.",
      },
      {
        name: "aria-label",
        type: "string",
        description:
          'AvatarBadge: the status in words, e.g. "Online". Exposes the dot as an image; without it the dot is hidden from assistive tech. AvatarGroup: names the stack.',
      },
    ],
    examples: [
      {
        name: "avatar-sizes",
        title: "Sizes and shapes",
        description:
          "Three presets, plus any size or radius through className. The text scales with the preset.",
        code: `<Avatar size="sm">
  <AvatarImage src="/maya.jpg" alt="Maya Chen" />
  <AvatarFallback>MC</AvatarFallback>
</Avatar>
<Avatar>
  <AvatarImage src="/maya.jpg" alt="Maya Chen" />
  <AvatarFallback>MC</AvatarFallback>
</Avatar>
<Avatar size="lg">
  <AvatarImage src="/maya.jpg" alt="Maya Chen" />
  <AvatarFallback>MC</AvatarFallback>
</Avatar>
<Avatar className="size-14 text-lg">
  <AvatarImage src="/maya.jpg" alt="Maya Chen" />
  <AvatarFallback>MC</AvatarFallback>
</Avatar>
<Avatar className="size-14">
  <AppLogo variant="tile" alt="This app" className="size-full" />
</Avatar>`,
      },
      {
        name: "avatar-group",
        title: "Group",
        description:
          "Avatars overlap and are ringed in the background color. `max` caps the stack; `total` sets the count when only some people are loaded.",
        code: `<AvatarGroup max={3} aria-label="Reviewers">
  {people.map((person) => (
    <Avatar key={person.name} role="img" aria-label={person.name}>
      <AvatarImage src={person.avatar} alt="" />
      <AvatarFallback>{person.initials}</AvatarFallback>
    </Avatar>
  ))}
</AvatarGroup>

<AvatarGroup size="lg" max={4} total={128} aria-label="Contributors">
  {people.map((person) => (
    <Avatar key={person.name} role="img" aria-label={person.name}>
      <AvatarImage src={person.avatar} alt="" />
      <AvatarFallback>{person.initials}</AvatarFallback>
    </Avatar>
  ))}
</AvatarGroup>`,
      },
      {
        name: "avatar-badge",
        title: "Status badge",
        description:
          "Give the badge an aria-label when the dot is the only place the status appears. It can also hold a small icon.",
        code: `<Avatar size="lg">
  <AvatarImage src="/maya.jpg" alt="Maya Chen" />
  <AvatarFallback>MC</AvatarFallback>
  <AvatarBadge variant="success" aria-label="Online" />
</Avatar>

<Avatar size="lg" aria-hidden="true">
  <AvatarImage src="/maya.jpg" alt="" />
  <AvatarFallback>MC</AvatarFallback>
  <AvatarBadge>
    <CheckIcon />
  </AvatarBadge>
</Avatar>`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "table",
      title: "Table",
      description:
        "A styled native table inside a container that scrolls on small screens, with an edge shadow while columns are hidden and keyboard scrolling switched on as soon as it overflows. Header, body, footer, and caption parts, ready for sorting and row selection.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "containerProps",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description:
          'Table: props for the scrollable wrapper, e.g. a `className` with a max height or a border. Once the wrapper scrolls it becomes a focusable `region` named after the caption (or the table `aria-label`); set `tabIndex`, `role`, or `aria-label` here to take over. The wrapper carries `data-overflow="left" | "right" | "both"` while columns are hidden.',
      },
      {
        name: "data-state",
        type: '"selected"',
        description: "TableRow: applies the selected background.",
      },
      {
        name: "aria-sort",
        type: '"ascending" | "descending" | "none"',
        description: "TableHead: set on the header of the column the table is sorted by.",
      },
      {
        name: "scope",
        type: '"col" | "row" | "colgroup" | "rowgroup"',
        default: '"col" in TableHeader, "row" elsewhere',
        description: "TableHead: tells assistive tech whether the header names a column or a row.",
      },
      {
        name: "TableCaption",
        type: "React.HTMLAttributes<HTMLTableCaptionElement>",
        description:
          "Names the table, and the scrollable region around it when it overflows. Gets an id automatically.",
      },
      {
        name: "colSpan / rowSpan",
        type: "number",
        description: "TableHead / TableCell: native cell spanning.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLElement>",
        description:
          "Every part forwards the native attributes of its element (table, thead, tbody, tfoot, tr, th, td, caption) and its ref.",
      },
    ],
    examples: [
      {
        name: "table-data-table",
        title: "Sorting and row selection",
        description:
          'Sort buttons live inside the header cells, which carry aria-sort. Selected rows get data-state="selected"; the header checkbox is indeterminate when only some rows are selected.',
        code: `<Table aria-label="Orders">
  <TableHeader>
    <TableRow>
      <TableHead scope="col">
        <input
          type="checkbox"
          aria-label="Select all orders"
          checked={allSelected}
          ref={(input) => {
            if (input) input.indeterminate = someSelected;
          }}
          onChange={toggleAll}
        />
      </TableHead>
      <TableHead scope="col" aria-sort={sort.column === "customer" ? sort.direction : undefined}>
        <Button variant="ghost" size="sm" className="-ms-3" onClick={() => toggleSort("customer")}>
          Customer
          <SortIcon />
        </Button>
      </TableHead>
      <TableHead scope="col" className="text-end">Amount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {rows.map((order) => (
      <TableRow key={order.id} data-state={selected.has(order.id) ? "selected" : undefined}>
        <TableCell>
          <input
            type="checkbox"
            aria-label={\`Select \${order.customer}\`}
            checked={selected.has(order.id)}
            onChange={() => toggleRow(order.id)}
          />
        </TableCell>
        <TableCell className="font-medium">{order.customer}</TableCell>
        <TableCell className="text-end tabular-nums">{order.amount}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>`,
      },
      {
        name: "table-sticky-header",
        title: "Sticky header in a scrollable region",
        description:
          "Cap the height of the container through containerProps and stick the header cells. The rows are plain text, so once the container scrolls it joins the tab order as a region named after the table, and the arrow keys scroll it. Long cells truncate.",
        code: `<Table
  aria-label="Deployment history"
  containerProps={{ className: "max-h-64 rounded-md border bg-background" }}
>
  <TableHeader className="[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-background [&_th]:shadow-[inset_0_-1px_0_var(--border)]">
    <TableRow>
      <TableHead>Commit</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {deployments.map((deployment) => (
      <TableRow key={deployment.id}>
        <TableCell className="max-w-56 truncate" title={deployment.commit}>
          {deployment.commit}
        </TableCell>
        <TableCell>
          <Badge variant="success">{deployment.status}</Badge>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "kbd",
      title: "Kbd",
      description:
        "A keyboard key and key combinations, rendered with native kbd elements. Pure markup that adapts when placed inside a tooltip.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "children",
        type: "React.ReactNode",
        description:
          "Kbd: the key, as text, a symbol, or an icon. KbdGroup: the keys of one shortcut, with any separator between them as plain text.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Merged with the defaults. Override the colors when the key sits on a filled surface such as a primary button.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLElement>",
        description: "Both parts forward native attributes and their ref to the <kbd> element.",
      },
    ],
    examples: [
      {
        name: "kbd-group",
        title: "Shortcut combinations",
        description:
          "KbdGroup is a kbd that wraps the keys, which is how HTML marks up one input made of several keys.",
        code: `<KbdGroup>
  <Kbd>Ctrl</Kbd>
  <span>+</span>
  <Kbd>Shift</Kbd>
  <span>+</span>
  <Kbd>D</Kbd>
</KbdGroup>`,
      },
      {
        name: "kbd-button",
        title: "Inside buttons and hints",
        description:
          "Keys are not interactive, so they can sit inside a button. For symbol keys, hide the glyph and add the key name for screen readers.",
        code: `<Button variant="outline">
  Search
  <Kbd>/</Kbd>
</Button>

<Button>
  Save changes
  <KbdGroup>
    <Kbd className="border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground">
      <span aria-hidden="true">⌘</span>
      <span className="sr-only">Command</span>
    </Kbd>
    <Kbd className="border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground">
      S
    </Kbd>
  </KbdGroup>
</Button>

<p className="text-xs">
  <Kbd>Esc</Kbd> to close
</p>`,
      },
    ],
  },
  {
    category: "layout",
    item: uiItem({
      name: "aspect-ratio",
      title: "Aspect Ratio",
      description:
        "Holds its content at a fixed width-to-height ratio, so media reserves its space before it loads. Built on Radix AspectRatio.",
      dependencies: ["@radix-ui/react-aspect-ratio"],
    }),
    props: [
      {
        name: "ratio",
        type: "number",
        default: "1",
        description: "Width divided by height, e.g. `16 / 9` or `4 / 3`.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "Merge props onto the child element instead of rendering a <div>.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Applied to the box that holds the content. Add `overflow-hidden` with a radius to clip media to rounded corners.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description: "All native div attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "aspect-ratio-square",
        title: "Square",
        description: "A ratio of 1 keeps grid thumbnails square at any column width.",
        code: `<div className="grid grid-cols-3 gap-3">
  {covers.map((cover) => (
    <AspectRatio key={cover.title} ratio={1} className="overflow-hidden rounded-lg border">
      <img src={cover.src} alt={cover.title} className="size-full object-cover" />
    </AspectRatio>
  ))}
</div>`,
      },
      {
        name: "aspect-ratio-photo",
        title: "4 / 3",
        description:
          "The box reserves its height up front, so a placeholder and the loaded photo occupy the same space.",
        code: `<AspectRatio ratio={4 / 3} className="overflow-hidden rounded-lg border bg-muted">
  <img src="/golden-gate.jpg" alt="The Golden Gate Bridge at dusk" className="size-full object-cover" />
</AspectRatio>`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "carousel",
      title: "Carousel",
      description:
        "A swipeable strip of slides with previous/next buttons and dots, built on Embla Carousel. Keyboard, RTL, and vertical support, following the WAI-ARIA carousel pattern, with the new position announced after each move from the buttons, dots, or arrow keys.",
      dependencies: ["embla-carousel-react", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils", "@evaui/button"],
    }),
    props: [
      {
        name: "opts",
        type: "CarouselOptions",
        description:
          'Carousel: Embla options, e.g. `{ loop: true, align: "start", slidesToScroll: "auto" }`.',
      },
      {
        name: "plugins",
        type: "CarouselPlugin",
        description:
          "Carousel: an array of Embla plugins, e.g. autoplay. Autoplay needs a visible pause button and should stop on hover and focus (`stopOnMouseEnter`, `stopOnFocusIn`); moves it makes are not announced.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description:
          "Carousel: scroll axis. Vertical carousels need a fixed height on CarouselContent.",
      },
      {
        name: "setApi",
        type: "(api: CarouselApi) => void",
        description:
          "Carousel: receives the Embla API once the carousel is ready, to drive it from outside.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description:
          "Carousel: set to `rtl` for right-to-left layouts. Scrolling, arrow keys, and button positions mirror.",
      },
      {
        name: "aria-label",
        type: "string",
        description:
          'Carousel: names the region for assistive tech. CarouselItem: replaces the automatic "N of M" label.',
      },
      {
        name: "variant / size",
        type: "ButtonProps['variant'] / ButtonProps['size']",
        default: '"outline" / "icon"',
        description:
          "CarouselPrevious / CarouselNext: Button props. The buttons are marked aria-disabled at the ends, so they keep focus.",
      },
      {
        name: "useCarousel()",
        type: "() => { api, selectedIndex, scrollSnaps, canScrollPrev, canScrollNext, scrollPrev, scrollNext, scrollTo, … }",
        description:
          "Hook for custom controls inside a Carousel, such as a slide counter or thumbnails.",
      },
    ],
    examples: [
      {
        name: "carousel-multiple",
        title: "Multiple slides per view",
        description:
          "Set a basis on each item. Change the gap by overriding the start margin of the content and the start padding of the items together.",
        code: `<Carousel aria-label="Theme tokens" opts={{ align: "start", slidesToScroll: "auto" }}>
  <CarouselContent className="-ms-3">
    {swatches.map((swatch) => (
      <CarouselItem key={swatch.name} className="basis-1/2 ps-3 sm:basis-1/3">
        {swatch.name}
      </CarouselItem>
    ))}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>`,
      },
      {
        name: "carousel-vertical",
        title: "Vertical",
        description:
          "Give CarouselContent a height. The Up and Down arrow keys move between slides, and the buttons sit above and below.",
        code: `<Carousel orientation="vertical" aria-label="Changelog" opts={{ align: "start" }}>
  <CarouselContent className="-mt-3 h-52">
    {changelog.map((entry) => (
      <CarouselItem key={entry.date} className="basis-1/2 pt-3">
        {entry.text}
      </CarouselItem>
    ))}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>`,
      },
      {
        name: "carousel-dots",
        title: "With dots",
        description:
          "CarouselDots renders one button per snap point and marks the current one with aria-current. Combined with loop, the carousel wraps around.",
        code: `<Carousel aria-label="Tips for the first day" opts={{ loop: true }}>
  <CarouselContent>
    {tips.map((tip) => (
      <CarouselItem key={tip.title}>
        <h3>{tip.title}</h3>
        <p>{tip.text}</p>
      </CarouselItem>
    ))}
  </CarouselContent>
  <CarouselDots className="mt-3" />
</Carousel>`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "timeline",
      title: "Timeline",
      description:
        "A chronological list of events or steps with indicators and connecting lines, vertical or horizontal. Pure markup on an ordered list, with six indicator variants.",
      dependencies: ["class-variance-authority"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "orientation",
        type: '"vertical" | "horizontal"',
        default: '"vertical"',
        description:
          "Timeline: direction the entries flow in. Horizontal items share the width equally.",
      },
      {
        name: "variant",
        type: '"default" | "primary" | "success" | "warning" | "destructive" | "outline"',
        default: '"default"',
        description:
          "TimelineIndicator: color of the marker. Empty, it is a small dot; with an icon inside, it becomes a badge.",
      },
      {
        name: "aria-current",
        type: '"step"',
        description: "TimelineItem: marks the step that is in progress.",
      },
      {
        name: "dateTime",
        type: "string",
        description: "TimelineTime: the machine-readable date behind the visible text.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Every part. On TimelineConnector, a background class such as `bg-primary` marks the path already travelled.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLElement>",
        description:
          "Every part forwards the native attributes of its element (ol, li, span, div, time) and its ref.",
      },
    ],
    examples: [
      {
        name: "timeline-order",
        title: "Order tracking",
        description:
          "Completed, current, and upcoming steps. The state is repeated in visually hidden text, because indicators are hidden from assistive tech.",
        code: `<Timeline aria-label="Order status">
  <TimelineItem>
    <TimelineIndicator variant="primary">
      <CheckIcon />
    </TimelineIndicator>
    <TimelineConnector className="bg-primary" />
    <TimelineContent>
      <TimelineTitle>
        Order placed<span className="sr-only">: Completed</span>
      </TimelineTitle>
      <TimelineTime dateTime="2026-03-09T09:24">Mar 9, 9:24 AM</TimelineTime>
      <TimelineDescription>We received your order.</TimelineDescription>
    </TimelineContent>
  </TimelineItem>
  <TimelineItem aria-current="step">
    <TimelineIndicator variant="outline" className="border-2 border-primary text-primary">
      <span className="size-2 rounded-full bg-current" />
    </TimelineIndicator>
    <TimelineConnector />
    <TimelineContent>
      <TimelineTitle>
        Out for delivery<span className="sr-only">: In progress</span>
      </TimelineTitle>
      <TimelineDescription>The courier has 6 stops before yours.</TimelineDescription>
    </TimelineContent>
  </TimelineItem>
  <TimelineItem>
    <TimelineIndicator variant="outline" />
    <TimelineConnector />
    <TimelineContent>
      <TimelineTitle className="text-muted-foreground">Delivered</TimelineTitle>
    </TimelineContent>
  </TimelineItem>
</Timeline>`,
      },
      {
        name: "timeline-horizontal",
        title: "Horizontal",
        description:
          "Indicators without children render as dots. Give the list a minimum width inside a scrolling wrapper for small screens, and make the wrapper a focusable region so it scrolls from the keyboard too.",
        code: `<div role="region" aria-label="Release plan, scrollable" tabIndex={0} className="overflow-x-auto">
  <Timeline orientation="horizontal" className="min-w-md" aria-label="Release plan">
    {milestones.map((milestone) => (
      <TimelineItem key={milestone.title}>
        <TimelineIndicator variant={milestone.done ? "primary" : "outline"} />
        <TimelineConnector className={milestone.done ? "bg-primary" : undefined} />
        <TimelineContent>
          <TimelineTitle className="truncate">{milestone.title}</TimelineTitle>
          <TimelineTime dateTime={milestone.dateTime}>{milestone.date}</TimelineTime>
        </TimelineContent>
      </TimelineItem>
    ))}
  </Timeline>
</div>`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "empty",
      title: "Empty",
      description:
        "A placeholder for views with nothing to show: no results, no data, a first run. Pure markup with media, title, description, and action parts.",
      dependencies: ["@radix-ui/react-slot", "class-variance-authority"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "variant",
        type: '"default" | "icon"',
        default: '"default"',
        description:
          "EmptyMedia: `icon` puts a single icon on a muted tile; `default` leaves the media unstyled for illustrations or avatars.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "EmptyTitle: merge props onto the child element, e.g. an <h2> at the right level for the page.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Every part. On Empty, `border` reveals the dashed outline, and padding classes resize it.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description: "Every part forwards native div attributes and its ref.",
      },
    ],
    examples: [
      {
        name: "empty-search",
        title: "No results",
        description:
          "Offer a way out of a search that found nothing. A status region that is always on the page announces the result count.",
        code: `<p role="status" className="sr-only">
  {results.length === 0 ? "No results" : \`\${results.length} results\`}
</p>
{results.length === 0 ? (
  <Empty>
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <SearchIcon />
      </EmptyMedia>
      <EmptyTitle>No results for “{query}”</EmptyTitle>
      <EmptyDescription>Check the spelling, or try a broader term.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="outline" size="sm" onClick={clearSearch}>
        Clear search
      </Button>
    </EmptyContent>
  </Empty>
) : (
  <ResultList results={results} />
)}`,
      },
      {
        name: "empty-card",
        title: "Inside a card",
        description: "Add `border` to show the dashed outline, here inside a card section.",
        code: `<Card>
  <CardHeader>
    <CardTitle>Team members</CardTitle>
    <CardDescription>People with access to this workspace.</CardDescription>
  </CardHeader>
  <CardContent>
    <Empty className="border p-6 md:p-8">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <UsersIcon />
        </EmptyMedia>
        <EmptyTitle className="text-base">It is just you so far</EmptyTitle>
        <EmptyDescription>
          Invite teammates to review components and publish to the registry together.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">Invite teammates</Button>
      </EmptyContent>
    </Empty>
  </CardContent>
</Card>`,
      },
    ],
  },
];
