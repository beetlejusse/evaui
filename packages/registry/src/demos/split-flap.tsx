"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { SplitFlap } from "@/components/ui/split-flap";

import type { DemoMap } from "./types";

const places = ["LISBON", "OSLO", "KYOTO", "NAIROBI", "LIMA"];

function SplitFlapDemo() {
  const [count, setCount] = React.useState(8342);
  return (
    <div className="flex flex-col items-center gap-6">
      <SplitFlap value={count.toLocaleString("en-US")} length={7} className="text-5xl" />
      <Button variant="outline" size="sm" onClick={() => setCount((value) => value + 137)}>
        Add 137
      </Button>
    </div>
  );
}

function SplitFlapWordsDemo() {
  const [index, setIndex] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-6">
      <SplitFlap value={places[index] ?? ""} length={7} align="start" />
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIndex((value) => (value + 1) % places.length)}
      >
        Next departure
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  "split-flap": SplitFlapDemo,
  "split-flap-words": SplitFlapWordsDemo,
};

export default demos;
