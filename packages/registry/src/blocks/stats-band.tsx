"use client";

import * as React from "react";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { AppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";

const OPENED = 94;
const dots = Array.from({ length: 100 }, (_, i) => i + 1);

const stats: {
  value: number;
  label: string;
  format?: Intl.NumberFormatOptions;
  suffix?: string;
}[] = [
  { value: 2400, label: "teams read one every week" },
  { value: 11, suffix: " min", label: "to write it, from 38 million rows" },
  {
    value: 0.004,
    format: { style: "percent", minimumFractionDigits: 1 },
    label: "of causes corrected by a reader",
  },
];

/** One figure drawn dot by dot, beside three that roll up to their value. */
export default function StatsBand() {
  const figureRef = React.useRef<HTMLDivElement>(null);
  const [seen, setSeen] = React.useState(false);

  React.useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(figure);
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="stats-title" className="bg-background py-20 text-foreground sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <h2 id="stats-title" className="sr-only">
          <AppName fallback="Your app" /> in numbers
        </h2>
        <div className="grid border-y lg:grid-cols-2">
          <div ref={figureRef} className="py-12 lg:border-e lg:py-16 lg:pe-16">
            <div aria-hidden="true" className="grid grid-cols-20 gap-1.5 sm:gap-2">
              {dots.map((dot) => (
                <span
                  key={dot}
                  style={{ transitionDelay: `${dot * 9}ms` }}
                  className={cn(
                    "aspect-square rounded-full transition-colors duration-500",
                    seen && dot <= OPENED ? "bg-primary" : "bg-muted"
                  )}
                />
              ))}
            </div>
            <p className="mt-12">
              <AnimatedNumber
                value={OPENED / 100}
                from={0}
                format={{ style: "percent" }}
                className="block font-medium text-7xl tracking-[-0.05em] sm:text-8xl"
              />
              <span className="mt-3 block max-w-xs text-pretty text-lg text-muted-foreground">
                of briefs are opened before noon on Monday
              </span>
            </p>
          </div>

          <ul className="divide-y border-t lg:border-t-0">
            {stats.map((stat) => (
              <li
                key={stat.label}
                className="flex flex-col justify-center py-9 lg:h-1/3 lg:py-0 lg:ps-16"
              >
                <AnimatedNumber
                  value={stat.value}
                  from={0}
                  format={stat.format}
                  suffix={stat.suffix}
                  className="font-medium text-5xl tracking-[-0.04em] sm:text-6xl"
                />
                <span className="mt-2 text-muted-foreground">{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
