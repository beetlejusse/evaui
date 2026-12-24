"use client";

import * as React from "react";

/** The time where you are, so visitors know whether to expect an answer. */
export function LocalTime({ zone, city }: { zone: string; city: string }) {
  const [time, setTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 10_000);
    return () => clearInterval(timer);
  }, [zone]);

  return (
    <span>
      <span className="tabular-nums">{time ?? "--:--"}</span> in {city}
    </span>
  );
}
