"use client";

import * as React from "react";

import { Marquee } from "@/components/ui/marquee";
import { MotionToggle } from "@/components/ui/motion-toggle";

/** Placeholder marks. Swap each one for a customer logo as an inline SVG. */
const logos = [
  { name: "Halverson", mark: "M4 4h6v16H4zM14 4h6v16h-6z", type: "font-semibold tracking-tight" },
  {
    name: "oakline",
    mark: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z",
    type: "font-medium tracking-tighter",
  },
  {
    name: "PILCROW",
    mark: "M9 3h11v3h-3v15h-3V6h-2v15H9v-9a4.5 4.5 0 0 1 0-9Z",
    type: "font-medium text-base tracking-[0.2em]",
  },
  { name: "Meridian", mark: "M12 2 22 12 12 22 2 12Zm0 5-5 5 5 5 5-5Z", type: "font-serif italic" },
  { name: "foldspace", mark: "M3 3h18L3 21Zm18 6v12H9Z", type: "font-mono text-base" },
  {
    name: "Kestrel",
    mark: "M2 12c6 0 10-4 10-10 0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10Z",
    type: "font-bold tracking-tight",
  },
  { name: "Sundry & Co", mark: "M3 11h18v2H3zM3 5h12v2H3zM9 17h12v2H9z", type: "font-serif" },
];

/** One ruled line of customer logos, with a way to stop it. */
export default function LogoCloud() {
  const [paused, setPaused] = React.useState(false);

  return (
    <section aria-labelledby="logos-title" className="bg-background py-16 text-foreground sm:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-[minmax(0,1fr)] border-y sm:grid-cols-[15rem_minmax(0,1fr)]">
          <h2
            id="logos-title"
            className="text-balance border-b py-6 pe-6 font-medium text-muted-foreground text-sm leading-relaxed sm:border-e sm:border-b-0"
          >
            Teams that start the week with a written brief
          </h2>
          <div className="flex items-center">
            <Marquee
              paused={paused}
              pauseOnHover
              duration={36}
              gap="3.5rem"
              className="min-w-0 flex-1 py-7"
            >
              {logos.map((logo) => (
                <span
                  key={logo.name}
                  className="inline-flex items-center gap-2.5 whitespace-nowrap text-foreground/70 text-lg"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    fillRule="evenodd"
                    aria-hidden="true"
                    className="size-5"
                  >
                    <path d={logo.mark} />
                  </svg>
                  <span className={logo.type}>{logo.name}</span>
                </span>
              ))}
            </Marquee>
            <MotionToggle
              paused={paused}
              onPausedChange={setPaused}
              label="logos"
              className="ms-4"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
