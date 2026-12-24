"use client";

import * as React from "react";

import {
  LedgerCover,
  ModulesCover,
  RouteCover,
  SignalCover,
  StackCover,
} from "@/components/portfolio/covers";
import { cn } from "@/lib/utils";

const projects = [
  { name: "Halverson", kind: "Design system", year: 2026, href: "#halverson", Cover: ModulesCover },
  { name: "Oakline", kind: "Banking app", year: 2025, href: "#oakline", Cover: LedgerCover },
  { name: "Kestrel", kind: "Flight planning", year: 2025, href: "#kestrel", Cover: RouteCover },
  { name: "Meridian", kind: "Identity, web", year: 2024, href: "#meridian", Cover: SignalCover },
  { name: "Foldspace", kind: "Developer tools", year: 2023, href: "#foldspace", Cover: StackCover },
];

/**
 * A list of projects beside one frame. Pointing at a name, or reaching it
 * with the keyboard, fills the frame with its cover from the bottom up. On
 * small screens every project simply shows its own cover.
 */
export function WorkIndex() {
  const [shown, setShown] = React.useState({ current: 0, previous: -1 });

  const show = (index: number) =>
    setShown((state) =>
      state.current === index ? state : { current: index, previous: state.current }
    );

  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
      <ul className="lg:border-t">
        {projects.map(({ name, kind, year, href, Cover }, index) => (
          <li key={name} className="mb-12 lg:mb-0 lg:border-b">
            <a
              href={href}
              onPointerEnter={(event) => event.pointerType !== "touch" && show(index)}
              onFocus={() => show(index)}
              className="group block rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span className="mb-4 block aspect-[4/5] overflow-hidden rounded-2xl sm:aspect-[16/10] lg:hidden">
                <Cover />
              </span>
              <span className="flex items-baseline justify-between gap-6 lg:py-7">
                <span
                  className={cn(
                    "font-semibold text-3xl tracking-[-0.04em] transition-colors duration-300 sm:text-5xl lg:text-7xl",
                    shown.current !== index && "lg:text-muted-foreground/45"
                  )}
                >
                  {name}
                </span>
                <span className="shrink-0 text-end text-muted-foreground text-sm leading-relaxed">
                  <span className="block text-foreground">{kind}</span>
                  {year}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <div aria-hidden="true" className="hidden lg:block">
        <div className="sticky top-24 aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
          {projects.map(({ name, Cover }, index) => (
            <div
              key={name}
              className={cn(
                "absolute inset-0 transition-[clip-path] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                index === shown.current
                  ? "z-20 [clip-path:inset(0)]"
                  : index === shown.previous
                    ? "z-10 [clip-path:inset(0)] transition-none"
                    : "[clip-path:inset(100%_0_0)] transition-none"
              )}
            >
              <Cover />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
