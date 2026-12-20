"use client";

import {
  ArrowDown01Icon,
  Cancel01Icon,
  DashboardSquare01Icon,
  PackageIcon,
  ShoppingBag02Icon,
  SidebarLeft01Icon,
  SidebarLeftIcon,
  Wallet02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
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

/* ────────────────────────────── public types ────────────────────────────── */

export type NavBadgeTone = "orange" | "green" | "neutral";

export type NavBadge = {
  label: string;
  /** preset color; ignored when `className` is given */
  tone?: NavBadgeTone;
  /** fully custom badge classes (background + text) */
  className?: string;
};

export type NavLink = {
  /** unique id — also what `onSelect` / `activeId` refer to */
  id: string;
  label: string;
  /** any icon from @hugeicons/core-free-icons */
  icon?: IconSvgElement;
  badge?: NavBadge;
  /** when set, the row renders as an <a> and navigates on click */
  href?: string;
};

export type NavGroup = {
  id: string;
  label: string;
  icon?: IconSvgElement;
  children: NavLink[];
};

export type NavItem = NavLink | NavGroup;

/** Signed-in user rendered as an avatar card at the bottom of the sidebar. */
export type SidebarUser = {
  name: string;
  email?: string;
  /** image url; falls back to initials derived from `name` */
  avatarUrl?: string;
  /** e.g. open an account menu or sign out; without it the card is static */
  onClick?: () => void;
};

const isGroup = (item: NavItem): item is NavGroup => "children" in item;

/** Look up a link (and its parent group) by id — handy for page headings. */
export function findNavItem(
  items: NavItem[],
  id: string
): { item: NavLink; group?: NavGroup } | null {
  for (const entry of items) {
    if (isGroup(entry)) {
      const child = entry.children.find((c) => c.id === id);
      if (child) return { item: child, group: entry };
    } else if (entry.id === id) {
      return { item: entry };
    }
  }
  return null;
}

export type SidebarProps = {
  /** nav content — falls back to the demo data below */
  items?: NavItem[];
  /** controlled active link id; omit to let the sidebar manage it */
  activeId?: string;
  /** initial active link id (uncontrolled mode) */
  defaultActiveId?: string;
  /** ids of the groups that start expanded */
  defaultOpenGroups?: string[];
  /** fires with the link id on every selection — wire routing here */
  onSelect?: (id: string) => void;
  /** brand mark at the top — falls back to the quartered-circle logo */
  logo?: React.ReactNode;
  /** signed-in user card pinned at the bottom (avatar + name + email) */
  user?: SidebarUser;
  /** custom slot pinned at the bottom — overrides `user` when both are set */
  footer?: React.ReactNode;
  /** allow collapsing to an icon rail on desktop (default true) */
  collapsible?: boolean;
  /** expanded width in px (default 272) */
  width?: number;
  /** rail width in px (default 76 — icons stay centered at this value) */
  railWidth?: number;
  /** accessible name for the nav landmark and the mobile drawer (default "Main") */
  label?: string;
  /** extra classes for the desktop <aside> */
  className?: string;
};

/* ─────────────────────────── fallback demo data ─────────────────────────── */

export const defaultNavItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: DashboardSquare01Icon },
  {
    id: "product",
    label: "Product",
    icon: PackageIcon,
    children: [
      { id: "product-dashboard", label: "Dashboard" },
      { id: "product-drafts", label: "Drafts", badge: { label: "2", tone: "orange" } },
      { id: "product-released", label: "Released" },
      { id: "product-comments", label: "Comments" },
      { id: "product-scheduled", label: "Scheduled", badge: { label: "8", tone: "green" } },
    ],
  },
  {
    id: "purchases",
    label: "Purchases",
    icon: ShoppingBag02Icon,
    children: [
      { id: "purchases-orders", label: "Orders" },
      { id: "purchases-refunds", label: "Refunds" },
    ],
  },
  { id: "wallet", label: "Wallet", icon: Wallet02Icon },
];

/* ──────────────────────────────── constants ─────────────────────────────── */

/** Matches Tailwind's `lg` breakpoint, where the desktop sidebar takes over. */
const DESKTOP_QUERY = "(min-width: 64rem)";

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

/** Width, drawer and swap transitions. Bounce-free, per the motion system. */
const spring: Transition = { type: "spring", duration: 0.4, bounce: 0 };
const pillSpring: Transition = { type: "spring", duration: 0.35, bounce: 0 };
const popSpring: Transition = { type: "spring", duration: 0.3, bounce: 0 };
const instant: Transition = { duration: 0 };

/** The sub-list. `custom` is the reduced-motion flag: height then snaps. */
const subListVariants: Variants = {
  open: (reduce: boolean) => ({
    height: "auto",
    opacity: 1,
    transition: reduce
      ? { duration: 0.15 }
      : { ...spring, staggerChildren: 0.045, delayChildren: 0.03 },
  }),
  collapsed: (reduce: boolean) => ({
    height: 0,
    opacity: 0,
    transition: reduce ? { duration: 0.1 } : { type: "spring", duration: 0.3, bounce: 0 },
  }),
};

const subItemVariants: Variants = {
  open: { opacity: 1, x: 0 },
  collapsed: { opacity: 0, x: -12 },
};

/** Status tones. Orange and green follow the library's status colors. */
const badgeToneClasses: Record<NavBadgeTone, string> = {
  orange: "bg-orange-500/20 text-orange-800 dark:text-orange-200",
  green: "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200",
  neutral: "bg-foreground/10 text-foreground",
};

const badgeDotClasses: Record<NavBadgeTone, string> = {
  orange: "bg-orange-500",
  green: "bg-emerald-500",
  neutral: "bg-muted-foreground",
};

/** Shared row styles. Rows focus with an inset outline, drawn above the pill. */
const rowBase =
  "relative flex h-10 w-full items-center gap-3 rounded-xl px-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2";
const rowIdle = "text-muted-foreground hover:bg-foreground/5 hover:text-foreground";
const rowActive = "text-foreground";

const iconButton =
  "grid shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* ─────────────────────────────── context ────────────────────────────────── */

type SidebarContextValue = {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  mobileOpen: boolean;
  setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within <SidebarProvider>");
  return ctx;
}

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

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // Close the mobile drawer on Escape and lock body scroll while it is open.
  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const value = React.useMemo(
    () => ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }),
    [collapsed, mobileOpen]
  );

  return (
    <SidebarContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SidebarContext.Provider>
  );
}

export type SidebarTriggerProps = {
  className?: string;
  /** accessible name (default "Toggle sidebar") */
  "aria-label"?: string;
};

/**
 * Toggle button — collapses to a rail on desktop, opens the drawer on mobile.
 * `aria-expanded` reports whichever of the two it controls at this width.
 */
export const SidebarTrigger = React.forwardRef<HTMLButtonElement, SidebarTriggerProps>(
  ({ className, "aria-label": ariaLabel = "Toggle sidebar" }, ref) => {
    const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useSidebar();
    const isDesktop = useMediaQuery(DESKTOP_QUERY);
    return (
      <motion.button
        ref={ref}
        type="button"
        data-slot="sidebar-trigger"
        aria-label={ariaLabel}
        aria-expanded={isDesktop ? !collapsed : mobileOpen}
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          if (window.matchMedia(DESKTOP_QUERY).matches) {
            setCollapsed((c) => !c);
          } else {
            setMobileOpen((o) => !o);
          }
        }}
        className={cn(iconButton, "size-9 rounded-xl", className)}
      >
        <HugeiconsIcon icon={SidebarLeftIcon} size={20} strokeWidth={1.5} aria-hidden="true" />
      </motion.button>
    );
  }
);
SidebarTrigger.displayName = "SidebarTrigger";

/* ─────────────────────────────── sidebar ────────────────────────────────── */

/**
 * A collapsible app sidebar: links and expandable groups, a sliding active
 * pill, a desktop icon rail with tooltips, and a mobile drawer.
 *
 * The drawer is a modal dialog: focus moves into it, Tab stays inside, and
 * Escape, the backdrop or a selection closes it and returns focus to where it
 * was. Rows mark the active link with `aria-current="page"`. With reduced
 * motion, the width, drawer and sub-lists change without sliding.
 */
export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  {
    items = defaultNavItems,
    activeId: activeIdProp,
    defaultActiveId = "product-dashboard",
    defaultOpenGroups = ["product"],
    onSelect,
    logo,
    user,
    footer,
    collapsible = true,
    width = 272,
    railWidth = 76,
    label = "Main",
    className,
  },
  ref
) {
  const ctx = useSidebar();
  const { setCollapsed, mobileOpen, setMobileOpen } = ctx;
  const collapsed = collapsible && ctx.collapsed;
  const reduceMotion = useReducedMotion() ?? false;
  const drawerRef = React.useRef<HTMLDivElement>(null);

  // Controlled when `activeId` is passed, uncontrolled otherwise.
  const [internalActiveId, setInternalActiveId] = React.useState(defaultActiveId);
  const activeId = activeIdProp ?? internalActiveId;
  const [openGroups, setOpenGroups] = React.useState<string[]>(defaultOpenGroups);

  // The drawer is mobile-only: widening past `lg` closes it, which also
  // releases the scroll lock and the focus trap.
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  React.useEffect(() => {
    if (isDesktop) setMobileOpen(false);
  }, [isDesktop, setMobileOpen]);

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
    ).filter((el) => el.getClientRects().length > 0);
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

  const handleSelect = (id: string) => {
    if (activeIdProp === undefined) setInternalActiveId(id);
    setMobileOpen(false);
    onSelect?.(id);
  };

  const toggleGroup = (id: string) =>
    setOpenGroups((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]));

  const navProps = {
    items,
    activeId,
    openGroups,
    onSelect: handleSelect,
    logo,
    user,
    footer,
    label,
    reduceMotion,
  };

  return (
    <>
      {/* desktop */}
      <motion.aside
        ref={ref}
        data-slot="sidebar"
        data-state={collapsed ? "collapsed" : "expanded"}
        initial={false}
        animate={{ width: collapsed ? railWidth : width }}
        transition={reduceMotion ? instant : spring}
        className={cn("sticky top-0 hidden h-dvh shrink-0 lg:block", className)}
      >
        <SidebarContent
          {...navProps}
          collapsed={collapsed}
          toggle={
            collapsible
              ? {
                  label: collapsed ? "Expand sidebar" : "Collapse sidebar",
                  icon: collapsed ? SidebarLeftIcon : SidebarLeft01Icon,
                  onClick: () => setCollapsed((c) => !c),
                }
              : null
          }
          onGroupClick={(id) => {
            if (collapsed) {
              setCollapsed(false);
              setOpenGroups((g) => (g.includes(id) ? g : [...g, id]));
            } else {
              toggleGroup(id);
            }
          }}
        />
      </motion.aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="sidebar-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] lg:hidden"
          />
        )}
        {mobileOpen && (
          <motion.div
            key="sidebar-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            data-slot="sidebar-drawer"
            onKeyDown={trapFocus}
            initial={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
            transition={reduceMotion ? { duration: 0.15 } : spring}
            style={{ width: Math.max(width, 290) }}
            className="fixed inset-y-0 left-0 z-50 max-w-[calc(100vw-3rem)] rounded-r-3xl bg-background pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] shadow-2xl lg:hidden"
          >
            <SidebarContent
              {...navProps}
              collapsed={false}
              toggle={{
                label: "Close sidebar",
                icon: Cancel01Icon,
                onClick: () => setMobileOpen(false),
              }}
              onGroupClick={toggleGroup}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});
Sidebar.displayName = "Sidebar";

/* ───────────────────────────── inner pieces ─────────────────────────────── */

type SidebarToggle = {
  label: string;
  icon: IconSvgElement;
  onClick: () => void;
};

type SidebarContentProps = {
  items: NavItem[];
  activeId: string;
  openGroups: string[];
  collapsed: boolean;
  logo?: React.ReactNode;
  user?: SidebarUser;
  footer?: React.ReactNode;
  label: string;
  reduceMotion: boolean;
  toggle: SidebarToggle | null;
  onGroupClick: (id: string) => void;
  onSelect: (id: string) => void;
};

function SidebarContent({
  items,
  activeId,
  openGroups,
  collapsed,
  logo,
  user,
  footer,
  label,
  reduceMotion,
  toggle,
  onGroupClick,
  onSelect,
}: SidebarContentProps) {
  // Unique per instance so the desktop and mobile sidebars never share a pill.
  const pillId = React.useId();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={cn(
          "flex pt-5",
          collapsed
            ? "flex-col items-center gap-4"
            : "flex-row items-center justify-between ps-6 pe-4"
        )}
      >
        <motion.div layout transition={spring}>
          {logo ?? <SidebarLogo />}
        </motion.div>
        {toggle && (
          <motion.button
            layout
            type="button"
            aria-label={toggle.label}
            whileTap={{ scale: 0.97 }}
            transition={spring}
            onClick={toggle.onClick}
            className={cn(iconButton, "size-8")}
          >
            <HugeiconsIcon icon={toggle.icon} size={18} strokeWidth={1.5} aria-hidden="true" />
          </motion.button>
        )}
      </div>

      <nav
        aria-label={label}
        className={cn(
          "mt-7 flex-1 px-4 pb-4",
          collapsed ? "overflow-visible" : "overflow-y-auto overscroll-contain"
        )}
      >
        <ul className="flex flex-col gap-1">
          {items.map((item) =>
            isGroup(item) ? (
              <GroupItem
                key={item.id}
                item={item}
                collapsed={collapsed}
                open={openGroups.includes(item.id) && !collapsed}
                activeId={activeId}
                pillId={pillId}
                reduceMotion={reduceMotion}
                onGroupClick={onGroupClick}
                onSelect={onSelect}
              />
            ) : (
              <LeafItem
                key={item.id}
                item={item}
                collapsed={collapsed}
                active={activeId === item.id}
                pillId={pillId}
                onSelect={onSelect}
              />
            )
          )}
        </ul>
      </nav>

      {footer ? (
        <div className="shrink-0 px-4 pb-5">{footer}</div>
      ) : user ? (
        <div className="shrink-0 px-4 pb-5">
          <UserFooter user={user} collapsed={collapsed} />
        </div>
      ) : null}
    </div>
  );
}

/** Fades a row label out in rail mode; it still names the row for screen readers. */
function RowLabel({ collapsed, children }: { collapsed: boolean; children: React.ReactNode }) {
  return (
    <motion.span
      animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -8 : 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="relative z-10 min-w-0 flex-1 truncate whitespace-nowrap font-medium text-[15px]"
    >
      {children}
    </motion.span>
  );
}

/** Built-in avatar card for the `user` prop (initials fallback, rail-aware). */
function UserFooter({ user, collapsed }: { user: SidebarUser; collapsed: boolean }) {
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const body = (
    <>
      <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-foreground font-semibold text-background text-xs">
        {user.avatarUrl ? (
          // A plain <img> keeps the component framework-agnostic. The name is
          // printed beside it, so the image itself is decorative.
          <img
            src={user.avatarUrl}
            alt=""
            width={32}
            height={32}
            className="size-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </span>
      <RowLabel collapsed={collapsed}>
        <span className="block truncate font-medium text-foreground text-sm">{user.name}</span>
        {user.email && (
          <span className="block truncate font-normal text-muted-foreground text-xs">
            {user.email}
          </span>
        )}
      </RowLabel>
    </>
  );

  const cardClass =
    "flex w-full items-center gap-3 overflow-hidden rounded-xl px-1.5 py-1.5 text-start";

  return (
    <div className="group/item relative">
      {user.onClick ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={user.onClick}
          className={cn(
            cardClass,
            "transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2"
          )}
        >
          {body}
        </motion.button>
      ) : (
        <div className={cardClass}>{body}</div>
      )}
      {collapsed && <Tooltip label={user.name} />}
    </div>
  );
}

/** Renders a nav row as <a> when `href` is set, otherwise as <button>. */
function RowElement({
  href,
  onClick,
  className,
  ariaCurrent,
  children,
}: {
  href?: string;
  onClick: () => void;
  className: string;
  ariaCurrent?: "page";
  children: React.ReactNode;
}) {
  if (href) {
    return (
      <motion.a
        href={href}
        whileTap={{ scale: 0.97 }}
        onClick={onClick}
        aria-current={ariaCurrent}
        className={className}
      >
        {children}
      </motion.a>
    );
  }
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      aria-current={ariaCurrent}
      className={className}
    >
      {children}
    </motion.button>
  );
}

/** Small status dot on a rail icon, standing in for a hidden badge. */
function RailDot({ tone, show }: { tone: NavBadgeTone; show: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={false}
      animate={{ scale: show ? 1 : 0 }}
      transition={popSpring}
      className={cn("-top-0.5 -right-0.5 absolute size-2 rounded-full", badgeDotClasses[tone])}
    />
  );
}

/** Top-level link row. */
function LeafItem({
  item,
  collapsed,
  active,
  pillId,
  onSelect,
}: {
  item: NavLink;
  collapsed: boolean;
  active: boolean;
  pillId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <li className="group/item relative">
      <RowElement
        href={item.href}
        onClick={() => onSelect(item.id)}
        ariaCurrent={active ? "page" : undefined}
        className={cn(rowBase, "overflow-hidden", active ? rowActive : rowIdle)}
      >
        {active && <ActivePill pillId={pillId} />}
        {item.icon && (
          <span className="relative z-10 shrink-0">
            <HugeiconsIcon icon={item.icon} size={20} strokeWidth={1.5} aria-hidden="true" />
            {item.badge && <RailDot tone={item.badge.tone ?? "neutral"} show={collapsed} />}
          </span>
        )}
        <RowLabel collapsed={collapsed}>{item.label}</RowLabel>
        {item.badge &&
          (collapsed ? (
            <span className="sr-only">{item.badge.label}</span>
          ) : (
            <Badge badge={item.badge} className="relative z-10" />
          ))}
      </RowElement>
      {collapsed && <Tooltip label={item.label} />}
    </li>
  );
}

/** Collapsible group row + its animated sub-list. */
function GroupItem({
  item,
  collapsed,
  open,
  activeId,
  pillId,
  reduceMotion,
  onGroupClick,
  onSelect,
}: {
  item: NavGroup;
  collapsed: boolean;
  open: boolean;
  activeId: string;
  pillId: string;
  reduceMotion: boolean;
  onGroupClick: (id: string) => void;
  onSelect: (id: string) => void;
}) {
  const listId = React.useId();
  const childActive = item.children.some((c) => c.id === activeId);
  // When the active child is hidden (group closed / rail mode) the pill
  // glides up onto the group row instead of vanishing.
  const showPillHere = childActive && !open;
  const dotBadge = item.children.find((c) => c.badge)?.badge;

  return (
    <li className="group/item relative">
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => onGroupClick(item.id)}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        className={cn(rowBase, "overflow-hidden", showPillHere ? rowActive : rowIdle)}
      >
        {showPillHere && <ActivePill pillId={pillId} />}
        {item.icon && (
          <span className="relative z-10 shrink-0">
            <HugeiconsIcon icon={item.icon} size={20} strokeWidth={1.5} aria-hidden="true" />
            {dotBadge && <RailDot tone={dotBadge.tone ?? "neutral"} show={collapsed} />}
          </span>
        )}
        <RowLabel collapsed={collapsed}>{item.label}</RowLabel>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 180 : 0, opacity: collapsed ? 0 : 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative z-10 text-muted-foreground"
        >
          <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={2} />
        </motion.span>
      </motion.button>
      {collapsed && <Tooltip label={item.label} />}

      <AnimatePresence initial={false} custom={reduceMotion}>
        {open && (
          <motion.ul
            key="sublist"
            id={listId}
            custom={reduceMotion}
            initial="collapsed"
            animate="open"
            exit="collapsed"
            variants={subListVariants}
            className="overflow-hidden"
          >
            {item.children.map((child, idx) => (
              <SubItem
                key={child.id}
                item={child}
                active={activeId === child.id}
                isLast={idx === item.children.length - 1}
                pillId={pillId}
                onSelect={onSelect}
              />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}

/** Indented child link with tree connector lines. */
function SubItem({
  item,
  active,
  isLast,
  pillId,
  onSelect,
}: {
  item: NavLink;
  active: boolean;
  isLast: boolean;
  pillId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <motion.li variants={subItemVariants} transition={popSpring} className="relative">
      {/* tree connector: curve into this row, line continuing to the next */}
      {!isLast && (
        <span aria-hidden="true" className="absolute start-[21px] top-0 h-full w-px bg-border" />
      )}
      <span
        aria-hidden="true"
        className="absolute start-[21px] top-0 h-6 w-[11px] rounded-es-[10px] border-border border-s border-b"
      />
      <RowElement
        href={item.href}
        onClick={() => onSelect(item.id)}
        ariaCurrent={active ? "page" : undefined}
        className={cn(rowBase, "ms-8 mt-1 w-[calc(100%-2rem)]", active ? rowActive : rowIdle)}
      >
        {active && <ActivePill pillId={pillId} />}
        <span className="relative z-10 min-w-0 flex-1 truncate font-medium text-[15px]">
          {item.label}
        </span>
        {item.badge && <Badge badge={item.badge} className="relative z-10" />}
      </RowElement>
    </motion.li>
  );
}

/** Shared-layout card that glides between active rows. */
function ActivePill({ pillId }: { pillId: string }) {
  return (
    <motion.span
      aria-hidden="true"
      layoutId={pillId}
      transition={pillSpring}
      className="absolute inset-0 rounded-xl bg-card shadow-sm ring-1 ring-border dark:bg-secondary"
    />
  );
}

function Badge({ badge, className }: { badge: NavBadge; className?: string }) {
  const tone = badge.className ?? badgeToneClasses[badge.tone ?? "neutral"];
  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={popSpring}
      className={cn(
        "grid h-[26px] min-w-[26px] shrink-0 place-items-center rounded-lg px-1.5 font-semibold text-xs tabular-nums",
        tone,
        className
      )}
    >
      {badge.label}
    </motion.span>
  );
}

/**
 * Rail-mode tooltip, revealed on row hover and on keyboard focus. The row
 * already carries the same name, so the tooltip is hidden from screen readers.
 */
function Tooltip({ label }: { label: string }) {
  return (
    <span
      aria-hidden="true"
      className="-translate-y-1/2 pointer-events-none absolute start-full top-1/2 z-50 ms-3 whitespace-nowrap rounded-lg bg-foreground px-2.5 py-1.5 font-medium text-background text-xs opacity-0 shadow-lg transition-opacity duration-150 group-hover/item:opacity-100 group-has-[:focus-visible]/item:opacity-100"
    >
      {label}
    </span>
  );
}

/** Default brand mark: quartered circle, turns a quarter on hover. */
export function SidebarLogo() {
  return (
    <motion.div
      whileHover={{ rotate: 90 }}
      transition={{ type: "spring", duration: 0.5, bounce: 0 }}
      aria-hidden="true"
      className="grid size-9 shrink-0 grid-cols-2 grid-rows-2 gap-[3px]"
    >
      <span className="rounded-[3px] rounded-tl-full bg-foreground" />
      <span className="rounded-[3px] rounded-tr-full bg-foreground" />
      <span className="rounded-[3px] rounded-bl-full bg-foreground" />
      <span className="rounded-[3px] rounded-br-full bg-foreground" />
    </motion.div>
  );
}
