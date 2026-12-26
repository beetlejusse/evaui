"use client";

import * as React from "react";

import { AnimatedNumber } from "@/components/ui/animated-number";

const MINUTE = 60_000;

function split(milliseconds: number) {
  const minutes = Math.ceil(Math.max(0, milliseconds) / MINUTE);
  return [
    { unit: "days", value: Math.floor(minutes / 1440) },
    { unit: "hours", value: Math.floor((minutes % 1440) / 60) },
    { unit: "minutes", value: minutes % 60 },
  ];
}

/** Time left until a date, to the minute. Starts counting in the browser. */
export function Countdown({ to }: { to: string }) {
  const target = Date.parse(to);
  const [now, setNow] = React.useState<number | null>(null);

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      timer = setTimeout(tick, MINUTE - (current % MINUTE));
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  if (now !== null && now >= target) {
    return <p className="font-medium text-2xl tracking-tight">Open now</p>;
  }

  return (
    <div role="timer" aria-label="Time until launch" className="flex items-baseline gap-5 sm:gap-7">
      {split(now === null ? 0 : target - now).map(({ unit, value }) => (
        <p key={unit} className="flex items-baseline gap-1.5">
          <span className="font-medium text-2xl tabular-nums tracking-tight sm:text-3xl">
            {now === null ? (
              "--"
            ) : (
              <AnimatedNumber value={value} format={{ minimumIntegerDigits: 2 }} />
            )}
          </span>
          <span className="text-muted-foreground text-sm">{unit}</span>
        </p>
      ))}
    </div>
  );
}
