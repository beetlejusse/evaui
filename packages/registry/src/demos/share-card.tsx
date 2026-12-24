"use client";

import { Download04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { ShareCard } from "@/components/ui/share-card";

import type { DemoMap } from "./types";

const card = {
  name: "Mira Halvorsen",
  handle: "@mira",
  caption: "Tokens this year",
  value: "8.4B",
  stats: [
    { label: "spend", value: "$920" },
    { label: "streak", value: "26 days" },
    { label: "rank", value: "#8" },
  ],
  series: [6, 5, 3, 0, 7, 8, 7, 6, 2, 21, 13, 25, 7, 6, 2, 5, 4, 2, 6, 10, 14, 3, 5, 3],
  footer: "evaui.tech",
};

function ShareCardDemo() {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const download = () =>
    ref.current?.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "share-card.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-5">
      <ShareCard ref={ref} {...card} />
      <Button variant="outline" size="sm" onClick={download}>
        <HugeiconsIcon icon={Download04Icon} strokeWidth={2} aria-hidden="true" />
        Download PNG
      </Button>
    </div>
  );
}

function ShareCardScenesDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <ShareCard {...card} scene="dunes" accent="oklch(0.68 0.18 50)" />
      <ShareCard {...card} scene="orbit" accent="oklch(0.6 0.2 290)" />
    </div>
  );
}

function ShareCardFormatsDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-2 items-start gap-4">
      <ShareCard {...card} format="square" accent="oklch(0.62 0.2 260)" />
      <ShareCard {...card} format="portrait" scene="dunes" />
    </div>
  );
}

const demos: DemoMap = {
  "share-card": ShareCardDemo,
  "share-card-scenes": ShareCardScenesDemo,
  "share-card-formats": ShareCardFormatsDemo,
};

export default demos;
