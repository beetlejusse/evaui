"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { NixieDisplay } from "@/components/ui/nixie-display";

import type { DemoMap } from "./types";

/** The time of day as HH:MM:SS, or null before the page has mounted. */
function useClock() {
  const [time, setTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    const read = () => {
      const now = new Date();
      setTime(
        [now.getHours(), now.getMinutes(), now.getSeconds()]
          .map((part) => String(part).padStart(2, "0"))
          .join(":")
      );
    };
    read();
    const timer = setInterval(read, 1000);
    return () => clearInterval(timer);
  }, []);

  return time;
}

/** The dark plinth the tubes stand on. */
function Plinth({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl bg-[linear-gradient(oklch(0.25_0.012_60),oklch(0.17_0.01_60))] shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_12px_30px_-12px_rgb(0_0_0/0.6)] ring-1 ring-black/40 ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

function NixieDisplayDemo() {
  const time = useClock();

  return (
    <Plinth className="@md:px-7 px-4 @md:pt-6 pt-4 @md:pb-5 pb-3">
      {/* The clock is dark until the browser knows the time. */}
      <NixieDisplay
        value={time ?? "00:00:00"}
        off={time === null}
        aria-label={time ? `Time, ${time.slice(0, 5)}` : "Clock"}
        className="@md:text-[2.75rem] @sm:text-[2.1rem] text-[1.6rem]"
      />
    </Plinth>
  );
}

function NixieDisplayCounterDemo() {
  const [count, setCount] = React.useState(128);
  const clamp = (next: number) => Math.min(9999, Math.max(0, next));

  return (
    <div className="flex flex-col items-center gap-6">
      <Plinth className="px-5 pt-4 pb-3">
        <NixieDisplay value={count} digits={4} padWith="zero" aria-label={`Count, ${count}`} />
      </Plinth>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={() => setCount((value) => clamp(value - 1))}>
          Subtract 1
        </Button>
        <Button variant="outline" onClick={() => setCount((value) => clamp(value + 1))}>
          Add 1
        </Button>
        <Button variant="outline" onClick={() => setCount((value) => clamp(value + 111))}>
          Add 111
        </Button>
      </div>
      {/* The display is an image, so the change is announced here. */}
      <p role="status" className="sr-only">
        {count}
      </p>
    </div>
  );
}

function NixieDisplayColorsDemo() {
  const [off, setOff] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-end justify-center gap-4">
        <Plinth className="px-4 pt-3 pb-2">
          <NixieDisplay value="-12.5" size="sm" flicker off={off} aria-label="Minus 12.5 degrees" />
        </Plinth>
        <Plinth className="px-4 pt-3 pb-2">
          <NixieDisplay
            value="3.1416"
            size="sm"
            color="oklch(0.72 0.17 285)"
            flicker
            off={off}
            aria-label="Pi, 3.1416"
          />
        </Plinth>
        <Plinth className="px-4 pt-3 pb-2">
          <NixieDisplay
            value="07 42"
            size="sm"
            color="oklch(0.8 0.17 160)"
            flicker
            off={off}
            aria-label="Platform 7, 42 minutes"
          />
        </Plinth>
      </div>
      <Button variant="outline" onClick={() => setOff((value) => !value)}>
        {off ? "Switch on" : "Switch off"}
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  "nixie-display": NixieDisplayDemo,
  "nixie-display-counter": NixieDisplayCounterDemo,
  "nixie-display-colors": NixieDisplayColorsDemo,
};

export default demos;
