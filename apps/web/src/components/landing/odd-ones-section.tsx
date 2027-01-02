import { getPublicEntries } from "@evaui/registry/registry";
import Link from "next/link";

import { OddOnes } from "@/components/landing/odd-ones";
import { SplitHeading } from "@/components/motion/split-heading";

/** Shown on the panels, so left out of "the other ones". */
const shown = new Set(["split-flap", "day-arc", "balance-scale"]);

export function OddOnesSection() {
  const names = getPublicEntries()
    .filter((entry) => !shown.has(entry.item.name))
    .map((entry) => ({ name: entry.item.name, title: entry.item.title ?? entry.item.name }));

  return (
    <section id="components" className="relative w-full px-2 sm:px-[1.2%]">
      <div className="flex flex-col gap-5 px-3 pt-24 pb-10 sm:px-6 md:pt-36 md:pb-14 lg:flex-row lg:items-end lg:justify-between">
        <SplitHeading
          as="h2"
          className="font-bold text-5xl leading-[0.92] tracking-[-0.035em] sm:text-7xl lg:text-8xl"
          segments={[{ text: "Start with" }, { break: true }, { text: "the odd ones." }]}
        />
        <p className="max-w-sm text-pretty text-base text-muted-foreground leading-relaxed lg:text-lg">
          Every kit has a button. These are the ones people send to a friend. All of them work with
          a keyboard and sit still for{" "}
          <Link
            href="/components/motion-toggle"
            className="text-foreground underline decoration-muted-foreground/50 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            reduced motion
          </Link>
          .
        </p>
      </div>
      <OddOnes names={names} />
    </section>
  );
}
