"use client";

import {
  ArrowUp02Icon,
  HelpCircleIcon,
  RecordIcon,
  Wallet02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { people, photo, scenes } from "@evaui/registry/demos/photos";
import {
  Sidebar,
  SidebarProvider,
  SidebarTrigger,
  defaultNavItems,
  findNavItem,
} from "@evaui/registry/ui/sidebar";
import {
  Sidebar as RailSidebar,
  type SidebarRailItem,
  defaultSidebarFooterItems,
  defaultSidebarItems,
} from "@evaui/registry/ui/sidebar-v2";

import { ArrowUpRight, X } from "@/components/icons";

/*
 * Sidebar demos. Each sidebar is shown exactly as its original standalone app
 * presents it — same shell, same background, same content — first as a still
 * inline preview, then full-size in a floating fullscreen modal so the real
 * layout behavior can be inspected.
 */

/* ─────────────────────── inline preview → fullscreen ────────────────────── */

function FullscreenFrame({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setOpen(false), []);

  // Escape closes; body scroll locks while the modal is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  return (
    <>
      {/* inline preview: the real demo, and the whole of it opens the fullscreen one */}
      <div className="group relative h-[26rem] w-full overflow-hidden rounded-2xl border border-border sm:h-[37rem]">
        {/* inert as well as aria-hidden: this copy holds real buttons that must stay out of the tab order. */}
        <div aria-hidden inert className="pointer-events-none h-full w-full select-none">
          {children}
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="absolute inset-0 z-10 flex items-end justify-end rounded-[inherit] p-4 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 font-medium text-foreground text-sm shadow-lg transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
            Try it fullscreen
            <ArrowUpRight className="size-4" />
          </span>
        </button>
      </div>

      {/* floating fullscreen modal — detached from every edge */}
      {open && mounted
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${title} fullscreen preview`}
              className="fixed inset-0 z-[100]"
            >
              <button
                type="button"
                aria-label="Close preview"
                onClick={close}
                className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-sm"
              />
              <div className="absolute inset-3 overflow-hidden rounded-3xl border border-border bg-background shadow-2xl sm:inset-6 lg:inset-10">
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={close}
                  className="absolute end-4 top-4 z-50 grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition-colors hover:bg-black/65 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="size-4" />
                </button>
                <div className="h-full w-full">{children}</div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}

/* ────────────── shell 1: collapsible sidebar (original app) ─────────────── */

const cardClasses =
  "rounded-[28px] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04),0_10px_30px_-12px_rgba(28,25,23,0.08)] dark:bg-[#232120] dark:shadow-none dark:ring-1 dark:ring-white/[0.06]";

interface Entry {
  title: string;
  detail: string;
  meta: string;
  image?: string;
}

/** What each page of the sidebar opens on, under the same ids as the nav items. */
const PAGES: Record<string, Entry[]> = {
  dashboard: [
    { title: "Refund Oakline", detail: "Field Recordings, bought twice", meta: "$24" },
    { title: "Answer Sofia Marín", detail: "About icons in client work", meta: "1h ago" },
    { title: "Price Mobile Templates", detail: "The last thing it needs", meta: "Draft" },
  ],
  "product-drafts": [
    {
      title: "Mobile Templates",
      detail: "Needs a price",
      meta: "Today",
      image: photo(scenes.duskLake, 44),
    },
    {
      title: "Desk Wallpapers",
      detail: "Needs a description",
      meta: "4 December",
      image: photo(scenes.marble, 44),
    },
  ],
  "product-released": [
    {
      title: "Radiant UI Kit",
      detail: "1,204 sold",
      meta: "$59",
      image: photo(scenes.sunsetWalk, 44),
    },
    { title: "Analytics Pro", detail: "862 sold", meta: "$89", image: photo(scenes.circuit, 44) },
    { title: "Icons Pack", detail: "3,410 sold", meta: "$19", image: photo(scenes.concrete, 44) },
    { title: "Field Recordings", detail: "517 sold", meta: "$24", image: photo(scenes.surf, 44) },
  ],
  "product-comments": [
    {
      title: people.sofia.name,
      detail: "Can I use the icons in client work?",
      meta: "1h ago",
      image: people.sofia.avatar,
    },
    {
      title: people.jonas.name,
      detail: "The dark charts saved my week.",
      meta: "5h ago",
      image: people.jonas.avatar,
    },
    {
      title: people.priya.name,
      detail: "Will there be a version for print?",
      meta: "Yesterday",
      image: people.priya.avatar,
    },
  ],
  "product-scheduled": [
    { title: "Icons Pack v2", detail: "Release, 420 more icons", meta: "Monday" },
    { title: "January letter", detail: "Email to 2,840 readers", meta: "Friday" },
    { title: "Radiant UI Kit 3", detail: "Release, calmer tables", meta: "5 January" },
    { title: "Winter sale", detail: "20% off everything", meta: "9 January" },
    { title: "Analytics Pro 2.4", detail: "Release, weekly reports", meta: "14 January" },
    { title: "Field Recordings 2", detail: "Release, nine more hours", meta: "20 January" },
    { title: "Winter sale ends", detail: "Prices go back", meta: "23 January" },
    { title: "February letter", detail: "Email to 2,840 readers", meta: "6 February" },
  ],
  "purchases-orders": [
    { title: "Harbor Studio", detail: "Radiant UI Kit", meta: "$59" },
    { title: "Nordlys AS", detail: "Analytics Pro", meta: "$89" },
    { title: "Kestrel Print", detail: "Icons Pack", meta: "$19" },
    { title: "Oakline", detail: "Field Recordings, twice", meta: "$48" },
    { title: "Meridian Rail", detail: "Analytics Pro", meta: "$89" },
  ],
  "purchases-refunds": [
    { title: "Oakline", detail: "Field Recordings, bought twice", meta: "$24" },
    { title: "Tom Becker", detail: "Icons Pack, the wrong format", meta: "$19" },
  ],
  wallet: [
    { title: "Next payout", detail: "To your bank on 1 January", meta: "$3,962" },
    { title: "Last payout", detail: "Arrived on 2 December", meta: "$4,180" },
    { title: "Fees this month", detail: "2.9% of your sales", meta: "$118" },
  ],
};

function PageCard({ title, entries }: { title: string; entries: Entry[] }) {
  return (
    <section className={`mt-8 p-6 lg:p-8 ${cardClasses}`}>
      <h2 className="font-semibold text-stone-900 text-xl tracking-tight lg:text-2xl dark:text-stone-100">
        {title}{" "}
        <span className="text-stone-500 tabular-nums dark:text-stone-400">{entries.length}</span>
      </h2>
      <ul className="mt-5 divide-y divide-stone-100 dark:divide-stone-800">
        {entries.map((entry) => (
          <li key={entry.title} className="flex items-center gap-3.5 py-3.5">
            {entry.image ? (
              <img
                src={entry.image}
                alt=""
                width={44}
                height={44}
                className="size-11 shrink-0 rounded-xl bg-stone-200 object-cover dark:bg-stone-800"
              />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-[15px] text-stone-900 dark:text-stone-100">
                {entry.title}
              </p>
              <p className="truncate text-sm text-stone-500 dark:text-stone-400">{entry.detail}</p>
            </div>
            <span className="font-medium text-sm text-stone-500 tabular-nums dark:text-stone-400">
              {entry.meta}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Sparkline() {
  return (
    <svg viewBox="0 0 190 76" className="h-[72px] w-[180px] overflow-visible" aria-hidden="true">
      <motion.path
        d="M2 60 C 20 60 28 66 42 65 C 56 64 60 42 74 31 C 83 24 90 23 100 21 C 113 18 119 9 132 11 C 145 13 149 30 161 37 C 170 42 180 39 188 35"
        fill="none"
        stroke="#059669"
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.3, delay: 0.35, ease: "easeInOut" }}
      />
    </svg>
  );
}

function OverviewCard() {
  return (
    <section className={`mt-8 p-6 lg:p-8 ${cardClasses}`}>
      <h2 className="font-semibold text-stone-900 text-xl tracking-tight lg:text-2xl dark:text-stone-100">
        Overview
      </h2>
      <div className="mt-6 grid size-14 place-items-center rounded-full bg-stone-100 dark:bg-stone-800">
        <HugeiconsIcon
          icon={Wallet02Icon}
          size={24}
          strokeWidth={1.5}
          className="text-stone-700 dark:text-stone-300"
        />
      </div>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-8">
        <div>
          <div className="flex items-center gap-1.5 font-medium text-[15px] text-stone-500 dark:text-stone-400">
            Earnings
            <HugeiconsIcon
              icon={HelpCircleIcon}
              size={16}
              strokeWidth={1.5}
              className="text-stone-500 dark:text-stone-400"
            />
          </div>
          <p className="mt-1 font-semibold text-[56px] text-stone-900 leading-none tracking-tight lg:text-[64px] dark:text-stone-50">
            $128k
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1 rounded-lg bg-emerald-600/10 px-2 py-1 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <HugeiconsIcon icon={ArrowUp02Icon} size={14} strokeWidth={2.25} />
              36.8%
            </span>
            <span className="font-medium text-stone-500 dark:text-stone-400">vs last year</span>
          </div>
        </div>
        <Sparkline />
      </div>
    </section>
  );
}

const activityItems = [
  {
    title: "Radiant UI Kit",
    detail: "New sale",
    meta: "+$59",
    time: "2m ago",
    dot: "bg-emerald-500",
  },
  {
    title: "Mobile Templates",
    detail: "Draft updated",
    meta: "",
    time: "26m ago",
    dot: "bg-orange-400",
  },
  {
    title: "Analytics Pro",
    detail: "New comment",
    meta: "",
    time: "1h ago",
    dot: "bg-stone-300 dark:bg-stone-600",
  },
  {
    title: "Icons Pack v2",
    detail: "Scheduled release",
    meta: "",
    time: "3h ago",
    dot: "bg-stone-300 dark:bg-stone-600",
  },
];

function ActivityCard() {
  return (
    <section className={`mt-6 p-6 lg:p-8 ${cardClasses}`}>
      <h2 className="font-semibold text-stone-900 text-xl tracking-tight lg:text-2xl dark:text-stone-100">
        Product <span className="text-stone-500 dark:text-stone-400">activity</span>
      </h2>
      <ul className="mt-5 divide-y divide-stone-100 dark:divide-stone-800">
        {activityItems.map((item) => (
          <li
            key={item.title}
            className="-mx-3 flex items-center gap-3.5 rounded-2xl px-3 py-3.5 transition-colors hover:bg-stone-50 dark:hover:bg-white/[0.03]"
          >
            <span className={`size-2 shrink-0 rounded-full ${item.dot}`} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-[15px] text-stone-900 dark:text-stone-100">
                {item.title}
              </p>
              <p className="truncate text-sm text-stone-500 dark:text-stone-400">{item.detail}</p>
            </div>
            {item.meta && (
              <span className="font-semibold text-emerald-700 text-sm dark:text-emerald-400">
                {item.meta}
              </span>
            )}
            <span className="font-medium text-sm text-stone-500 dark:text-stone-400">
              {item.time}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The collapsible sidebar exactly as its original standalone app frames it. */
export function SidebarAppShell({
  page = "product-dashboard",
  collapsed = false,
}: {
  page?: string;
  collapsed?: boolean;
}) {
  const [activeId, setActiveId] = useState(page);
  const entry = findNavItem(defaultNavItems, activeId);
  const dark = entry?.group?.label ?? entry?.item.label ?? "";
  const gray = entry?.group ? entry.item.label.toLowerCase() : "overview";

  return (
    <SidebarProvider defaultCollapsed={collapsed}>
      <div className="flex h-full w-full overflow-hidden bg-[#f0eeeb] text-stone-900 dark:bg-[#1b1917] dark:text-stone-100 [&_aside]:!static [&_aside]:!block [&_aside]:!h-full">
        <Sidebar
          activeId={activeId}
          defaultOpenGroups={[page.split("-")[0] ?? "product"]}
          onSelect={setActiveId}
          user={{ name: "Maya Chen", email: "maya@evaui.tech", avatarUrl: people.maya.avatar }}
        />
        <main className="flex h-full min-w-0 flex-1 flex-col">
          <header className="flex shrink-0 items-center gap-2 px-5 pt-6 lg:px-10 lg:pt-5">
            <SidebarTrigger className="-ml-2 lg:hidden" />
            <motion.h1
              key={activeId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="truncate font-semibold text-[28px] text-stone-900 tracking-tight lg:text-4xl dark:text-stone-100"
            >
              {dark} <span className="text-stone-500 dark:text-stone-400">{gray}</span>
            </motion.h1>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-16 lg:px-10">
            <div className="w-full max-w-2xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeId}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activeId === "product-dashboard" ? (
                    <>
                      <OverviewCard />
                      <ActivityCard />
                    </>
                  ) : (
                    <PageCard
                      title={
                        activeId === "dashboard" ? "Needs you today" : (entry?.item.label ?? "")
                      }
                      entries={PAGES[activeId] ?? []}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

/* ─────────────── shell 2: rail sidebar (original v2 app) ────────────────── */

interface Row {
  title: string;
  detail: string;
  value: string;
  tag?: string;
  image?: string;
  amount?: number;
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const DEALS: Row[] = [
  { title: "Kestrel Studio", detail: people.maya.name, tag: "Proposal", amount: 24_000 },
  { title: "Nordlys AS", detail: people.daniel.name, tag: "First call", amount: 8_400 },
  { title: "Halden Print", detail: people.amara.name, tag: "Contract", amount: 61_500 },
  { title: "Fjord & Sons", detail: people.maya.name, tag: "Proposal", amount: 17_200 },
  { title: "Oakline", detail: people.noah.name, tag: "Contract", amount: 39_900 },
].map((deal) => ({ ...deal, value: usd.format(deal.amount) }));

const TEAM: Row[] = [
  { person: people.maya, detail: "Design", value: "Oslo" },
  { person: people.daniel, detail: "Engineering", value: "Lagos" },
  { person: people.sofia, detail: "Product", value: "Madrid" },
  { person: people.noah, detail: "Engineering", value: "Berlin" },
  { person: people.amara, detail: "Sales", value: "London" },
  { person: people.lucas, detail: "Engineering", value: "Lyon" },
  { person: people.priya, detail: "Research", value: "Pune" },
  { person: people.jonas, detail: "Engineering", value: "Bergen" },
  { person: people.elena, detail: "Support", value: "Sofia" },
  { person: people.clara, detail: "Marketing", value: "Prague" },
  { person: people.tom, detail: "Finance", value: "Hamburg" },
  { person: people.lena, detail: "People", value: "Vienna" },
].map(({ person, ...row }) => ({ ...row, title: person.name, image: person.avatar }));

const MESSAGES: Row[] = [
  "The signed contract is attached.",
  "Can we move the call to 14:00?",
  "New prices for spring, please check.",
  "Two typos on the order page.",
  "Lunch on Thursday?",
  "The printer sent new samples.",
  "Your invoice was paid.",
  "Photos from the offsite.",
  "Who has the key to room 4?",
  "The ferry is cancelled tomorrow.",
  "Notes from the interview.",
  "Welcome Lena, who starts on Monday.",
].map((detail, index) => ({
  title: TEAM[index]?.title ?? "",
  image: TEAM[index]?.image,
  detail,
  value: index < 4 ? `${index + 1}h ago` : index < 8 ? "Yesterday" : "Monday",
}));

const DOCUMENTS: Row[] = [
  { title: "Q3 Pipeline Review", detail: people.daniel.name, value: "Today" },
  { title: "Onboarding Flow", detail: people.sofia.name, value: "Today" },
  { title: "Brand Refresh", detail: people.maya.name, value: "Yesterday" },
  { title: "Contract, Halden Print", detail: people.amara.name, value: "Yesterday" },
  { title: "Price list, spring", detail: people.tom.name, value: "Monday" },
  { title: "Interview questions", detail: people.priya.name, value: "Monday" },
  { title: "Incident on 3 December", detail: people.jonas.name, value: "9 December" },
  { title: "Holiday calendar", detail: people.lena.name, value: "2 December" },
];

const REPORTS: Row[] = [
  { title: "New business", detail: "Signed this quarter", value: usd.format(148_300) },
  { title: "Renewals", detail: "46 of 49 customers stayed", value: "94%" },
  { title: "Time to close", detail: "From first call to contract", value: "23 days" },
  { title: "First reply", detail: "Median, working hours", value: "38 min" },
  { title: "Calls held", detail: "This month", value: "112" },
  { title: "Proposals sent", detail: "This month", value: "31" },
  { title: "Won against a competitor", detail: "Last 90 days", value: "17" },
  { title: "Customers who left", detail: "Last 90 days", value: "3" },
];

/** The pages that hold a list, and what one thing in it is called. */
const LISTS: Record<string, { rows: Row[]; noun: string }> = {
  home: { rows: DOCUMENTS, noun: "document" },
  insights: { rows: REPORTS, noun: "report" },
  opportunities: { rows: DEALS, noun: "deal" },
  workspace: { rows: TEAM, noun: "person" },
  inbox: { rows: MESSAGES, noun: "message" },
  documents: { rows: DOCUMENTS, noun: "document" },
  members: { rows: TEAM, noun: "person" },
  integrations: {
    noun: "integration",
    rows: [
      { title: "Calendar", detail: "Calls appear on their own", value: "On" },
      { title: "Mailbox", detail: "Replies are filed by deal", value: "On" },
      { title: "Accounting", detail: "Invoices are sent on signing", value: "On" },
      { title: "Chat", detail: "Asks you to sign in again", value: "Off" },
    ],
  },
};

/** The pages that are read, not counted. */
const NOTES: Record<string, string[]> = {
  overview: [
    "Two deals moved since yesterday. Halden Print is with their lawyers, and Kestrel Studio asked for a shorter contract.",
    "Nothing is late. The next call is with Nordlys AS at 14:00.",
  ],
  "q3-pipeline": [
    "We signed 14 of the 31 deals we opened, one more than last quarter, and the average deal grew by a fifth.",
    "Most of what we lost, we lost in the first week. Calling back on the same day is the change to try first.",
  ],
  onboarding: [
    "Six of ten new customers stop at the import step. They have the file, but not in the format we ask for.",
    "The next version takes any spreadsheet and asks about the columns it does not recognize.",
  ],
  "brand-refresh": [
    "Same name, same color, fewer rules. The logo keeps its shape and loses the outline.",
    "Print starts using it in February, once the current stock of envelopes runs out.",
  ],
  trends: [
    "Deals that start with a call close eleven days sooner than deals that start with a form.",
    "The gap has grown every month since June, and it is widest for small teams.",
  ],
  general: [
    "The workspace is named Harbor and its week starts on Monday. Amounts are shown in US dollars.",
    "Only owners can change these. You are one of two.",
  ],
  notifications: [
    "You get an email when a deal changes hands, and a summary every Friday at 16:00.",
    "Everything else stays here until you look.",
  ],
  billing: [
    "Twelve seats on the yearly plan, renewed on 1 March.",
    "Invoices go to Tom Becker, who can also change the card.",
  ],
};

const plural = (count: number, noun: string) =>
  `${count} ${count === 1 ? noun : noun === "person" ? "people" : `${noun}s`}`;

const STAGE_TONES: Record<string, string> = {
  "First call": "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  Proposal: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Contract: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
};

/** The rail + panel sidebar exactly as its original standalone app frames it. */
export function SidebarV2AppShell({
  railId: startRail = "opportunities",
  itemId: startItem = "all",
}: {
  railId?: string;
  itemId?: string;
}) {
  const [items, setItems] = useState<SidebarRailItem[]>(defaultSidebarItems);
  const [selection, setSelection] = useState({ railId: startRail, itemId: startItem });

  const allRailItems = [...items, ...defaultSidebarFooterItems];
  const activeRail = allRailItems.find((rail) => rail.id === selection.railId);
  const activeItem = activeRail?.panel?.sections
    .flatMap((section) => section.items)
    .find((item) => item.id === selection.itemId);

  const note = NOTES[selection.itemId];
  const list = LISTS[selection.itemId] ?? LISTS[selection.railId];
  // As many rows as the number beside the selected item promises, if there are that many.
  const count = activeItem?.count ?? 0;
  const rows = note ? [] : (list?.rows.slice(0, count) ?? []);
  const total = rows.reduce((sum, row) => sum + (row.amount ?? 0), 0);

  const handleRailSelect = (railId: string) => {
    const rail = allRailItems.find((item) => item.id === railId);
    const firstItem = rail?.panel?.sections[0]?.items[0];
    setSelection((prev) =>
      prev.railId === railId ? prev : { railId, itemId: firstItem ? firstItem.id : "" }
    );
  };

  const handleAddClick = (railId: string, sectionId: string) => {
    setItems((prev) =>
      prev.map((rail) => {
        if (rail.id !== railId || !rail.panel) return rail;
        return {
          ...rail,
          panel: {
            ...rail.panel,
            sections: rail.panel.sections.map((section) => {
              if (section.id !== sectionId) return section;
              const noun = section.addLabel?.replace(/^Add\s+/i, "") ?? "Item";
              const label = `${noun} ${section.items.length + 1}`;
              return {
                ...section,
                items: [
                  ...section.items,
                  {
                    id: `${sectionId}-${Date.now()}`,
                    label,
                    icon: <HugeiconsIcon icon={RecordIcon} strokeWidth={1.8} />,
                    count: 0,
                  },
                ],
              };
            }),
          },
        };
      })
    );
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-white dark:bg-neutral-950 [&>div:first-child]:!flex">
      <RailSidebar
        items={items}
        footerItems={defaultSidebarFooterItems}
        defaultRailId={startRail}
        defaultItemId={startItem}
        showThemeToggle={false}
        showMobileTrigger={false}
        onRailSelect={handleRailSelect}
        onItemSelect={(railId, itemId) => setSelection({ railId, itemId })}
        onAddClick={handleAddClick}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-neutral-900/8 border-b pr-4 pl-6 sm:pr-6 dark:border-white/8">
          <span className="font-medium text-neutral-400 text-sm dark:text-neutral-500">
            {activeRail?.label ?? "—"}
          </span>
          {activeItem && (
            <>
              <span className="text-neutral-300 dark:text-neutral-600">/</span>
              <span className="font-semibold text-neutral-900 text-sm dark:text-neutral-100">
                {activeItem.label}
              </span>
            </>
          )}
          <img
            src={people.maya.avatar}
            alt=""
            width={28}
            height={28}
            className="ml-auto size-7 rounded-full bg-neutral-200 object-cover dark:bg-neutral-700"
          />
        </header>
        <motion.div
          key={`${selection.railId}-${selection.itemId}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex-1 overflow-y-auto p-4 sm:p-6"
        >
          <h2 className="font-semibold text-2xl text-neutral-900 tracking-tight dark:text-neutral-100">
            {activeItem?.label ?? activeRail?.label}
          </h2>
          {note ? (
            <div className="mt-4 max-w-prose space-y-4 text-pretty text-neutral-600 leading-relaxed dark:text-neutral-300">
              {note.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <>
              <p className="mt-1 text-neutral-500 text-sm dark:text-neutral-400">
                {count > 0 && list ? plural(count, list.noun) : "Nothing here yet"}
                {total > 0 ? `, ${usd.format(total)} in total` : null}
              </p>
              <ul className="mt-6 text-sm">
                {rows.map((row) => (
                  <li
                    key={row.title}
                    className="flex items-center gap-4 border-neutral-900/8 border-t py-3.5 dark:border-white/8"
                  >
                    {row.image ? (
                      <img
                        src={row.image}
                        alt=""
                        width={36}
                        height={36}
                        className="size-9 shrink-0 rounded-full bg-neutral-200 object-cover dark:bg-neutral-700"
                      />
                    ) : null}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-neutral-900 dark:text-neutral-100">
                        {row.title}
                      </span>
                      <span className="block truncate text-neutral-500 dark:text-neutral-400">
                        {row.detail}
                      </span>
                    </span>
                    {row.tag ? (
                      <span
                        className={`rounded-full px-2.5 py-1 font-medium text-xs max-sm:hidden ${STAGE_TONES[row.tag]}`}
                      >
                        {row.tag}
                      </span>
                    ) : null}
                    <span
                      className={
                        row.amount
                          ? "w-20 text-right font-medium text-neutral-900 tabular-nums dark:text-neutral-100"
                          : "text-neutral-500 tabular-nums dark:text-neutral-400"
                      }
                    >
                      {row.value}
                    </span>
                  </li>
                ))}
              </ul>
              {count > rows.length ? (
                <p className="border-neutral-900/8 border-t pt-4 text-neutral-500 text-sm dark:border-white/8 dark:text-neutral-400">
                  And {count - rows.length} older
                </p>
              ) : null}
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}

/* ──────────────────────────────── exports ───────────────────────────────── */

export function SidebarDemo() {
  return (
    <FullscreenFrame title="Sidebar">
      <SidebarAppShell />
    </FullscreenFrame>
  );
}

export function SidebarRailDemo() {
  return (
    <FullscreenFrame title="Sidebar as a rail">
      <SidebarAppShell collapsed page="purchases-orders" />
    </FullscreenFrame>
  );
}

export function SidebarV2Demo() {
  return (
    <FullscreenFrame title="Rail Sidebar">
      <SidebarV2AppShell />
    </FullscreenFrame>
  );
}

export function SidebarV2InboxDemo() {
  return (
    <FullscreenFrame title="Rail Sidebar on the inbox">
      <SidebarV2AppShell railId="home" itemId="inbox" />
    </FullscreenFrame>
  );
}
