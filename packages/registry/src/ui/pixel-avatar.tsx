import * as React from "react";

import { cn } from "@/lib/utils";

export interface PixelAvatarProps extends Omit<React.ComponentPropsWithoutRef<"svg">, "children"> {
  /** Any text, such as a user name. The same seed always gives the same face. */
  seed: string;
  /** Accessible name. Without it the face is decorative and hidden from assistive tech. */
  label?: string;
}

/** FNV-1a: small, fast, and the same on the server and in the browser. */
function hash(text: string) {
  let value = 2166136261;
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  // Mix once more, so that similar seeds do not get similar faces.
  value ^= value >>> 15;
  value = Math.imul(value, 2246822507);
  return (value ^ (value >>> 13)) >>> 0;
}

/** Rectangles as [x, y, width, height] on a 12×12 grid. */
type Rect = [number, number, number, number];

const EYES: Rect[][] = [
  [
    [3, 4, 2, 2],
    [7, 4, 2, 2],
  ],
  [
    [3, 4, 1, 3],
    [8, 4, 1, 3],
  ],
  [
    [2, 5, 3, 1],
    [7, 5, 3, 1],
  ],
  [
    [3, 3, 2, 3],
    [7, 3, 2, 3],
  ],
  [
    [2, 4, 3, 2],
    [7, 5, 2, 1],
  ],
  [
    [3, 5, 1, 1],
    [4, 4, 1, 1],
    [7, 4, 1, 1],
    [8, 5, 1, 1],
  ],
];
const MOUTHS: Rect[][] = [
  [[4, 8, 4, 1]],
  [[4, 8, 4, 2]],
  [
    [3, 7, 1, 1],
    [4, 8, 4, 1],
    [8, 7, 1, 1],
  ],
  [[5, 8, 2, 2]],
  [
    [3, 8, 2, 1],
    [5, 9, 2, 1],
    [7, 8, 2, 1],
  ],
];
const TOPS: Rect[][] = [
  [],
  [[0, 0, 12, 2]],
  [
    [2, 0, 2, 1],
    [8, 0, 2, 1],
  ],
  [
    [0, 0, 4, 2],
    [0, 2, 1, 2],
  ],
  [
    [4, 0, 4, 1],
    [5, 1, 2, 1],
  ],
];

/** A little pixel face made from a name, for people without a picture. */
const PixelAvatar = React.forwardRef<SVGSVGElement, PixelAvatarProps>(
  ({ className, seed, label, ...props }, ref) => {
    const code = hash(seed);
    const hue = code % 360;
    const pick = (list: Rect[][], shift: number) => list[(code >>> shift) % list.length] ?? [];
    const layers = [
      { name: "top", fill: `oklch(0.42 0.12 ${(hue + 40) % 360})`, rects: pick(TOPS, 9) },
      { name: "eyes", fill: "oklch(0.2 0.03 280)", rects: pick(EYES, 14) },
      { name: "mouth", fill: "oklch(0.2 0.03 280)", rects: pick(MOUTHS, 19) },
    ];

    return (
      // biome-ignore lint/a11y/noSvgWithoutTitle: named by `label`, and hidden from assistive tech without one
      <svg
        ref={ref}
        data-slot="pixel-avatar"
        viewBox="0 0 12 12"
        shapeRendering="crispEdges"
        className={cn("size-10 shrink-0 rounded-[25%]", className)}
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
        {...props}
      >
        <rect width="12" height="12" fill={`oklch(0.78 0.14 ${hue})`} />
        <rect y="10" width="12" height="2" fill={`oklch(0.7 0.15 ${hue})`} />
        {layers.map((layer) =>
          layer.rects.map(([x, y, width, height]) => (
            <rect
              key={`${layer.name}-${x}-${y}`}
              x={x}
              y={y}
              width={width}
              height={height}
              fill={layer.fill}
            />
          ))
        )}
      </svg>
    );
  }
);
PixelAvatar.displayName = "PixelAvatar";

export { PixelAvatar };
