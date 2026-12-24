"use client";

import { Download04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { ShareCard, type ShareCardFormat, type ShareCardScene } from "@/components/ui/share-card";
import { SwatchPicker } from "@/components/ui/swatch-picker";

const swatches = [
  { value: "blue", label: "Blue", color: "oklch(0.6 0.2 260)" },
  { value: "orange", label: "Orange", color: "oklch(0.68 0.18 50)" },
  { value: "rose", label: "Rose", color: "oklch(0.62 0.21 15)" },
  { value: "violet", label: "Violet", color: "oklch(0.6 0.2 300)" },
  { value: "green", label: "Green", color: "oklch(0.68 0.16 155)" },
];

/** Pick a size, a scene and a color, and take the picture with you. */
export default function ShareStudio() {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [format, setFormat] = React.useState<ShareCardFormat>("wide");
  const [scene, setScene] = React.useState<ShareCardScene>("waves");
  const [color, setColor] = React.useState("blue");
  const id = React.useId();

  const download = () =>
    ref.current?.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `year-in-tokens-${format}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });

  return (
    <section aria-labelledby={`${id}-title`} className="bg-background py-16 text-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid place-items-center rounded-2xl border bg-[conic-gradient(var(--muted)_25%,transparent_0_50%,var(--muted)_0_75%,transparent_0)] bg-size-[20px_20px] p-6 sm:p-10">
          <ShareCard
            ref={ref}
            name="Mira Halvorsen"
            handle="@mira"
            caption="Tokens this year"
            value="8.4B"
            stats={[
              { label: "spend", value: "$920" },
              { label: "streak", value: "26 days" },
              { label: "rank", value: "#8" },
            ]}
            series={[6, 5, 3, 0, 7, 8, 7, 6, 2, 21, 13, 25, 7, 6, 2, 5, 4, 2, 6, 10, 14, 3, 5, 3]}
            footer="cinder.example/mira"
            format={format}
            scene={scene}
            accent={swatches.find((swatch) => swatch.value === color)?.color}
            className={format === "wide" ? undefined : "max-w-sm"}
          />
        </div>
        <div>
          <h2 id={`${id}-title`} className="font-medium text-3xl tracking-tight">
            Your card, ready to post
          </h2>
          <p className="mt-3 text-pretty text-muted-foreground">
            Wide for link previews, square or portrait for a feed. The picture is drawn on your
            device.
          </p>
          <div className="mt-8 grid justify-items-start gap-6 text-sm">
            <div className="grid gap-2">
              <span id={`${id}-format`} className="font-medium">
                Size
              </span>
              <SegmentedControl
                aria-labelledby={`${id}-format`}
                value={format}
                onValueChange={(next) => setFormat(next as ShareCardFormat)}
              >
                <SegmentedControlItem value="wide">Wide</SegmentedControlItem>
                <SegmentedControlItem value="square">Square</SegmentedControlItem>
                <SegmentedControlItem value="portrait">Portrait</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <div className="grid gap-2">
              <span id={`${id}-scene`} className="font-medium">
                Scene
              </span>
              <SegmentedControl
                aria-labelledby={`${id}-scene`}
                value={scene}
                onValueChange={(next) => setScene(next as ShareCardScene)}
              >
                <SegmentedControlItem value="waves">Waves</SegmentedControlItem>
                <SegmentedControlItem value="dunes">Dunes</SegmentedControlItem>
                <SegmentedControlItem value="orbit">Orbit</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <div className="grid gap-2">
              <span id={`${id}-color`} className="font-medium">
                Color
              </span>
              <SwatchPicker
                aria-labelledby={`${id}-color`}
                swatches={swatches}
                value={color}
                onValueChange={setColor}
              />
            </div>
            <Button onClick={download}>
              <HugeiconsIcon icon={Download04Icon} strokeWidth={2} aria-hidden="true" />
              Download PNG
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
