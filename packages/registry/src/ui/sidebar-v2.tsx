"use client";

import {
  AnalyticsUpIcon,
  ArchiveIcon,
  Briefcase01Icon,
  Cancel01Icon,
  ChartLineData01Icon,
  CheckmarkCircle02Icon,
  ComputerIcon,
  CreditCardIcon,
  DashboardSpeed02Icon,
  DashedLineCircleIcon,
  File01Icon,
  Home01Icon,
  InboxIcon,
  Layers01Icon,
  MagicWand01Icon,
  Megaphone01Icon,
  Menu01Icon,
  Moon02Icon,
  Notification03Icon,
  PercentCircleIcon,
  PlusSignIcon,
  PuzzleIcon,
  RecordIcon,
  Settings01Icon,
  Settings02Icon,
  SidebarLeftIcon,
  StarIcon,
  Sun03Icon,
  Target02Icon,
  TaskDone01Icon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AnimatePresence,
  MotionConfig,
  type Transition,
  type Variants,
  motion,
  useReducedMotion,
} from "motion/react";
import * as React from "react";

import { cn } from "@/lib/utils";

export type Theme = "light" | "dark" | "system";

const THEME_STORAGE_KEY = "sidebar-theme";

type ThemeContextValue = {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

export function ThemeScript() {
  const script = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}")||"light";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;
  // biome-ignore lint/security/noDangerouslySetInnerHtml: a static inline script that sets the theme class before first paint.
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
}) {
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme);
  const [resolvedTheme, setResolvedTheme] = React.useState<"light" | "dark">(
    defaultTheme === "dark" ? "dark" : "light"
  );

  React.useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") {
      setThemeState(stored);
    }
  }, []);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      setResolvedTheme(dark ? "dark" : "light");
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  const setTheme = React.useCallback((next: Theme) => {
    localStorage.setItem(THEME_STORAGE_KEY, next);
    setThemeState(next);
  }, []);

  const value = React.useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export interface SidebarPanelItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export interface SidebarPanelSection {
  id: string;
  label?: string;
  addLabel?: string;
  items: SidebarPanelItem[];
}

export interface SidebarPanelData {
  title: string;
  sections: SidebarPanelSection[];
}

export interface SidebarRailItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  panel?: SidebarPanelData;
}

export interface SidebarProps {
  items?: SidebarRailItem[];
  footerItems?: SidebarRailItem[];
  logo?: React.ReactNode;
  defaultRailId?: string;
  defaultItemId?: string;
  showThemeToggle?: boolean;
  collapsible?: boolean;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  showMobileTrigger?: boolean;
  onRailSelect?: (railId: string) => void;
  onItemSelect?: (railId: string, itemId: string) => void;
  onAddClick?: (railId: string, sectionId: string) => void;
  className?: string;
}

/* ----------------------------------------------------------------------------
 * Default (demo) data — mirrors the reference design
 * ------------------------------------------------------------------------- */

function icon(source: typeof Home01Icon) {
  return <HugeiconsIcon icon={source} strokeWidth={1.8} />;
}

export const defaultSidebarItems: SidebarRailItem[] = [
  {
    id: "home",
    label: "Home",
    icon: icon(Home01Icon),
    panel: {
      title: "Home",
      sections: [
        {
          id: "views",
          items: [
            { id: "overview", label: "Overview", icon: icon(DashboardSpeed02Icon) },
            { id: "inbox", label: "Inbox", icon: icon(InboxIcon), count: 12 },
            { id: "starred", label: "Starred", icon: icon(StarIcon), count: 3 },
          ],
        },
        {
          id: "recent",
          label: "Recent",
          items: [
            { id: "q3-pipeline", label: "Q3 Pipeline Review", icon: icon(File01Icon) },
            { id: "onboarding", label: "Onboarding Flow", icon: icon(File01Icon) },
            { id: "brand-refresh", label: "Brand Refresh", icon: icon(File01Icon) },
          ],
        },
      ],
    },
  },
  {
    id: "insights",
    label: "Insights",
    icon: icon(AnalyticsUpIcon),
    panel: {
      title: "Insights",
      sections: [
        {
          id: "views",
          items: [
            { id: "reports", label: "Reports", icon: icon(ChartLineData01Icon), count: 8 },
            { id: "trends", label: "Trends", icon: icon(AnalyticsUpIcon) },
          ],
        },
        {
          id: "dashboards",
          label: "Dashboards",
          addLabel: "Add Dashboard",
          items: [
            { id: "revenue", label: "Revenue", icon: icon(PercentCircleIcon), count: 2 },
            { id: "pipeline", label: "Pipeline", icon: icon(Layers01Icon), count: 5 },
            { id: "retention", label: "Retention", icon: icon(UserMultipleIcon), count: 1 },
          ],
        },
      ],
    },
  },
  {
    id: "opportunities",
    label: "Opportunities",
    icon: icon(Target02Icon),
    panel: {
      title: "Opportunities",
      sections: [
        {
          id: "views",
          items: [
            { id: "all", label: "All", icon: icon(TaskDone01Icon), count: 4 },
            { id: "archived", label: "Archived", icon: icon(ArchiveIcon), count: 0 },
          ],
        },
        {
          id: "status",
          label: "Status",
          addLabel: "Add Status",
          items: [
            { id: "new", label: "New", icon: icon(RecordIcon), count: 5 },
            { id: "open", label: "Open", icon: icon(DashedLineCircleIcon), count: 2 },
            { id: "solved", label: "Solved", icon: icon(CheckmarkCircle02Icon), count: 1 },
          ],
        },
        {
          id: "group",
          label: "Group",
          addLabel: "Add Group",
          items: [
            { id: "marketing", label: "Marketing", icon: icon(Megaphone01Icon), count: 3 },
            { id: "sales", label: "Sales", icon: icon(PercentCircleIcon), count: 1 },
            { id: "design", label: "Design", icon: icon(MagicWand01Icon), count: 4 },
          ],
        },
      ],
    },
  },
  {
    id: "workspace",
    label: "Workspace",
    icon: icon(Briefcase01Icon),
    panel: {
      title: "Workspace",
      sections: [
        {
          id: "views",
          items: [
            { id: "inbox", label: "Inbox", icon: icon(InboxIcon), count: 6 },
            { id: "documents", label: "Documents", icon: icon(File01Icon), count: 24 },
          ],
        },
        {
          id: "teams",
          label: "Teams",
          addLabel: "Add Team",
          items: [
            { id: "engineering", label: "Engineering", icon: icon(PuzzleIcon), count: 9 },
            { id: "product", label: "Product", icon: icon(Layers01Icon), count: 4 },
            { id: "people", label: "People", icon: icon(UserMultipleIcon), count: 7 },
          ],
        },
      ],
    },
  },
];

export const defaultSidebarFooterItems: SidebarRailItem[] = [
  {
    id: "settings",
    label: "Settings",
    icon: icon(Settings01Icon),
    panel: {
      title: "Settings",
      sections: [
        {
          id: "workspace-settings",
          items: [
            { id: "general", label: "General", icon: icon(Settings02Icon) },
            { id: "notifications", label: "Notifications", icon: icon(Notification03Icon) },
            { id: "members", label: "Members", icon: icon(UserMultipleIcon), count: 12 },
            { id: "billing", label: "Billing", icon: icon(CreditCardIcon) },
            { id: "integrations", label: "Integrations", icon: icon(PuzzleIcon), count: 4 },
          ],
        },
      ],
    },
  },
];

export function SidebarLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
      <path d="M3 3h8.4v8.4H3z" />
      <path d="M12.6 11.4V3l8.4 8.4z" />
      <path d="M11.4 12.6V21L3 12.6z" />
      <path d="M12.6 12.6H21V21h-8.4z" />
    </svg>
  );
}

/* ----------------------------------------------------------------------------
 * Motion, colors and focus
 * ------------------------------------------------------------------------- */

/** Bounce-free springs: small swaps, and the panel/drawer slide. */
const springSnappy: Transition = { type: "spring", duration: 0.3, bounce: 0 };
const springPanel: Transition = { type: "spring", duration: 0.45, bounce: 0 };
const instant: Transition = { duration: 0 };

const panelSwap: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.02 } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15, ease: "easeOut" } },
};

const panelEntry: Variants = {
  hidden: { opacity: 0, y: 10, filter: "blur(2px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: springSnappy },
};

/** Reduced motion: MotionConfig already drops `y`; this drops the blur too. */
const panelEntryReduced: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.15, ease: "easeOut" } },
};

function usePanelEntry() {
  return useReducedMotion() ? panelEntryReduced : panelEntry;
}

const PANEL_WIDTH = 260;

const PANEL_CLAMP = "max-w-[calc(100dvw-120px)]";

/**
 * The rail stays dark in both themes: ink on a light page, the page color on
 * a dark one. Everything on it reads these two variables.
 */
const RAIL_COLORS =
  "[--sidebar-rail:var(--foreground)] [--sidebar-rail-fg:var(--background)] dark:[--sidebar-rail:var(--background)] dark:[--sidebar-rail-fg:var(--foreground)]";

/** Rail controls: a solid ring offset from the button, in the rail's color. */
const RAIL_FOCUS =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-(color:--sidebar-rail) focus-visible:ring-offset-2";

/** Panel rows: an inset outline, which stays visible above the selection pill. */
const ROW_FOCUS =
  "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2";

/** Tailwind's `md` breakpoint, where the static sidebar replaces the drawer. */
const DESKTOP_QUERY = "(min-width: 48rem)";

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

function useMediaQuery(query: string) {
  const [matches, setMatches] = React.useState(false);
  React.useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/**
 * Rail tooltip, shown on hover (after a short delay) and on keyboard focus.
 * The button already carries the same name, so it is hidden from screen readers.
 */
function Tooltip({ label }: { label: string }) {
  return (
    <span
      aria-hidden="true"
      className="-translate-y-1/2 pointer-events-none absolute start-full top-1/2 z-50 ms-3 whitespace-nowrap rounded-md bg-foreground px-2 py-1 font-medium text-background text-xs opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-hover:delay-300 group-focus-visible:opacity-100"
    >
      {label}
    </span>
  );
}

function RailButton({
  label,
  active,
  pillLayoutId,
  onClick,
  children,
}: {
  label: string;
  /** the rail item whose panel is showing */
  active?: boolean;
  pillLayoutId?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-current={active ? "true" : undefined}
      className={cn(
        "group relative flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-200",
        RAIL_FOCUS,
        active
          ? "text-(--sidebar-rail-fg)"
          : "text-(--sidebar-rail-fg)/60 hover:text-(--sidebar-rail-fg)"
      )}
    >
      {active && pillLayoutId && (
        <motion.span
          aria-hidden="true"
          layoutId={pillLayoutId}
          transition={springSnappy}
          className="absolute inset-0 rounded-xl bg-(--sidebar-rail-fg)/12 ring-(--sidebar-rail-fg)/5 ring-1"
        />
      )}
      <span className="relative z-10 transition-transform duration-150 ease-out group-active:scale-90 [&_svg]:size-5">
        {children}
      </span>
      <Tooltip label={label} />
    </button>
  );
}

function CountBadge({ value, emphasized }: { value: number; emphasized: boolean }) {
  return (
    <span
      className={cn(
        "relative z-10 min-w-4 overflow-hidden text-end text-xs tabular-nums transition-colors duration-200",
        emphasized ? "text-foreground" : "text-muted-foreground"
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          className="inline-block"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={springSnappy}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function PanelItemButton({
  item,
  selected,
  pillLayoutId,
  onClick,
}: {
  item: SidebarPanelItem;
  selected: boolean;
  pillLayoutId: string;
  onClick: () => void;
}) {
  const entry = usePanelEntry();
  return (
    <motion.button
      type="button"
      layout
      variants={entry}
      onClick={onClick}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "group relative flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 font-medium text-sm transition-colors duration-150",
        ROW_FOCUS,
        selected
          ? "text-foreground"
          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
      )}
    >
      {selected && (
        <motion.span
          aria-hidden="true"
          layoutId={pillLayoutId}
          transition={springSnappy}
          className="absolute inset-0 rounded-lg bg-foreground/8"
        />
      )}
      {item.icon && (
        <span
          aria-hidden="true"
          className={cn(
            "relative z-10 shrink-0 transition-colors duration-150 [&_svg]:size-4",
            selected ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
          )}
        >
          {item.icon}
        </span>
      )}
      <span className="relative z-10 min-w-0 flex-1 truncate text-start">{item.label}</span>
      {typeof item.count === "number" && <CountBadge value={item.count} emphasized={selected} />}
    </motion.button>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  const entry = usePanelEntry();
  return (
    <motion.button
      type="button"
      layout
      variants={entry}
      onClick={onClick}
      className={cn(
        "group flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 font-medium text-muted-foreground text-sm transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground",
        ROW_FOCUS
      )}
    >
      <span
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 ease-out motion-safe:group-hover:rotate-90 [&_svg]:size-4"
      >
        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
      </span>
      <span className="truncate">{label}</span>
    </motion.button>
  );
}

function ThemeToggle() {
  const ctx = React.useContext(ThemeContext);
  const reduceMotion = useReducedMotion();
  if (!ctx) return null;
  const { theme, setTheme } = ctx;

  const next: Theme = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const source = theme === "light" ? Sun03Icon : theme === "dark" ? Moon02Icon : ComputerIcon;
  // The icon swap cross-fades with a scale and blur; with reduced motion it
  // only fades.
  const hidden = reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.25, filter: "blur(4px)" };
  const shown = reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, filter: "blur(0px)" };

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${theme}. Switch to ${next}.`}
      className={cn(
        "group relative flex size-11 shrink-0 items-center justify-center rounded-xl text-(--sidebar-rail-fg)/60 transition-colors duration-200 hover:text-(--sidebar-rail-fg)",
        RAIL_FOCUS
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={theme}
          aria-hidden="true"
          initial={hidden}
          animate={shown}
          exit={hidden}
          transition={reduceMotion ? { duration: 0.15 } : springSnappy}
          className="relative z-10 flex [&_svg]:size-5"
        >
          <HugeiconsIcon icon={source} strokeWidth={1.8} />
        </motion.span>
      </AnimatePresence>
      <Tooltip label={`Theme: ${theme}`} />
    </button>
  );
}

interface SidebarCoreProps {
  variant: "static" | "drawer";
  layoutScope: string;
  items: SidebarRailItem[];
  footerItems: SidebarRailItem[];
  logo: React.ReactNode;
  activeRail?: SidebarRailItem;
  selectedItemId?: string;
  collapsed: boolean;
  collapsible: boolean;
  showThemeToggle: boolean;
  onRailClick: (railId: string) => void;
  onItemClick: (railId: string, itemId: string) => void;
  onAddClick?: (railId: string, sectionId: string) => void;
  onToggleCollapse: () => void;
}

function SidebarCore({
  variant,
  layoutScope,
  items,
  footerItems,
  logo,
  activeRail,
  selectedItemId,
  collapsed,
  collapsible,
  showThemeToggle,
  onRailClick,
  onItemClick,
  onAddClick,
  onToggleCollapse,
}: SidebarCoreProps) {
  const panel = activeRail?.panel;
  const panelOpen = Boolean(panel) && (variant === "drawer" || !collapsed);
  const reduceMotion = useReducedMotion();
  const entry = usePanelEntry();
  const titleId = `${layoutScope}-panel-title`;

  return (
    <div className={cn("flex h-full min-h-0 text-sm", RAIL_COLORS)}>
      <nav
        aria-label="Primary"
        className="relative z-10 flex w-16 shrink-0 flex-col items-center bg-(--sidebar-rail) py-4 text-(--sidebar-rail-fg)"
      >
        <div className="flex h-11 shrink-0 items-center justify-center">{logo}</div>

        <div
          className={cn(
            "min-h-0 w-full flex-1",
            variant === "drawer" && "overflow-y-auto overscroll-contain"
          )}
        >
          <div className="flex min-h-full flex-col items-center justify-center gap-1.5 py-2">
            {items.map((item) => (
              <RailButton
                key={item.id}
                label={item.label}
                active={item.id === activeRail?.id}
                pillLayoutId={`${layoutScope}-rail-pill`}
                onClick={() => onRailClick(item.id)}
              >
                {item.icon}
              </RailButton>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-center gap-1.5">
          {footerItems.map((item) => (
            <RailButton
              key={item.id}
              label={item.label}
              active={item.id === activeRail?.id}
              pillLayoutId={`${layoutScope}-rail-pill`}
              onClick={() => onRailClick(item.id)}
            >
              {item.icon}
            </RailButton>
          ))}
          {variant === "static" && collapsible && Boolean(panel) && (
            <RailButton
              label={collapsed ? "Expand panel" : "Collapse panel"}
              onClick={onToggleCollapse}
            >
              <motion.span
                animate={{ scaleX: collapsed ? -1 : 1 }}
                transition={springSnappy}
                className="flex [&_svg]:size-5"
              >
                <HugeiconsIcon icon={SidebarLeftIcon} strokeWidth={1.8} />
              </motion.span>
            </RailButton>
          )}
          {showThemeToggle && <ThemeToggle />}
        </div>
      </nav>

      {/* A closed panel is inert, so its rows leave the tab order. */}
      <motion.div
        initial={false}
        animate={{ width: panelOpen ? PANEL_WIDTH : 0 }}
        transition={reduceMotion ? instant : springPanel}
        inert={!panelOpen}
        className={cn("relative h-full overflow-hidden bg-muted", PANEL_CLAMP)}
      >
        <motion.div
          initial={false}
          animate={{ opacity: panelOpen ? 1 : 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          style={{ width: PANEL_WIDTH }}
          className={cn("flex h-full flex-col border-border border-e", PANEL_CLAMP)}
        >
          <AnimatePresence mode="wait" initial={false}>
            {panel && activeRail && (
              <motion.nav
                key={activeRail.id}
                aria-labelledby={titleId}
                variants={panelSwap}
                initial="hidden"
                animate="show"
                exit="exit"
                className="flex h-full min-h-0 flex-col px-3 pt-6 pb-4"
              >
                <motion.h2
                  id={titleId}
                  variants={entry}
                  className="px-2.5 pb-4 font-semibold text-[15px] text-foreground tracking-tight"
                >
                  {panel.title}
                </motion.h2>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                  {panel.sections.map((section, index) => {
                    const labelId = section.label
                      ? `${layoutScope}-${activeRail.id}-${section.id}-label`
                      : undefined;
                    return (
                      <React.Fragment key={section.id}>
                        {index > 0 && (
                          <motion.div
                            aria-hidden="true"
                            variants={entry}
                            className="mx-2.5 my-3 h-px bg-border"
                          />
                        )}
                        {section.label && (
                          <motion.p
                            id={labelId}
                            variants={entry}
                            className="px-2.5 pt-1 pb-1.5 font-medium text-muted-foreground text-xs"
                          >
                            {section.label}
                          </motion.p>
                        )}
                        <div
                          role={labelId ? "group" : undefined}
                          aria-labelledby={labelId}
                          className="flex flex-col gap-0.5"
                        >
                          {section.items.map((item) => (
                            <PanelItemButton
                              key={item.id}
                              item={item}
                              selected={item.id === selectedItemId}
                              pillLayoutId={`${layoutScope}-panel-pill-${activeRail.id}`}
                              onClick={() => onItemClick(activeRail.id, item.id)}
                            />
                          ))}
                          {section.addLabel && (
                            <AddButton
                              label={section.addLabel}
                              onClick={() => onAddClick?.(activeRail.id, section.id)}
                            />
                          )}
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * A two-column navigation: a dark icon rail plus a panel that swaps its
 * sections per rail item. From `md` up it is static (the panel collapses to
 * the rail on tablets); below `md` it becomes a drawer opened by a floating
 * menu button.
 *
 * The drawer is a modal dialog: focus moves into it, Tab stays inside, and
 * Escape, the backdrop or picking an item closes it and returns focus to
 * where it was. The selected panel item has `aria-current="page"`. With
 * reduced motion, the panel and drawer change without sliding.
 */
export const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(function Sidebar(
  {
    items = defaultSidebarItems,
    footerItems = defaultSidebarFooterItems,
    logo = <SidebarLogo />,
    defaultRailId,
    defaultItemId,
    showThemeToggle = true,
    collapsible = true,
    mobileOpen: mobileOpenProp,
    onMobileOpenChange,
    showMobileTrigger = true,
    onRailSelect,
    onItemSelect,
    onAddClick,
    className,
  },
  ref
) {
  const uid = React.useId();
  const drawerId = `${uid}-drawer`;
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const allRailItems = React.useMemo(() => [...items, ...footerItems], [items, footerItems]);

  const initialRailId =
    defaultRailId ?? allRailItems.find((item) => item.panel)?.id ?? items[0]?.id;

  const [activeRailId, setActiveRailId] = React.useState<string | undefined>(initialRailId);
  const [selection, setSelection] = React.useState<Record<string, string>>(() =>
    initialRailId && defaultItemId ? { [initialRailId]: defaultItemId } : {}
  );
  const [collapsed, setCollapsed] = React.useState(false);

  const [mobileOpenState, setMobileOpenState] = React.useState(false);
  const mobileOpen = mobileOpenProp ?? mobileOpenState;
  const setMobileOpen = React.useCallback(
    (open: boolean) => {
      setMobileOpenState(open);
      onMobileOpenChange?.(open);
    },
    [onMobileOpenChange]
  );

  const isTablet = useMediaQuery("(min-width: 768px) and (max-width: 1023px)");
  React.useEffect(() => {
    setCollapsed(isTablet);
  }, [isTablet]);

  // The drawer is mobile-only: widening past `md` closes it, which also
  // releases the scroll lock and the focus trap.
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  React.useEffect(() => {
    if (isDesktop && mobileOpen) setMobileOpen(false);
  }, [isDesktop, mobileOpen, setMobileOpen]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, setMobileOpen]);

  // Move focus into the drawer when it opens and hand it back on close.
  React.useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    drawerRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
    return () => {
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  /** Keep Tab and Shift+Tab cycling inside the open drawer. */
  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const focusables = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)
    ).filter((el) => el.getClientRects().length > 0 && !el.closest("[inert]"));
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const activeRail = allRailItems.find((item) => item.id === activeRailId);
  const panel = activeRail?.panel;
  const selectedItemId =
    panel && activeRail ? (selection[activeRail.id] ?? panel.sections[0]?.items[0]?.id) : undefined;

  const handleRailClick = (railId: string) => {
    setActiveRailId(railId);
    onRailSelect?.(railId);
    const target = allRailItems.find((item) => item.id === railId);
    if (target?.panel && collapsed) setCollapsed(false);
  };

  const handleItemClick = (railId: string, itemId: string) => {
    setSelection((prev) => ({ ...prev, [railId]: itemId }));
    onItemSelect?.(railId, itemId);
  };

  const coreProps = {
    items,
    footerItems,
    logo,
    activeRail,
    selectedItemId,
    collapsible,
    showThemeToggle,
    onRailClick: handleRailClick,
    onAddClick,
    onToggleCollapse: () => setCollapsed((value) => !value),
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={ref}
        data-slot="sidebar"
        data-state={collapsed ? "collapsed" : "expanded"}
        className={cn("hidden h-full min-h-0 shrink-0 md:flex", className)}
      >
        <SidebarCore
          {...coreProps}
          variant="static"
          layoutScope={`${uid}-static`}
          collapsed={collapsed}
          onItemClick={handleItemClick}
        />
      </div>

      {showMobileTrigger && (
        <motion.button
          type="button"
          data-slot="sidebar-trigger"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? drawerId : undefined}
          whileTap={{ scale: 0.97 }}
          className="fixed z-40 flex size-10 items-center justify-center rounded-xl bg-foreground text-background shadow-lg ring-1 ring-border focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:hidden"
          style={{
            top: "max(0.75rem, env(safe-area-inset-top))",
            left: "max(0.75rem, env(safe-area-inset-left))",
          }}
        >
          <HugeiconsIcon
            icon={Menu01Icon}
            strokeWidth={1.8}
            className="size-5"
            aria-hidden="true"
          />
        </motion.button>
      )}

      <div className="md:hidden">
        <AnimatePresence>
          {mobileOpen && (
            <React.Fragment key="sidebar-drawer">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
                aria-hidden="true"
              />
              <motion.div
                ref={drawerRef}
                id={drawerId}
                role="dialog"
                aria-modal="true"
                aria-label="Navigation"
                data-slot="sidebar-drawer"
                onKeyDown={trapFocus}
                initial={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
                animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
                transition={reduceMotion ? { duration: 0.15 } : springPanel}
                className={cn(
                  "fixed inset-y-0 left-0 z-50 flex bg-(--sidebar-rail) shadow-2xl",
                  RAIL_COLORS
                )}
                style={{
                  paddingTop: "env(safe-area-inset-top)",
                  paddingBottom: "env(safe-area-inset-bottom)",
                  paddingLeft: "env(safe-area-inset-left)",
                }}
              >
                <SidebarCore
                  {...coreProps}
                  variant="drawer"
                  layoutScope={`${uid}-drawer`}
                  collapsed={false}
                  onItemClick={(railId, itemId) => {
                    handleItemClick(railId, itemId);
                    setMobileOpen(false);
                  }}
                />
                <motion.button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.15, duration: 0.15 } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  whileTap={{ scale: 0.97 }}
                  className="absolute left-full ml-3 flex size-10 items-center justify-center rounded-xl bg-background/90 text-foreground shadow-lg ring-1 ring-border backdrop-blur focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
                >
                  <HugeiconsIcon
                    icon={Cancel01Icon}
                    strokeWidth={1.8}
                    className="size-5"
                    aria-hidden="true"
                  />
                </motion.button>
              </motion.div>
            </React.Fragment>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
});
Sidebar.displayName = "Sidebar";

export default Sidebar;
