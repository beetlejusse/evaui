"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface MinimapMarker {
  /**
   * Where the mark sits: a share of the content from 0 (top) to 1 (bottom),
   * or a CSS selector for an element inside the target.
   */
  at: number | string;
  /** CSS color of the mark. Defaults to `--minimap-marker`. */
  color?: string;
}

export interface MinimapProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * The scrolling element to draw, or a ref to it. Defaults to the nearest
   * scrollable ancestor, and to the page when there is none.
   */
  target?: React.RefObject<HTMLElement | null> | HTMLElement | null;
  /** Which descendants of the target are drawn. */
  selector?: string;
  /** Width of the map in pixels. Its scale follows from the width of the content. */
  width?: number;
  /**
   * Squeeze a long page into the height of the map. By default the map keeps
   * its proportions and scrolls along with the page, as in a code editor.
   */
  fit?: boolean;
  /** Marks on the edge of the map, such as search results or comments. */
  markers?: MinimapMarker[];
}

const DEFAULT_SELECTOR =
  "h1, h2, h3, h4, h5, h6, p, li, blockquote, img, picture, video, canvas, figure, iframe, pre, table, hr, [data-minimap]";

type Kind = "heading" | "text" | "media" | "code" | "rule";

interface Block {
  kind: Kind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Height of one line of text, in content pixels. */
  lineHeight: number;
  lines: number;
  /** Share of the width the last line fills. */
  last: number;
  /** Where a short line rests: 0 at the left, 0.5 centered, 1 at the right. */
  align: number;
}

interface Mark {
  y: number;
  color: string;
}

interface Geometry {
  view: HTMLElement;
  track: number;
  thumbTop: number;
  thumbHeight: number;
  maxScroll: number;
}

const MEDIA_TAGS = new Set(["IMG", "PICTURE", "VIDEO", "CANVAS", "FIGURE", "IFRAME", "SVG"]);
const CODE_TAGS = new Set(["PRE", "TABLE"]);
const KINDS = new Set<string>(["heading", "text", "media", "code", "rule"]);

function kindOf(element: Element): Kind | null {
  const given = element.getAttribute("data-minimap");
  if (given === "ignore") return null;
  if (given && KINDS.has(given)) return given as Kind;
  const tag = element.tagName.toUpperCase();
  if (/^H[1-6]$/.test(tag)) return "heading";
  if (MEDIA_TAGS.has(tag)) return "media";
  if (CODE_TAGS.has(tag)) return "code";
  if (tag === "HR") return "rule";
  return "text";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** The nearest ancestor that scrolls vertically, or null when the page does. */
function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (node === document.body || node === document.documentElement) return null;
    if (/(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
}

/**
 * A miniature of a scrolling region with a window that shows where you are,
 * like the minimap of a code editor.
 *
 * Point `target` at the scrolling element, or leave it out to draw the
 * nearest scrollable ancestor (the page, when there is none). Headings are
 * drawn as dark bars, text as one line per line of text, and images, video,
 * code, and tables as tinted blocks, each at its true position and size. Tag
 * an element with `data-minimap="heading | text | media | code | rule"` to
 * draw it as that kind, or `"ignore"` to leave it and its contents out. The
 * map redraws when the content, its size, or the theme changes.
 *
 * Drag the window to scroll (it follows the pointer exactly), or click
 * anywhere to jump there. To assistive technology it is a scrollbar for the
 * target: focus it and use the arrow keys, Page Up and Down, Home, and End.
 * Every jump is immediate, so nothing here needs a reduced-motion variant.
 *
 * Give it a height; the width comes from `width`. The colors are the CSS
 * variables `--minimap-heading`, `--minimap-text`, `--minimap-media`,
 * `--minimap-code`, and `--minimap-marker`, which you can set in `className`.
 */
const Minimap = React.forwardRef<HTMLDivElement, MinimapProps>(
  (
    {
      className,
      style,
      target,
      selector = DEFAULT_SELECTOR,
      width = 96,
      fit = false,
      markers,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onKeyDown,
      onWheel,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const thumbRef = React.useRef<HTMLDivElement>(null);
    const probeRef = React.useRef<HTMLSpanElement>(null);
    const geometry = React.useRef<Geometry | null>(null);
    /** Distance from the top of the window to the point it is held at. */
    const grab = React.useRef<number | null>(null);
    const fallbackId = React.useId();
    const [controls, setControls] = React.useState<string>();

    const markersRef = React.useRef(markers);
    markersRef.current = markers;
    // Markers are usually written inline: redraw when they change, not on every render.
    const markersKey = JSON.stringify(markers ?? []);

    // biome-ignore lint/correctness/useExhaustiveDependencies: markersKey stands in for markers
    React.useEffect(() => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      const thumb = thumbRef.current;
      const probe = probeRef.current;
      const context = canvas?.getContext("2d");
      if (!root || !canvas || !thumb || !probe || !context) return;

      const given = target && "current" in target ? target.current : target;
      const container = given ?? scrollParent(root);
      const page =
        !container || container === document.body || container === document.documentElement;
      const view = page
        ? ((document.scrollingElement ?? document.documentElement) as HTMLElement)
        : container;
      const scope = page ? document.body : view;
      const scrollSource: Window | HTMLElement = page ? window : view;

      // A scrollbar names what it scrolls.
      const assignedId = view.id ? "" : `minimap-target-${fallbackId.replace(/[^\w-]/g, "")}`;
      if (assignedId) view.id = assignedId;
      setControls(view.id);

      let blocks: Block[] = [];
      let marks: Mark[] = [];
      let colors = { heading: "#000", text: "#000", media: "#000", code: "#000" };
      let contentWidth = 1;
      let contentHeight = 1;
      let scaleX = 1;
      let scaleY = 1;
      let offset = 0;
      let frame = 0;
      let stale = true;

      /** A CSS color, variables and all, as a value a canvas accepts. */
      const resolve = (color: string) => {
        probe.style.color = color;
        return getComputedStyle(probe).color;
      };

      const measure = () => {
        colors = {
          heading: resolve("var(--minimap-heading)"),
          text: resolve("var(--minimap-text)"),
          media: resolve("var(--minimap-media)"),
          code: resolve("var(--minimap-code)"),
        };
        contentWidth = Math.max(1, view.scrollWidth);
        contentHeight = Math.max(1, view.scrollHeight);

        // The corner of the content, in viewport coordinates.
        const box = view.getBoundingClientRect();
        const left = page ? -view.scrollLeft : box.left + view.clientLeft - view.scrollLeft;
        const top = page ? -view.scrollTop : box.top + view.clientTop - view.scrollTop;

        const next: Block[] = [];
        // Media and code are drawn whole: whatever is inside them is not.
        const solid: Element[] = [];
        for (const element of scope.querySelectorAll(selector)) {
          if (root.contains(element) || element.closest('[data-minimap="ignore"]')) continue;
          if (solid.some((block) => block.contains(element))) continue;
          const kind = kindOf(element);
          if (!kind) continue;
          const text = kind === "text" || kind === "heading";
          // A list item that holds paragraphs is drawn by its paragraphs.
          if (kind === "text" && element.querySelector(selector)) continue;
          const rect = element.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (!text) solid.push(element);

          const block: Block = {
            kind,
            x: rect.left - left,
            y: rect.top - top,
            w: rect.width,
            h: rect.height,
            lineHeight: rect.height,
            lines: 1,
            last: 1,
            align: 0,
          };
          if (text) {
            const computed = getComputedStyle(element);
            const fontSize = Number.parseFloat(computed.fontSize) || 16;
            const lineHeight = Number.parseFloat(computed.lineHeight) || fontSize * 1.2;
            const lines = Math.max(1, Math.round(rect.height / lineHeight));
            // Half an em per character is close enough at this size.
            const run = (element.textContent ?? "").trim().length * fontSize * 0.5;
            const rtl = computed.direction === "rtl";
            const align = computed.textAlign;
            block.lineHeight = rect.height / lines;
            block.lines = lines;
            block.last = clamp((run - (lines - 1) * rect.width) / rect.width, 0.12, 1);
            if (align === "center") block.align = 0.5;
            else if (align === "left") block.align = 0;
            else if (align === "right") block.align = 1;
            // start, end, and justify follow the direction of the text.
            else block.align = (align === "end") === rtl ? 0 : 1;
          }
          next.push(block);
        }
        blocks = next;

        marks = [];
        for (const marker of markersRef.current ?? []) {
          let y: number | null = null;
          if (typeof marker.at === "number") y = clamp(marker.at, 0, 1) * contentHeight;
          else {
            try {
              const element = scope.querySelector(marker.at);
              if (element) y = element.getBoundingClientRect().top - top;
            } catch {
              // Not a selector the browser understands: leave the mark out.
            }
          }
          if (y !== null)
            marks.push({ y, color: resolve(marker.color ?? "var(--minimap-marker)") });
        }

        const ratio = window.devicePixelRatio || 1;
        const pixelWidth = Math.round(root.clientWidth * ratio);
        const pixelHeight = Math.round(root.clientHeight * ratio);
        if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
        if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      };

      /** Place the window, and work out how far the map itself has scrolled. */
      const layout = () => {
        const height = root.clientHeight;
        scaleX = root.clientWidth / contentWidth;
        scaleY = fit && contentHeight * scaleX > height ? height / contentHeight : scaleX;
        const mapHeight = contentHeight * scaleY;
        const track = Math.min(mapHeight, height);
        const maxScroll = Math.max(0, contentHeight - view.clientHeight);
        const progress = maxScroll > 0 ? clamp(view.scrollTop / maxScroll, 0, 1) : 0;
        // A map taller than its box slides up as the page goes down.
        offset = progress * Math.max(0, mapHeight - height);
        const thumbHeight = Math.min(track, Math.max(view.clientHeight * scaleY, 12));
        const thumbTop = progress * (track - thumbHeight);

        thumb.style.height = `${thumbHeight.toFixed(2)}px`;
        thumb.style.transform = `translate3d(0, ${thumbTop.toFixed(2)}px, 0)`;
        root.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
        geometry.current = { view, track, thumbTop, thumbHeight, maxScroll };
      };

      const bar = (x: number, y: number, w: number, h: number, radius: number) => {
        context.beginPath();
        if (radius > 0 && typeof context.roundRect === "function") {
          context.roundRect(x, y, w, h, radius);
        } else {
          context.rect(x, y, w, h);
        }
        context.fill();
      };

      const draw = () => {
        const ratio = window.devicePixelRatio || 1;
        const width = root.clientWidth;
        const height = root.clientHeight;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.clearRect(0, 0, width, height);

        for (const block of blocks) {
          const y = block.y * scaleY - offset;
          const h = Math.max(1, block.h * scaleY);
          if (y > height || y + h < 0) continue;
          const x = block.x * scaleX;
          const w = Math.max(1, block.w * scaleX);

          if (block.kind === "media" || block.kind === "code") {
            context.globalAlpha = block.kind === "media" ? 0.32 : 0.12;
            context.fillStyle = colors[block.kind];
            bar(x, y, w, h, Math.min(2, h / 2));
            continue;
          }
          if (block.kind === "rule") {
            context.globalAlpha = 0.35;
            context.fillStyle = colors.text;
            bar(x, y, w, 1, 0);
            continue;
          }

          const heading = block.kind === "heading";
          context.fillStyle = heading ? colors.heading : colors.text;
          const line = block.lineHeight * scaleY;
          if (line < 2) {
            // Lines too fine to tell apart: one soft slab for the paragraph.
            context.globalAlpha = heading ? 0.8 : 0.3;
            bar(x, y, block.lines === 1 ? w * block.last : w, h, 0);
            continue;
          }
          context.globalAlpha = heading ? 0.85 : 0.5;
          const thickness = Math.max(1, Math.min(line * (heading ? 0.5 : 0.4), heading ? 4 : 2));
          for (let index = 0; index < block.lines; index += 1) {
            const lineWidth = index === block.lines - 1 ? w * block.last : w;
            bar(
              x + (w - lineWidth) * block.align,
              y + index * line + (line - thickness) / 2,
              lineWidth,
              thickness,
              thickness / 2
            );
          }
        }

        context.globalAlpha = 1;
        for (const mark of marks) {
          const y = mark.y * scaleY - offset;
          if (y > height || y < -3) continue;
          context.fillStyle = mark.color;
          bar(width - 5, Math.max(0, y - 1), 5, 3, 1.5);
        }
      };

      const tick = () => {
        frame = 0;
        if (stale) {
          stale = false;
          measure();
        }
        layout();
        draw();
      };
      const schedule = (remeasure: boolean) => {
        stale ||= remeasure;
        if (!frame) frame = requestAnimationFrame(tick);
      };
      const onScroll = () => schedule(false);
      const onChange = () => schedule(true);

      const resizes = new ResizeObserver(onChange);
      const observeChildren = () => {
        resizes.observe(root);
        resizes.observe(view);
        for (const child of scope.children) resizes.observe(child);
      };
      observeChildren();

      const mutations = new MutationObserver(() => {
        observeChildren();
        schedule(true);
      });
      mutations.observe(scope, { childList: true, subtree: true, characterData: true });

      // A theme switch changes every color on the map.
      const theme = new MutationObserver(onChange);
      theme.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
      const scheme = window.matchMedia("(prefers-color-scheme: dark)");
      scheme.addEventListener("change", onChange);

      scrollSource.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onChange);
      // Images take their size when they arrive. `load` does not bubble.
      scope.addEventListener("load", onChange, true);
      document.fonts?.ready.then(onChange).catch(() => {});
      schedule(true);

      return () => {
        cancelAnimationFrame(frame);
        resizes.disconnect();
        mutations.disconnect();
        theme.disconnect();
        scheme.removeEventListener("change", onChange);
        scrollSource.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onChange);
        scope.removeEventListener("load", onChange, true);
        if (assignedId && view.id === assignedId) view.removeAttribute("id");
        geometry.current = null;
      };
    }, [target, selector, fit, markersKey, fallbackId]);

    /** Scroll so the top of the window sits `y` pixels down the map, less the grip. */
    const moveTo = (clientY: number) => {
      const root = rootRef.current;
      const now = geometry.current;
      if (!root || !now || grab.current === null) return;
      const travel = now.track - now.thumbHeight;
      if (travel <= 0) return;
      const top = clamp(clientY - root.getBoundingClientRect().top - grab.current, 0, travel);
      now.view.scrollTo({ top: (top / travel) * now.maxScroll, behavior: "instant" });
    };

    const release = () => {
      grab.current = null;
      if (rootRef.current) delete rootRef.current.dataset.dragging;
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      const now = geometry.current;
      if (event.defaultPrevented || !now || event.altKey || event.ctrlKey || event.metaKey) return;
      const { view, maxScroll } = now;
      const pageStep = view.clientHeight * 0.9;
      let top: number;
      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
          top = view.scrollTop + 40;
          break;
        case "ArrowUp":
        case "ArrowLeft":
          top = view.scrollTop - 40;
          break;
        case "PageDown":
          top = view.scrollTop + pageStep;
          break;
        case "PageUp":
          top = view.scrollTop - pageStep;
          break;
        case "Home":
          top = 0;
          break;
        case "End":
          top = maxScroll;
          break;
        default:
          return;
      }
      event.preventDefault();
      view.scrollTo({ top: clamp(top, 0, maxScroll), behavior: "instant" });
    };

    return (
      <div
        ref={rootRef}
        role="scrollbar"
        aria-controls={controls}
        tabIndex={0}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : "Minimap")}
        aria-labelledby={ariaLabelledby}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        // Kept current by the scroll handler, without a render per frame.
        aria-valuenow={0}
        data-slot="minimap"
        className={cn(
          "group/minimap relative h-full min-h-16 w-(--minimap-width) shrink-0 cursor-pointer touch-none select-none overflow-hidden rounded-md bg-muted/40 outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-dragging:cursor-grabbing",
          "[--minimap-code:var(--foreground)] [--minimap-heading:var(--foreground)] [--minimap-marker:var(--primary)] [--minimap-media:var(--primary)] [--minimap-text:var(--muted-foreground)]",
          className
        )}
        style={{ "--minimap-width": `${width}px`, ...style } as React.CSSProperties}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          const now = geometry.current;
          if (event.defaultPrevented || event.button !== 0 || !now) return;
          const root = event.currentTarget;
          const y = event.clientY - root.getBoundingClientRect().top;
          const held = y >= now.thumbTop && y <= now.thumbTop + now.thumbHeight;
          // Off the window, it jumps to be centered under the pointer.
          grab.current = held ? y - now.thumbTop : now.thumbHeight / 2;
          root.setPointerCapture(event.pointerId);
          root.dataset.dragging = "";
          if (!held) moveTo(event.clientY);
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          moveTo(event.clientY);
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          release();
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          release();
        }}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          release();
        }}
        onWheel={(event) => {
          onWheel?.(event);
          const now = geometry.current;
          // Beside its target, the wheel would otherwise do nothing here.
          if (now && !now.view.contains(event.currentTarget)) {
            now.view.scrollBy({ top: event.deltaY, behavior: "instant" });
          }
        }}
        onKeyDown={handleKeyDown}
        {...props}
      >
        <canvas
          ref={canvasRef}
          data-slot="minimap-canvas"
          className="pointer-events-none absolute inset-0 size-full"
        />
        <div
          ref={thumbRef}
          aria-hidden="true"
          data-slot="minimap-viewport"
          className="pointer-events-none absolute inset-x-0 top-0 rounded-sm bg-foreground/8 ring-1 ring-foreground/15 ring-inset transition-colors group-hover/minimap:bg-foreground/12 group-data-dragging/minimap:bg-foreground/16"
        />
        <span ref={probeRef} aria-hidden="true" hidden />
      </div>
    );
  }
);
Minimap.displayName = "Minimap";

export { Minimap };
