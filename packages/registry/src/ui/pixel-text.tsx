"use client";

import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface PixelTextProps extends React.ComponentPropsWithoutRef<"span"> {
  /** Pixels per font size. Fewer are coarser: below 10, small letters close up. */
  resolution?: number;
  /** Space between the pixels, as a share of one pixel. */
  gap?: number;
  /** Render the child element, such as an `h1`, instead of a `span`. */
  asChild?: boolean;
}

/**
 * Redraws any text in chunky pixels, in whatever font it already has.
 *
 * The real text stays in place: it wraps, can be selected and is what screen
 * readers read. A canvas behind it draws each word at a very low resolution in
 * that word's own color, so nested colored spans work. Until the first drawing,
 * or without JavaScript, the text shows as usual.
 */
const PixelText = React.forwardRef<HTMLSpanElement, PixelTextProps>(
  ({ className, style, resolution = 13, gap = 0.12, asChild = false, children, ...props }, ref) => {
    const rootRef = React.useRef<HTMLSpanElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLSpanElement);
    const [canvas, setCanvas] = React.useState<HTMLCanvasElement | null>(null);
    const [drawn, setDrawn] = React.useState(false);
    const Comp = asChild ? Slot : "span";

    React.useEffect(() => {
      const root = rootRef.current;
      const context = canvas?.getContext("2d");
      if (!root || !canvas || !context) return;
      let frame = 0;

      const draw = () => {
        const box = root.getBoundingClientRect();
        if (box.width === 0) return;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.ceil(box.width * ratio);
        canvas.height = Math.ceil(box.height * ratio);

        const small = document.createElement("canvas");
        const pen = small.getContext("2d", { willReadFrequently: true });
        if (!pen) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const range = document.createRange();

        while (walker.nextNode()) {
          const node = walker.currentNode;
          const parent = node.parentElement;
          if (!parent) continue;
          const css = getComputedStyle(parent);
          const size = Number.parseFloat(css.fontSize);
          const cell = size / resolution;
          context.fillStyle = css.color;

          for (const match of (node.textContent ?? "").matchAll(/\S+/g)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const word = range.getClientRects()[0];
            if (!word) continue;
            const columns = Math.ceil(word.width / cell) + 2;
            const lines = Math.ceil(word.height / cell) + 2;
            small.width = columns;
            small.height = lines;
            pen.font = `${css.fontStyle} ${css.fontWeight} ${resolution}px ${css.fontFamily}`;
            if ("letterSpacing" in pen) {
              const spacing = Number.parseFloat(css.letterSpacing) || 0;
              pen.letterSpacing = `${spacing / cell}px`;
            }
            const metrics = pen.measureText(match[0]);
            pen.fillText(match[0], 1, 1 + Math.round(metrics.fontBoundingBoxAscent));
            const { data } = pen.getImageData(0, 0, columns, lines);
            const left = word.left - box.left - cell;
            const top = word.top - box.top - cell;
            const dot = cell * (1 - gap) * ratio;
            for (let y = 0; y < lines; y++) {
              for (let x = 0; x < columns; x++) {
                if ((data[(y * columns + x) * 4 + 3] ?? 0) < 105) continue;
                context.fillRect((left + x * cell) * ratio, (top + y * cell) * ratio, dot, dot);
              }
            }
          }
        }
        setDrawn(true);
      };
      const schedule = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      };

      schedule();
      void document.fonts?.ready.then(schedule);
      const resize = new ResizeObserver(schedule);
      resize.observe(root);
      const theme = new MutationObserver(schedule);
      theme.observe(document.documentElement, { attributes: true });
      const text = new MutationObserver(schedule);
      text.observe(root, { childList: true, characterData: true, subtree: true });
      return () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        theme.disconnect();
        text.disconnect();
      };
    }, [canvas, resolution, gap]);

    return (
      <span className={cn("relative", asChild ? "block" : "inline-block")} data-slot="pixel-text">
        {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex cannot take focus */}
        <canvas
          ref={setCanvas}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        />
        <Comp
          ref={rootRef}
          className={cn(asChild ? undefined : "inline-block", "relative", className)}
          // Only the fill is hidden: `color` still tells the canvas what to use.
          style={{ ...(drawn ? { WebkitTextFillColor: "transparent" } : null), ...style }}
          {...props}
        >
          {children}
        </Comp>
      </span>
    );
  }
);
PixelText.displayName = "PixelText";

export { PixelText };
