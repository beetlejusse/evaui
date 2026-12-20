"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { CompareSlider } from "@/components/ui/compare-slider";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

/** Yosemite Valley at dusk. Photo by Bailey Zindel on Unsplash. */
const valley =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=80&auto=format&fit=crop";

function Photo({ graded }: { graded: boolean }) {
  return (
    <img
      src={valley}
      alt={
        graded
          ? "A river running through a valley of pines under a pink sky, in color"
          : "The same valley in black and white"
      }
      width={1600}
      height={900}
      loading="lazy"
      decoding="async"
      className={cn(
        "aspect-video w-full object-cover",
        !graded && "brightness-105 contrast-[1.1] grayscale"
      )}
    />
  );
}

function CompareSliderDemo() {
  return (
    <CompareSlider
      aria-label="Black and white, and color"
      defaultValue={46}
      before={<Photo graded={false} />}
      after={<Photo graded />}
      beforeLabel="Mono"
      afterLabel="Color"
      className="w-full max-w-3xl"
    />
  );
}

/** One layout, drawn as a wireframe or as the finished interface. */
function Interface({ finished }: { finished: boolean }) {
  const line = { fill: "none", stroke: "var(--muted-foreground)", strokeOpacity: 0.55 };
  const box = finished ? { fill: "var(--card)", stroke: "var(--border)" } : line;
  const text = (share: number) =>
    finished
      ? { fill: "var(--foreground)", fillOpacity: share }
      : { fill: "var(--muted-foreground)", fillOpacity: 0.3 };
  const bars = [44, 62, 38, 78, 56, 92, 70, 104, 84, 118, 96, 132];
  return (
    <svg
      viewBox="0 0 720 420"
      role="img"
      aria-label={finished ? "The finished dashboard" : "A wireframe of a dashboard"}
      className="w-full bg-background"
    >
      {finished ? <rect width="150" height="420" fill="var(--card)" /> : null}
      <path d="M150.5 0v420" {...(finished ? { stroke: "var(--border)" } : line)} />
      <rect
        x="24"
        y="26"
        width="22"
        height="22"
        rx="6"
        {...(finished ? { fill: "var(--primary)" } : line)}
      />
      <rect x="56" y="32" width="58" height="10" rx="5" {...text(0.9)} />
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          {finished && row === 0 ? (
            <rect
              x="14"
              y="76"
              width="122"
              height="32"
              rx="8"
              fill="var(--primary)"
              fillOpacity="0.14"
            />
          ) : null}
          <circle
            cx="34"
            cy={92 + row * 38}
            r="6"
            {...(finished
              ? { fill: row === 0 ? "var(--primary)" : "var(--muted-foreground)" }
              : line)}
          />
          <rect
            x="52"
            y={88 + row * 38}
            width={[46, 62, 40, 56, 34][row]}
            height="8"
            rx="4"
            {...text(row === 0 ? 0.9 : 0.5)}
          />
        </g>
      ))}
      <rect x="178" y="30" width="130" height="16" rx="8" {...text(0.92)} />
      <rect
        x="600"
        y="24"
        width="92"
        height="28"
        rx="8"
        {...(finished ? { fill: "var(--primary)" } : line)}
      />
      <rect
        x="622"
        y="34"
        width="48"
        height="8"
        rx="4"
        fill={finished ? "var(--primary-foreground)" : "var(--muted-foreground)"}
        fillOpacity={finished ? 0.95 : 0.3}
      />
      {[0, 1, 2].map((card) => (
        <g key={card}>
          <rect x={178 + card * 175} y="76" width="163" height="84" rx="12" {...box} />
          <rect x={194 + card * 175} y="94" width="60" height="8" rx="4" {...text(0.45)} />
          <rect
            x={194 + card * 175}
            y="114"
            width={[84, 66, 74][card]}
            height="18"
            rx="9"
            {...text(0.92)}
          />
          <rect
            x={194 + card * 175}
            y="142"
            width="40"
            height="7"
            rx="3.5"
            {...(finished
              ? { fill: ["var(--chart-2)", "var(--chart-5)", "var(--chart-2)"][card] }
              : text(0.3))}
          />
        </g>
      ))}
      <rect x="178" y="176" width="338" height="220" rx="12" {...box} />
      <rect x="196" y="196" width="90" height="10" rx="5" {...text(0.85)} />
      {bars.map((height, i) => (
        <rect
          key={height}
          x={198 + i * 25.4}
          y={376 - height}
          width="15"
          height={height}
          rx="4"
          {...(finished ? { fill: "var(--primary)", fillOpacity: 0.35 + i * 0.055 } : line)}
        />
      ))}
      <rect x="528" y="176" width="163" height="220" rx="12" {...box} />
      <rect x="544" y="196" width="70" height="10" rx="5" {...text(0.85)} />
      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          <circle
            cx="556"
            cy={236 + row * 40}
            r="12"
            {...(finished ? { fill: `var(--chart-${row + 1})`, fillOpacity: 0.85 } : line)}
          />
          <rect
            x="578"
            y={227 + row * 40}
            width={[78, 60, 88, 68][row]}
            height="8"
            rx="4"
            {...text(0.8)}
          />
          <rect
            x="578"
            y={240 + row * 40}
            width={[50, 66, 42, 54][row]}
            height="7"
            rx="3.5"
            {...text(0.35)}
          />
        </g>
      ))}
    </svg>
  );
}

function CompareSliderWireframeDemo() {
  const [value, setValue] = React.useState(38);
  return (
    <div className="w-full max-w-2xl">
      <CompareSlider
        aria-label="Wireframe and finished interface"
        value={value}
        onValueChange={setValue}
        before={<Interface finished={false} />}
        after={<Interface finished />}
      />
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setValue(100)}>
          Wireframe
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue(50)}>
          Side by side
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue(0)}>
          Finished
        </Button>
      </div>
    </div>
  );
}

const receipt = [
  { text: ["Kaffebrenneriet", ""], tag: "Merchant" },
  { text: ["17.12.2026  08:42", ""], tag: "Date" },
  { text: ["2 Filter coffee", "84.00"], tag: "Item" },
  { text: ["1 Cardamom bun", "42.00"], tag: "Item" },
  { text: ["1 Oat porridge", "69.00"], tag: "Item" },
  { text: ["Total NOK", "195.00"], tag: "Total" },
  { text: ["Card **** 1815", ""], tag: "Payment" },
];

function Receipt({ parsed }: { parsed: boolean }) {
  return (
    <div
      className={
        parsed
          ? "bg-card px-6 py-7 font-mono text-card-foreground text-sm"
          : "bg-[oklch(0.96_0.012_85)] px-6 py-7 font-mono text-[oklch(0.35_0.02_60)] text-sm"
      }
    >
      {receipt.map((row) => (
        <p key={row.text[0]} className="flex h-11 items-center justify-between gap-2.5">
          <span
            className={parsed ? "rounded-md bg-primary/12 px-2 py-1 text-primary" : "px-2 py-1"}
          >
            {row.text[0]}
          </span>
          {parsed ? (
            <span className="me-auto font-sans text-muted-foreground text-xs">{row.tag}</span>
          ) : null}
          <span className="tabular-nums">{row.text[1]}</span>
        </p>
      ))}
    </div>
  );
}

function CompareSliderVerticalDemo() {
  return (
    <CompareSlider
      orientation="vertical"
      aria-label="Receipt and the data read from it"
      defaultValue={56}
      before={<Receipt parsed />}
      after={<Receipt parsed={false} />}
      className="w-full max-w-sm"
    />
  );
}

const demos: DemoMap = {
  "compare-slider": CompareSliderDemo,
  "compare-slider-wireframe": CompareSliderWireframeDemo,
  "compare-slider-vertical": CompareSliderVerticalDemo,
};

export default demos;
