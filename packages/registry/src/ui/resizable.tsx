"use client";

import { DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

/** Panel sizes in percent of the group (0 to 100), keyed by panel id. */
export type ResizableLayout = { [panelId: string]: number };

/**
 * A panel size. A number is pixels; a string is a percentage unless it carries
 * a unit: "30%", "240px", "20rem" (em, vw and vh work too).
 */
export type ResizableSize = number | string;

export interface ResizableLayoutChangedMeta {
  /** True for pointer and keyboard input; false for panel and group methods. */
  isUserInteraction: boolean;
}

/** Methods a group exposes through `groupRef`. */
export interface ResizablePanelGroupHandle {
  /** The current layout. */
  getLayout: () => ResizableLayout;
  /** Apply a layout (panels it leaves out keep their size) and return it after limits. */
  setLayout: (layout: ResizableLayout) => ResizableLayout;
}

/** Methods a panel exposes through `panelRef`. */
export interface ResizablePanelHandle {
  /** Shrink a collapsible panel to its `collapsedSize`. */
  collapse: () => void;
  /** Restore a collapsed panel to the size it had before it collapsed. */
  expand: () => void;
  isCollapsed: () => boolean;
  getSize: () => { asPercentage: number; inPixels: number };
  /** Resize to a size in the same units as `defaultSize`. */
  resize: (size: ResizableSize) => void;
}

type Orientation = "horizontal" | "vertical";

/**
 * How a collapsible panel reacts when it is pushed past its minimum:
 * - `midpoint` (pointer drags, Home/End, resets): it holds at the minimum until
 *   the push passes halfway to the collapsed size, then snaps shut.
 * - `step` (arrow keys): it stops at the minimum, and the next push shuts it.
 * - `force` (Enter, `collapse()`): it shuts at once.
 * A collapsed panel on the growing side opens to its minimum: on `midpoint`
 * once the push covers half that distance, on the others at once.
 */
type CollapseMode = "midpoint" | "step" | "force";

const EPSILON = 0.001;
const KEYBOARD_STEP = 5;
const KEYBOARD_STEP_LARGE = 10;
const STORAGE_PREFIX = "evaui-resizable:";
const SIZE_PATTERN = /^(\d*\.?\d+)(%|px|rem|em|vw|vh)?$/;

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/* Sizes */

type Measure = {
  available: number;
  rootFont: number;
  groupFont: number;
  viewportWidth: number;
  viewportHeight: number;
};

function parseSize(value: ResizableSize | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? { amount: value, unit: "px" } : null;
  }
  if (typeof value !== "string") return null;
  const match = SIZE_PATTERN.exec(value.trim().toLowerCase());
  if (!match) return null;
  return { amount: Number.parseFloat(match[1] ?? "0"), unit: match[2] ?? "%" };
}

function toPercent(value: ResizableSize | undefined, measure: Measure | null): number | null {
  const size = parseSize(value);
  if (!size) return null;
  if (size.unit === "%") return size.amount;
  if (!measure || measure.available <= 0) return null;
  const pixelsPerUnit: Record<string, number> = {
    px: 1,
    rem: measure.rootFont,
    em: measure.groupFont,
    vw: measure.viewportWidth / 100,
    vh: measure.viewportHeight / 100,
  };
  return ((size.amount * (pixelsPerUnit[size.unit] ?? 1)) / measure.available) * 100;
}

/** The CSS flex-basis for a size, used before the group has been measured. */
function toBasis(value: ResizableSize | undefined) {
  const size = parseSize(value);
  return size ? `${size.amount}${size.unit}` : null;
}

/* Layout math. Every layout is a list of percentages that sums to 100. */

type Limits = {
  min: number;
  max: number;
  collapsed: number;
  collapsible: boolean;
  disabled: boolean;
};

const clampPercent = (value: number) => Math.min(100, Math.max(0, value));
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

function isCollapsedAt(limits: Limits | undefined, size: number | undefined) {
  return Boolean(limits?.collapsible && size !== undefined && size <= limits.collapsed + EPSILON);
}

function resolveLimits(panel: PanelConfig, measure: Measure | null): Limits {
  const min = clampPercent(toPercent(panel.minSize, measure) ?? 0);
  const max = Math.max(min, clampPercent(toPercent(panel.maxSize, measure) ?? 100));
  const collapsed = Math.min(min, clampPercent(toPercent(panel.collapsedSize, measure) ?? 0));
  return {
    min,
    max,
    collapsed,
    collapsible: Boolean(panel.collapsible) && collapsed < min - EPSILON,
    disabled: Boolean(panel.disabled),
  };
}

/**
 * Starting sizes. Panels with a remembered size keep it; new panels take their
 * default; panels with neither share what is left. The result sums to 100.
 */
function seedLayout(
  ids: string[],
  remembered: ResizableLayout,
  defaults: (number | null)[]
): number[] {
  const count = ids.length;
  if (count === 0) return [];
  const kept = ids.map((id) => {
    const value = remembered[id];
    return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : null;
  });
  let sizes: number[];
  if (kept.some((value) => value !== null)) {
    const added = kept.map((value, i) => (value === null ? (defaults[i] ?? 100 / count) : 0));
    const keptTotal = sum(kept.map((value) => value ?? 0));
    const scale = keptTotal > 0 ? Math.max(0, 100 - sum(added)) / keptTotal : 0;
    sizes = kept.map((value, i) => (value === null ? (added[i] ?? 0) : value * scale));
  } else {
    const preset = defaults.map((value) =>
      typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : null
    );
    const open = preset.filter((value) => value === null).length;
    const share = open > 0 ? Math.max(0, 100 - sum(preset.map((value) => value ?? 0))) / open : 0;
    sizes = preset.map((value) => value ?? share);
  }
  const total = sum(sizes);
  return total > 0 ? sizes.map((size) => (size / total) * 100) : sizes.map(() => 100 / count);
}

/** Clamp every panel into its limits and make the sizes sum to 100 again. */
function validateLayout(sizes: number[], limits: Limits[]): number[] {
  const next = sizes.map((size, i) => {
    const panel = limits[i];
    if (!panel) return size;
    let value = Number.isFinite(size) ? size : 0;
    if (value < panel.min) {
      value =
        panel.collapsible && value <= (panel.collapsed + panel.min) / 2
          ? panel.collapsed
          : panel.min;
    }
    return Math.min(value, panel.max);
  });
  let rest = 100 - sum(next);
  for (let i = 0; i < next.length && Math.abs(rest) > EPSILON; i++) {
    const panel = limits[i];
    const value = next[i];
    if (!panel || value === undefined || panel.disabled || isCollapsedAt(panel, value)) continue;
    const target = Math.min(panel.max, Math.max(panel.min, value + rest));
    rest -= target - value;
    next[i] = target;
  }
  if (Math.abs(rest) > EPSILON && next.length > 0) {
    // The limits cannot all hold; the last panel absorbs the difference.
    const last = next.length - 1;
    next[last] = Math.max(0, (next[last] ?? 0) + rest);
  }
  return next;
}

/**
 * Move the handle after panel `pivot` by `delta` percent (positive grows the
 * panel before it). The panel on the shrinking side gives space first, then
 * the panels beyond it; the growing side fills the same way. Returns `start`
 * itself when nothing can move.
 */
function adjustLayout(
  start: number[],
  limits: Limits[],
  pivot: number,
  delta: number,
  mode: CollapseMode
): number[] {
  const count = start.length;
  if (Math.abs(delta) < EPSILON || pivot < 0 || pivot >= count - 1) return start;
  const forward = delta > 0;
  const grow = forward ? pivot : pivot + 1;
  const shrink = forward ? pivot + 1 : pivot;
  const growStep = forward ? -1 : 1;
  const shrinkStep = -growStep;
  const grower = limits[grow]!;
  if (grower.disabled || limits[shrink]!.disabled) return start;

  let move = Math.abs(delta);
  const growerCollapsed = isCollapsedAt(grower, start[grow]);
  const jump = growerCollapsed ? grower.min - start[grow]! : 0;
  if (growerCollapsed) {
    if (mode === "midpoint" && move < jump / 2) return start;
    move = Math.max(move, jump);
  }

  let capacity = 0;
  for (let i = grow; i >= 0 && i < count; i += growStep) {
    const panel = limits[i]!;
    if (panel.disabled) break;
    if (i !== grow && isCollapsedAt(panel, start[i])) continue;
    capacity += Math.max(0, panel.max - start[i]!);
  }
  move = Math.min(move, capacity);

  const take = (allowCollapse: boolean) => {
    const next = start.slice();
    let rest = move;
    for (let i = shrink; i >= 0 && i < count && rest > EPSILON; i += shrinkStep) {
      const panel = limits[i]!;
      const size = start[i]!;
      if (panel.disabled) break;
      if (isCollapsedAt(panel, size)) continue;
      const room = Math.max(0, size - panel.min);
      if (rest <= room + EPSILON) {
        next[i] = Math.max(panel.min, size - rest);
        rest = 0;
        break;
      }
      if (i === shrink && panel.collapsible) {
        let threshold = size - (panel.collapsed + panel.min) / 2;
        if (mode === "force") threshold = room;
        else if (mode === "step") threshold = room > EPSILON ? Number.POSITIVE_INFINITY : 0;
        if (allowCollapse && rest > threshold) {
          next[i] = panel.collapsed;
          rest -= size - panel.collapsed;
          continue;
        }
        // Hold at the minimum until the drag passes the collapse threshold.
        next[i] = panel.min;
        rest -= room;
        break;
      }
      next[i] = panel.min;
      rest -= room;
    }
    return { next, freed: move - rest };
  };

  let { next, freed } = take(true);
  if (freed > capacity + EPSILON) ({ next, freed } = take(false));
  if (freed <= EPSILON || (growerCollapsed && freed < jump - EPSILON)) return start;

  let rest = freed;
  for (let i = grow; i >= 0 && i < count && rest > EPSILON; i += growStep) {
    const panel = limits[i]!;
    if (panel.disabled) break;
    if (i !== grow && isCollapsedAt(panel, start[i])) continue;
    const add = Math.min(rest, Math.max(0, panel.max - start[i]!));
    next[i] = start[i]! + add;
    rest -= add;
  }
  return next;
}

/* Persistence */

function readStoredLayout(key: string): ResizableLayout {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object") return {};
    const layout: ResizableLayout = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (typeof value === "number" && Number.isFinite(value)) layout[id] = value;
    }
    return layout;
  } catch {
    return {};
  }
}

function writeStoredLayout(key: string, layout: ResizableLayout) {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(layout));
  } catch {
    // Storage can be full or blocked; the layout still works without it.
  }
}

/* Group controller: one per group, holds everything that is not render state. */

type PanelConfig = {
  id: string;
  element: React.RefObject<HTMLDivElement | null>;
  defaultSize?: ResizableSize;
  minSize?: ResizableSize;
  maxSize?: ResizableSize;
  collapsible?: boolean;
  collapsedSize?: ResizableSize;
  disabled?: boolean;
};

type HandleConfig = {
  id: string;
  element: React.RefObject<HTMLDivElement | null>;
};

type GroupLayout = {
  ids: string[];
  sizes: number[];
  limits: Limits[];
  defaults: (number | null)[];
  /** Handle id to the index of the panel before it; -1 when it has no panel on one side. */
  pivots: Record<string, number>;
  handleOrder: string[];
};

type GroupSettings = {
  orientation: Orientation;
  defaultLayout?: ResizableLayout;
  autoSaveId?: string;
  onLayoutChange?: (layout: ResizableLayout) => void;
  onLayoutChanged?: (layout: ResizableLayout, meta: ResizableLayoutChangedMeta) => void;
};

type DragState = {
  handleId: string;
  pivot: number;
  pointerId: number;
  target: HTMLElement;
  origin: number;
  sign: number;
  span: number;
  horizontal: boolean;
  start: number[];
  release: () => void;
};

const toLayoutMap = (ids: string[], sizes: number[]): ResizableLayout =>
  Object.fromEntries(ids.map((id, i) => [id, Math.round((sizes[i] ?? 0) * 1000) / 1000]));

function createGroupController(
  publish: (layout: GroupLayout) => void,
  setActiveHandle: (id: string | null) => void,
  invalidate: () => void
) {
  const panels = new Set<PanelConfig>();
  const handles = new Set<HandleConfig>();
  const expandedSizes: ResizableLayout = {};
  let element: HTMLDivElement | null = null;
  let settings: GroupSettings = { orientation: "horizontal" };
  let layout: GroupLayout | null = null;
  let measure: Measure | null = null;
  let remembered: ResizableLayout = {};
  let restored = false;
  let mounted = false;
  let drag: DragState | null = null;

  function apply(sizes: number[]): boolean {
    const current = layout;
    if (!current || sizes === current.sizes) return false;
    if (!sizes.some((size, i) => Math.abs(size - (current.sizes[i] ?? 0)) > EPSILON)) return false;
    current.ids.forEach((id, i) => {
      const limits = current.limits[i];
      if (!isCollapsedAt(limits, current.sizes[i]) && isCollapsedAt(limits, sizes[i])) {
        // Remember the size to expand back to: where a drag began, not the
        // minimum it held at just before it snapped shut.
        const dragStart = drag?.start[i];
        const open = dragStart !== undefined && !isCollapsedAt(limits, dragStart);
        expandedSizes[id] = (open ? dragStart : current.sizes[i]) ?? 0;
      }
    });
    const map = toLayoutMap(current.ids, sizes);
    layout = { ...current, sizes };
    remembered = { ...remembered, ...map };
    publish(layout);
    settings.onLayoutChange?.(map);
    return true;
  }

  function settle(isUserInteraction: boolean) {
    if (!layout) return;
    const map = toLayoutMap(layout.ids, layout.sizes);
    if (settings.autoSaveId) writeStoredLayout(settings.autoSaveId, map);
    settings.onLayoutChanged?.(map, { isUserInteraction });
  }

  function commit(sizes: number[], isUserInteraction: boolean) {
    if (apply(sizes)) settle(isUserInteraction);
  }

  /** Read panel order and the group size from the DOM, then recompute the layout. */
  function sync() {
    const root = element;
    if (!root) return;
    const horizontal = settings.orientation === "horizontal";
    type Entry = { node: HTMLElement; panel?: PanelConfig; handle?: HandleConfig };
    const entries: Entry[] = [];
    for (const panel of panels) {
      const node = panel.element.current;
      if (node?.isConnected) entries.push({ node, panel });
    }
    for (const handle of handles) {
      const node = handle.element.current;
      if (node?.isConnected) entries.push({ node, handle });
    }
    entries.sort((a, b) =>
      a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    );

    const style = getComputedStyle(root);
    const px = (value: string) => Number.parseFloat(value) || 0;
    const inner = horizontal
      ? root.clientWidth - px(style.paddingLeft) - px(style.paddingRight)
      : root.clientHeight - px(style.paddingTop) - px(style.paddingBottom);
    let taken = px(horizontal ? style.columnGap : style.rowGap) * Math.max(0, entries.length - 1);
    for (const entry of entries) {
      if (entry.handle) taken += horizontal ? entry.node.offsetWidth : entry.node.offsetHeight;
    }
    measure = {
      available: Math.max(0, inner - taken),
      rootFont: px(getComputedStyle(document.documentElement).fontSize) || 16,
      groupFont: px(style.fontSize) || 16,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    };

    const list = entries.flatMap((entry) => (entry.panel ? [entry.panel] : []));
    const ids = list.map((panel) => panel.id);
    const limits = list.map((panel) => resolveLimits(panel, measure));
    const defaults = list.map((panel) => {
      const preset = settings.defaultLayout?.[panel.id];
      return typeof preset === "number" ? preset : toPercent(panel.defaultSize, measure);
    });
    if (!restored) {
      restored = true;
      if (settings.autoSaveId) {
        remembered = { ...readStoredLayout(settings.autoSaveId), ...remembered };
      }
    }
    const sizes = validateLayout(seedLayout(ids, remembered, defaults), limits);
    const pivots: Record<string, number> = {};
    const handleOrder: string[] = [];
    let seen = -1;
    for (const entry of entries) {
      if (entry.panel) seen += 1;
      else if (entry.handle) {
        pivots[entry.handle.id] = seen >= 0 && seen < ids.length - 1 ? seen : -1;
        handleOrder.push(entry.handle.id);
      }
    }
    const next: GroupLayout = { ids, sizes, limits, defaults, pivots, handleOrder };
    if (layout && JSON.stringify(layout) === JSON.stringify(next)) return;
    layout = next;
    publish(next);
  }

  function observe() {
    const root = element;
    if (!root || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => sync());
    observer.observe(root);
    return () => observer.disconnect();
  }

  function register<T>(set: Set<T>, config: T) {
    set.add(config);
    if (mounted) invalidate();
    return () => {
      set.delete(config);
      if (mounted) invalidate();
    };
  }

  /* Pointer */

  function startDrag(handleId: string, event: React.PointerEvent<HTMLDivElement>) {
    const current = layout;
    const root = element;
    const pivot = current?.pivots[handleId] ?? -1;
    if (!current || !root || !measure || pivot < 0 || drag) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const target = event.currentTarget;
    const horizontal = settings.orientation === "horizontal";
    // Pointer moves are in screen pixels, so scale the span by any CSS transform.
    const rect = root.getBoundingClientRect();
    const scale = horizontal
      ? rect.width / (root.offsetWidth || 1)
      : rect.height / (root.offsetHeight || 1);
    event.preventDefault();
    try {
      target.setPointerCapture(event.pointerId);
    } catch {
      // The pointer can already be gone; the drag still works while it is over the handle.
    }
    const body = document.body.style;
    const previous = {
      cursor: body.cursor,
      userSelect: body.userSelect,
      webkitUserSelect: body.getPropertyValue("-webkit-user-select"),
    };
    body.cursor = horizontal ? "col-resize" : "row-resize";
    body.userSelect = "none";
    body.setProperty("-webkit-user-select", "none");
    const onKeyDown = (keyEvent: KeyboardEvent) => {
      if (keyEvent.key !== "Escape") return;
      keyEvent.preventDefault();
      keyEvent.stopPropagation();
      endDrag(false);
    };
    window.addEventListener("keydown", onKeyDown, true);
    drag = {
      handleId,
      pivot,
      pointerId: event.pointerId,
      target,
      origin: horizontal ? event.clientX : event.clientY,
      sign: horizontal && getComputedStyle(root).direction === "rtl" ? -1 : 1,
      span: measure.available * scale,
      horizontal,
      start: current.sizes,
      release: () => {
        body.cursor = previous.cursor;
        body.userSelect = previous.userSelect;
        body.setProperty("-webkit-user-select", previous.webkitUserSelect);
        window.removeEventListener("keydown", onKeyDown, true);
      },
    };
    setActiveHandle(handleId);
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag;
    if (!state || event.pointerId !== state.pointerId || !layout || state.span <= 0) return;
    if (layout.ids.length !== state.start.length) {
      endDrag(true);
      return;
    }
    const position = state.horizontal ? event.clientX : event.clientY;
    const delta = (((position - state.origin) * state.sign) / state.span) * 100;
    apply(adjustLayout(state.start, layout.limits, state.pivot, delta, "midpoint"));
  }

  /** Escape passes `keep: false` and puts the layout back where the drag began. */
  function endDrag(keep: boolean) {
    const state = drag;
    if (!state) return;
    drag = null;
    state.release();
    try {
      if (state.target.hasPointerCapture(state.pointerId)) {
        state.target.releasePointerCapture(state.pointerId);
      }
    } catch {
      // Capture is already gone.
    }
    setActiveHandle(null);
    if (!keep) {
      apply(state.start);
      return;
    }
    const moved = layout?.sizes.some((size, i) => Math.abs(size - (state.start[i] ?? 0)) > EPSILON);
    if (moved) settle(true);
  }

  function finishDrag(pointerId: number) {
    if (drag?.pointerId === pointerId) endDrag(true);
  }

  /* Panels */

  function resizePanel(
    index: number,
    target: number,
    mode: CollapseMode,
    isUserInteraction: boolean,
    preferredPivot?: number
  ) {
    const current = layout;
    if (!current) return;
    const order = preferredPivot === index - 1 ? [index - 1, index] : [index, index - 1];
    let sizes = current.sizes;
    for (const pivot of order) {
      if (pivot < 0 || pivot >= current.ids.length - 1) continue;
      const gap = target - (sizes[index] ?? 0);
      if (Math.abs(gap) <= EPSILON) break;
      sizes = adjustLayout(sizes, current.limits, pivot, pivot === index ? gap : -gap, mode);
    }
    commit(sizes, isUserInteraction);
  }

  function find(id: string) {
    const index = layout ? layout.ids.indexOf(id) : -1;
    return { index, limits: layout?.limits[index], size: layout?.sizes[index] };
  }

  function collapse(id: string, isUserInteraction = false, preferredPivot?: number) {
    const { index, limits, size } = find(id);
    if (!limits?.collapsible || isCollapsedAt(limits, size)) return;
    resizePanel(index, limits.collapsed, "force", isUserInteraction, preferredPivot);
  }

  function expand(id: string, isUserInteraction = false, preferredPivot?: number) {
    const { index, limits, size } = find(id);
    if (!limits || !isCollapsedAt(limits, size)) return;
    const target = Math.min(limits.max, Math.max(limits.min, expandedSizes[id] ?? limits.min));
    resizePanel(index, target, "midpoint", isUserInteraction, preferredPivot);
  }

  function resize(id: string, value: ResizableSize) {
    const { index, limits } = find(id);
    let target = toPercent(value, measure);
    if (!limits || target === null) return;
    if (limits.collapsible && target < limits.min) {
      target = target <= (limits.collapsed + limits.min) / 2 ? limits.collapsed : limits.min;
    } else {
      target = Math.min(limits.max, Math.max(limits.min, target));
    }
    resizePanel(index, target, target < limits.min ? "force" : "midpoint", false);
  }

  /* Keyboard */

  function toggle(pivot: number) {
    const current = layout;
    if (!current) return;
    let index = -1;
    if (current.limits[pivot]?.collapsible) index = pivot;
    else if (current.limits[pivot + 1]?.collapsible) index = pivot + 1;
    const id = current.ids[index];
    if (id === undefined) return;
    if (isCollapsedAt(current.limits[index], current.sizes[index])) expand(id, true, pivot);
    else collapse(id, true, pivot);
  }

  function focusSibling(from: HTMLElement, direction: number) {
    if (!layout) return;
    const nodes: HTMLElement[] = [];
    for (const id of layout.handleOrder) {
      for (const handle of handles) {
        const node = handle.element.current;
        if (handle.id === id && node && (node === from || node.tabIndex >= 0)) nodes.push(node);
      }
    }
    const index = nodes.indexOf(from);
    if (index < 0 || nodes.length < 2) return;
    nodes[(index + direction + nodes.length) % nodes.length]?.focus();
  }

  function keyDown(handleId: string, event: React.KeyboardEvent<HTMLDivElement>) {
    const current = layout;
    if (!current || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "F6") {
      event.preventDefault();
      focusSibling(event.currentTarget, event.shiftKey ? -1 : 1);
      return;
    }
    const pivot = current.pivots[handleId] ?? -1;
    const before = current.limits[pivot];
    const size = current.sizes[pivot];
    if (!before || size === undefined) return;
    const horizontal = settings.orientation === "horizontal";
    const step = event.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP;
    let delta = 0;
    let mode: CollapseMode = "step";
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight": {
        if (!horizontal) return;
        // In a right-to-left group the panel before the handle sits on the right.
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const towardEnd = rtl ? event.key === "ArrowLeft" : event.key === "ArrowRight";
        delta = towardEnd ? step : -step;
        break;
      }
      case "ArrowUp":
      case "ArrowDown":
        if (horizontal) return;
        delta = event.key === "ArrowDown" ? step : -step;
        break;
      case "Home":
        mode = "midpoint";
        delta = isCollapsedAt(before, size) ? 0 : before.min - size;
        break;
      case "End":
        mode = "midpoint";
        delta = before.max - size;
        break;
      case "Enter":
        event.preventDefault();
        toggle(pivot);
        return;
      default:
        return;
    }
    event.preventDefault();
    commit(adjustLayout(current.sizes, current.limits, pivot, delta, mode), true);
  }

  /** Double-click: put the panel before the handle back to its default size. */
  function reset(handleId: string) {
    const current = layout;
    const pivot = current?.pivots[handleId] ?? -1;
    if (!current || pivot < 0) return;
    const target = validateLayout(seedLayout(current.ids, {}, current.defaults), current.limits)[
      pivot
    ];
    const size = current.sizes[pivot];
    if (target === undefined || size === undefined) return;
    commit(adjustLayout(current.sizes, current.limits, pivot, target - size, "midpoint"), true);
  }

  function getLayout(): ResizableLayout {
    return layout ? toLayoutMap(layout.ids, layout.sizes) : {};
  }

  return {
    setElement: (node: HTMLDivElement | null) => {
      element = node;
    },
    setSettings: (next: GroupSettings) => {
      settings = next;
    },
    setMounted: (value: boolean) => {
      mounted = value;
    },
    registerPanel: (config: PanelConfig) => register(panels, config),
    registerHandle: (config: HandleConfig) => register(handles, config),
    sync,
    observe,
    dispose: () => {
      drag?.release();
      drag = null;
    },
    startDrag,
    moveDrag,
    finishDrag,
    keyDown,
    reset,
    collapse: (id: string) => collapse(id),
    expand: (id: string) => expand(id),
    isCollapsed: (id: string) => {
      const { limits, size } = find(id);
      return isCollapsedAt(limits, size);
    },
    getSize: (id: string) => {
      const size = find(id).size ?? 0;
      return { asPercentage: size, inPixels: (size / 100) * (measure?.available ?? 0) };
    },
    resize,
    getLayout,
    setLayout: (next: ResizableLayout): ResizableLayout => {
      const current = layout;
      if (!current) {
        remembered = { ...remembered, ...next };
        return next;
      }
      const sizes = seedLayout(current.ids, next, current.sizes);
      commit(validateLayout(sizes, current.limits), false);
      return getLayout();
    },
  };
}

type GroupController = ReturnType<typeof createGroupController>;

type GroupContextValue = {
  controller: GroupController;
  orientation: Orientation;
  disabled: boolean;
  defaultLayout?: ResizableLayout;
  layout: GroupLayout | null;
  activeHandle: string | null;
};

const GroupContext = React.createContext<GroupContextValue | null>(null);

function useGroupContext(component: string) {
  const context = React.useContext(GroupContext);
  if (!context) throw new Error(`${component} must be rendered inside a ResizablePanelGroup.`);
  return context;
}

function assignRef<T>(ref: React.ForwardedRef<T>, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

/* Components */

export interface ResizablePanelGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "id"> {
  /** DOM id of the group. */
  id?: string | number;
  /** Lay the panels out in a row (`horizontal`) or a column (`vertical`). */
  orientation?: Orientation;
  /** Turn resizing off for every handle in the group. */
  disabled?: boolean;
  /** Starting sizes in percent by panel id; wins over each panel's `defaultSize`. */
  defaultLayout?: ResizableLayout;
  /** Called on every layout change, including each pointer move during a drag. */
  onLayoutChange?: (layout: ResizableLayout) => void;
  /** Called once a resize ends: pointer release, a key press, a double-click or a method call. */
  onLayoutChanged?: (layout: ResizableLayout, meta: ResizableLayoutChangedMeta) => void;
  /** Save the layout to localStorage under this key and restore it after the first render. */
  autoSaveId?: string;
  /** `getLayout()` and `setLayout(layout)`. */
  groupRef?: React.Ref<ResizablePanelGroupHandle>;
}

/**
 * A row or column of panels that can be resized by dragging the handles
 * between them. React only: no resizing library.
 *
 * The group always fills its parent (`width` and `height` are 100% inline), so
 * give the parent a size: a height class on a wrapper, or a `min-h-*` class on
 * the group. Set `orientation="vertical"` to stack the panels. Groups can be
 * nested inside panels.
 */
const ResizablePanelGroup = React.forwardRef<HTMLDivElement, ResizablePanelGroupProps>(
  (
    {
      id,
      orientation = "horizontal",
      disabled = false,
      defaultLayout,
      onLayoutChange,
      onLayoutChanged,
      autoSaveId,
      groupRef,
      className,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const [layout, setLayout] = React.useState<GroupLayout | null>(null);
    const [activeHandle, setActiveHandle] = React.useState<string | null>(null);
    const [version, invalidate] = React.useReducer((count: number) => count + 1, 0);
    const [controller] = React.useState(() =>
      createGroupController(setLayout, setActiveHandle, () => invalidate())
    );

    useIsoLayoutEffect(() => {
      controller.setSettings({
        orientation,
        defaultLayout,
        autoSaveId,
        onLayoutChange,
        onLayoutChanged,
      });
    });

    useIsoLayoutEffect(() => {
      controller.setMounted(true);
      return () => {
        controller.setMounted(false);
        controller.dispose();
      };
    }, [controller]);

    // Re-read the panels after any of them registers, unregisters or changes limits
    // (each of those bumps `version`), and after the orientation changes.
    useIsoLayoutEffect(() => {
      controller.sync();
    }, [controller, version, orientation]);

    React.useEffect(() => controller.observe(), [controller]);

    React.useImperativeHandle(
      groupRef,
      () => ({ getLayout: controller.getLayout, setLayout: controller.setLayout }),
      [controller]
    );

    const setRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        controller.setElement(node);
        assignRef(ref, node);
      },
      [controller, ref]
    );

    const context = React.useMemo<GroupContextValue>(
      () => ({ controller, orientation, disabled, defaultLayout, layout, activeHandle }),
      [controller, orientation, disabled, defaultLayout, layout, activeHandle]
    );

    return (
      <GroupContext.Provider value={context}>
        <div
          {...props}
          ref={setRef}
          id={id === undefined ? undefined : String(id)}
          data-slot="resizable-panel-group"
          data-orientation={orientation}
          data-disabled={disabled ? "" : undefined}
          className={cn("min-h-0 min-w-0", className)}
          style={{
            width: "100%",
            height: "100%",
            overflow: "hidden",
            ...style,
            display: "flex",
            flexDirection: orientation === "horizontal" ? "row" : "column",
            flexWrap: "nowrap",
          }}
        >
          {children}
        </div>
      </GroupContext.Provider>
    );
  }
);
ResizablePanelGroup.displayName = "ResizablePanelGroup";

export interface ResizablePanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "id"> {
  /** Stable id: the DOM id, the key in layouts, and needed to persist layouts or render panels conditionally. */
  id?: string | number;
  /** Starting size. Without one, panels share the space that is left. */
  defaultSize?: ResizableSize;
  minSize?: ResizableSize;
  maxSize?: ResizableSize;
  /** Let the panel snap shut when it is pushed past its `minSize`. */
  collapsible?: boolean;
  /** The size a collapsed panel keeps. Defaults to 0. */
  collapsedSize?: ResizableSize;
  /** Keep this panel's size fixed; the handles beside it stop working. */
  disabled?: boolean;
  /** `collapse()`, `expand()`, `isCollapsed()`, `getSize()` and `resize(size)`. */
  panelRef?: React.Ref<ResizablePanelHandle>;
}

/**
 * One resizable region. Sizes (`defaultSize`, `minSize`, `maxSize`,
 * `collapsedSize`) follow one rule: a number is pixels, a string is a
 * percentage of the group unless it carries a unit (`"30%"`, `"240px"`,
 * `"20rem"`).
 *
 * `className` and `style` apply to the inner element that holds your content
 * and scrolls when it overflows; other attributes and the ref go to the outer
 * flex item. A collapsed panel carries `data-collapsed`, and one collapsed to
 * nothing is made inert so focus cannot land on hidden content.
 */
const ResizablePanel = React.forwardRef<HTMLDivElement, ResizablePanelProps>(
  (
    {
      id,
      defaultSize,
      minSize,
      maxSize,
      collapsible = false,
      collapsedSize,
      disabled = false,
      panelRef,
      className,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const group = useGroupContext("ResizablePanel");
    const { controller, layout } = group;
    const fallbackId = React.useId();
    const panelId = id === undefined ? fallbackId : String(id);
    const elementRef = React.useRef<HTMLDivElement | null>(null);
    const inertRef = React.useRef(false);

    useIsoLayoutEffect(
      () =>
        controller.registerPanel({
          id: panelId,
          element: elementRef,
          defaultSize,
          minSize,
          maxSize,
          collapsible,
          collapsedSize,
          disabled,
        }),
      [controller, panelId, defaultSize, minSize, maxSize, collapsible, collapsedSize, disabled]
    );

    React.useImperativeHandle(
      panelRef,
      () => ({
        collapse: () => controller.collapse(panelId),
        expand: () => controller.expand(panelId),
        isCollapsed: () => controller.isCollapsed(panelId),
        getSize: () => controller.getSize(panelId),
        resize: (size: ResizableSize) => controller.resize(panelId, size),
      }),
      [controller, panelId]
    );

    const index = layout ? layout.ids.indexOf(panelId) : -1;
    const size = layout?.sizes[index];
    const collapsed = isCollapsedAt(layout?.limits[index], size);
    const empty = size !== undefined && size <= EPSILON;

    const outerStyle: React.CSSProperties = {
      display: "flex",
      minWidth: 0,
      minHeight: 0,
      overflow: "hidden",
    };
    if (size !== undefined) {
      // Grow factors that sum to 100 split the space the handles leave.
      outerStyle.flex = `${Math.round(size * 1000) / 1000} 1 0px`;
    } else {
      // Before the group is measured (and on the server), let CSS place the panel.
      const preset = group.defaultLayout?.[panelId];
      const basis = typeof preset === "number" ? `${preset}%` : toBasis(defaultSize);
      const min = toBasis(minSize);
      const max = toBasis(maxSize);
      const horizontal = group.orientation === "horizontal";
      outerStyle.flex = basis ? `0 1 ${basis}` : "1 1 0px";
      if (min) outerStyle[horizontal ? "minWidth" : "minHeight"] = min;
      if (max) outerStyle[horizontal ? "maxWidth" : "maxHeight"] = max;
    }

    useIsoLayoutEffect(() => {
      const node = elementRef.current;
      if (!node || inertRef.current === empty) return;
      inertRef.current = empty;
      node.toggleAttribute("inert", empty);
    }, [empty]);

    const setRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        elementRef.current = node;
        assignRef(ref, node);
      },
      [ref]
    );

    return (
      <div
        {...props}
        ref={setRef}
        id={panelId}
        data-slot="resizable-panel"
        data-collapsed={collapsed ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        style={outerStyle}
      >
        <div
          data-slot="resizable-panel-content"
          className={cn(className)}
          style={{
            flexGrow: 1,
            minWidth: 0,
            minHeight: 0,
            maxWidth: "100%",
            maxHeight: "100%",
            overflow: "auto",
            ...style,
          }}
        >
          {children}
        </div>
      </div>
    );
  }
);
ResizablePanel.displayName = "ResizablePanel";

export interface ResizableHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Show a visible grip in the middle of the handle. */
  withHandle?: boolean;
  /** Turn this handle off. */
  disabled?: boolean;
}

/**
 * The draggable divider between two panels: a focusable `separator` that
 * reports the size of the panel before it.
 *
 * Drag it, or focus it and use the arrow keys to resize (5%, or 10% with
 * Shift); Home and End jump to the minimum and maximum, Enter collapses or
 * expands a collapsible panel beside it, F6 moves to the next handle (Shift+F6
 * to the previous), and Escape cancels a drag. Double-click resets the panel to
 * its default size. The pointer target is wider than the visible line.
 * Labelled "Resize panels" unless you pass `aria-label`.
 */
const ResizableHandle = React.forwardRef<HTMLDivElement, ResizableHandleProps>(
  (
    {
      withHandle = false,
      disabled = false,
      id,
      className,
      children,
      onDoubleClick,
      onKeyDown,
      onLostPointerCapture,
      onPointerCancel,
      onPointerDown,
      onPointerEnter,
      onPointerLeave,
      onPointerMove,
      onPointerUp,
      "aria-label": ariaLabel = "Resize panels",
      ...props
    },
    ref
  ) => {
    const group = useGroupContext("ResizableHandle");
    const { controller, layout } = group;
    const fallbackId = React.useId();
    const handleId = id ?? fallbackId;
    const elementRef = React.useRef<HTMLDivElement | null>(null);
    const [hovered, setHovered] = React.useState(false);

    useIsoLayoutEffect(
      () => controller.registerHandle({ id: handleId, element: elementRef }),
      [controller, handleId]
    );

    const setRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        elementRef.current = node;
        assignRef(ref, node);
      },
      [ref]
    );

    const pivot = layout ? (layout.pivots[handleId] ?? -1) : -1;
    const before = layout?.limits[pivot];
    const after = layout?.limits[pivot + 1];
    const size = layout?.sizes[pivot];
    const inactive =
      disabled ||
      group.disabled ||
      (layout !== null && (!before || !after || before.disabled || after.disabled));
    const state = inactive
      ? "disabled"
      : group.activeHandle === handleId
        ? "active"
        : hovered
          ? "hover"
          : "inactive";
    const horizontal = group.orientation === "horizontal";

    return (
      <div
        {...props}
        ref={setRef}
        id={handleId}
        role="separator"
        tabIndex={inactive ? undefined : 0}
        aria-label={ariaLabel}
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-controls={before ? layout?.ids[pivot] : undefined}
        aria-valuenow={before && size !== undefined ? Math.round(size) : undefined}
        aria-valuemin={
          before ? Math.round(before.collapsible ? before.collapsed : before.min) : undefined
        }
        aria-valuemax={before ? Math.round(before.max) : undefined}
        aria-disabled={inactive ? true : undefined}
        data-slot="resizable-handle"
        data-orientation={group.orientation}
        data-separator={state}
        className={cn(
          "group/resizable-handle relative flex shrink-0 touch-none select-none items-center justify-center bg-border outline-hidden transition-[background-color,box-shadow] duration-150 ease-out",
          "aria-[orientation=horizontal]:h-px aria-[orientation=vertical]:w-px",
          "data-[orientation=horizontal]:cursor-col-resize data-[orientation=vertical]:cursor-row-resize",
          // Hit area centred on the line: 9px across for a mouse (narrow enough to
          // leave the panels' scrollbars usable), 25px for touch.
          "after:absolute aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:-inset-y-1 aria-[orientation=vertical]:after:inset-y-0 aria-[orientation=vertical]:after:-inset-x-1",
          "pointer-coarse:aria-[orientation=horizontal]:after:-inset-y-3 pointer-coarse:aria-[orientation=vertical]:after:-inset-x-3",
          "data-[separator=hover]:bg-ring/60",
          "data-[separator=active]:bg-ring data-[separator=active]:ring-1 data-[separator=active]:ring-ring",
          "focus-visible:z-10 focus-visible:bg-ring focus-visible:ring-2 focus-visible:ring-ring",
          "data-[separator=disabled]:cursor-default data-[separator=disabled]:bg-border data-[separator=disabled]:after:hidden",
          "forced-colors:bg-[color:CanvasText] forced-colors:forced-color-adjust-none forced-colors:data-[separator=active]:bg-[color:Highlight] forced-colors:focus-visible:bg-[color:Highlight] forced-colors:focus-visible:ring-[color:Highlight]",
          className
        )}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (!event.defaultPrevented && !inactive) controller.startDrag(handleId, event);
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          controller.moveDrag(event);
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          controller.finishDrag(event.pointerId);
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          controller.finishDrag(event.pointerId);
        }}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          controller.finishDrag(event.pointerId);
        }}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (event.pointerType !== "touch") setHovered(true);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setHovered(false);
        }}
        onDoubleClick={(event) => {
          onDoubleClick?.(event);
          if (!event.defaultPrevented && !inactive) controller.reset(handleId);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented && !inactive) controller.keyDown(handleId, event);
        }}
      >
        {withHandle ? (
          <div
            data-slot="resizable-handle-grip"
            aria-hidden="true"
            className={cn(
              "z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-background text-muted-foreground shadow-xs transition-[border-color,color,box-shadow] duration-150 ease-out forced-colors:forced-color-adjust-auto",
              "group-aria-[orientation=horizontal]/resizable-handle:rotate-90",
              "group-data-[separator=hover]/resizable-handle:text-foreground",
              "group-data-[separator=active]/resizable-handle:border-ring group-data-[separator=active]/resizable-handle:text-foreground",
              "group-focus-visible/resizable-handle:border-ring group-focus-visible/resizable-handle:text-foreground group-focus-visible/resizable-handle:ring-1 group-focus-visible/resizable-handle:ring-ring",
              "group-data-[separator=disabled]/resizable-handle:hidden"
            )}
          >
            <HugeiconsIcon
              icon={DragDropVerticalIcon}
              strokeWidth={2}
              aria-hidden="true"
              className="size-2.5 shrink-0"
            />
          </div>
        ) : null}
        {children}
      </div>
    );
  }
);
ResizableHandle.displayName = "ResizableHandle";

export { ResizableHandle, ResizablePanel, ResizablePanelGroup };
