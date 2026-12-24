import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentType } from "react";

import {
  BentoCard,
  BentoCardDescription,
  BentoCardHeader,
  BentoCardMedia,
  BentoCardTitle,
  BentoGrid,
} from "@/components/ui/bento-grid";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

const causes = [
  { name: "New pricing page", detail: "Live since Tuesday", share: 94 },
  { name: "Newsletter", detail: "Sent on Wednesday", share: 4 },
  { name: "School holidays", detail: "In two markets", share: 2 },
];

/** Three candidates for one change, weighed against each other. */
function CauseGraphic() {
  return (
    <div className="flex h-full items-center gap-10 px-6 pt-8 sm:px-10">
      <p className="hidden shrink-0 sm:block">
        <span className="block text-muted-foreground text-sm">Sign-ups</span>
        <span className="block font-semibold text-6xl tracking-[-0.05em]">+12%</span>
      </p>
      <ul className="w-full space-y-4">
        {causes.map((cause, index) => (
          <li key={cause.name}>
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className={cn(index > 0 && "text-muted-foreground")}>
                {cause.name}
                <span className="ms-2 hidden text-muted-foreground md:inline">{cause.detail}</span>
              </span>
              <span className="tabular-nums">{cause.share}%</span>
            </div>
            <span className="mt-2 block h-2 rounded-full bg-muted">
              <span
                className={cn(
                  "block h-full rounded-full",
                  index === 0 ? "bg-primary" : "bg-muted-foreground/50"
                )}
                style={{ width: `${cause.share}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const days = [0, 9, -6, 12, -10, 5, 14, -8, 3, -13, 8, -4, 58, 6, -9, 10, -3];

/** A noisy line inside its usual range, and the one day that left it. */
function NoiseGraphic() {
  const points = days.map((value, i) => ({ x: 8 + i * 17.75, y: 120 - value * 1.3 }));
  const outlier = points[days.indexOf(58)] ?? { x: 0, y: 0 };
  return (
    <svg
      viewBox="0 0 300 170"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <rect y="96" width="300" height="46" fill="currentColor" fillOpacity="0.06" />
      <path
        d="M0 96.500H300M0 141.500H300"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeDasharray="3 5"
      />
      <path
        d={`M${points.map(({ x, y }) => `${x} ${y}`).join("L")}`}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx={outlier.x} cy={outlier.y} r="11" fill="var(--primary)" fillOpacity="0.2" />
      <circle cx={outlier.x} cy={outlier.y} r="4.5" fill="var(--primary)" />
    </svg>
  );
}

/** A correction in plain words, and what the product makes of it. */
function ReplyGraphic() {
  return (
    <div className="flex h-full flex-col justify-end gap-2.5 px-6 pt-8 text-sm">
      <p className="max-w-[16rem] self-end rounded-2xl rounded-ee-md bg-primary px-4 py-2.5 text-primary-foreground">
        The dip on the 3rd was our outage. Ignore it.
      </p>
      <p className="max-w-[16rem] self-start rounded-2xl rounded-es-md bg-muted px-4 py-2.5">
        Noted. December 3 is out of the averages from the next brief on.
      </p>
    </div>
  );
}

const lines = [92, 100, 86, 64];

/** A single sheet of paper, with the older ones behind it. */
function PageGraphic() {
  return (
    <div className="absolute inset-x-0 top-8 bottom-0 flex justify-center">
      <span className="absolute top-0 h-full w-44 rounded-t-lg border bg-muted/40" />
      <span className="absolute top-2.5 h-full w-48 rounded-t-lg border bg-muted/70" />
      <div className="absolute top-5 h-full w-52 rounded-t-lg border bg-background p-5 shadow-lg">
        <span className="block h-1.5 w-12 rounded-full bg-primary" />
        <span className="mt-3 block h-3 w-4/5 rounded-full bg-foreground/70" />
        <span className="mt-1.5 block h-3 w-1/2 rounded-full bg-foreground/70" />
        {lines.map((width) => (
          <span
            key={width}
            style={{ width: `${width}%` }}
            className="mt-2.5 block h-1.5 rounded-full bg-foreground/15 first-of-type:mt-5"
          />
        ))}
      </div>
    </div>
  );
}

const permissions = [
  { name: "select", allowed: true },
  { name: "insert", allowed: false },
  { name: "update", allowed: false },
  { name: "delete", allowed: false },
];

/** What the database key may do, which is one thing. */
function AccessGraphic() {
  return (
    <ul className="mx-6 mt-8 divide-y rounded-lg border bg-background font-mono text-sm">
      {permissions.map((permission) => (
        <li
          key={permission.name}
          className={cn(
            "flex items-center justify-between px-4 py-2",
            !permission.allowed && "text-muted-foreground/60 line-through"
          )}
        >
          {permission.name}
          <HugeiconsIcon
            icon={permission.allowed ? Tick02Icon : Cancel01Icon}
            strokeWidth={2.2}
            className={cn("size-4", permission.allowed && "text-primary")}
          />
        </li>
      ))}
    </ul>
  );
}

const features: { title: string; text: string; Graphic: ComponentType; span?: number }[] = [
  {
    title: "It names the cause",
    text: "Deploys, campaigns, prices, and holidays are weighed against every change, and the likeliest one is written down with how sure we are.",
    Graphic: CauseGraphic,
    span: 2,
  },
  {
    title: "It leaves out the noise",
    text: "Each metric is judged by its own history, season included. Most weeks most numbers stay out.",
    Graphic: NoiseGraphic,
  },
  {
    title: "You can talk back",
    text: "Reply to the email in plain words. The next brief remembers.",
    Graphic: ReplyGraphic,
  },
  {
    title: "It fits on a page",
    text: "If a week needs two, something else gets cut. That is the whole idea.",
    Graphic: PageGraphic,
  },
  {
    title: "It can only read",
    text: "One read-only key per source, limited to the tables you pick.",
    Graphic: AccessGraphic,
  },
];

/** Five features on one grid, each with a small drawing of the thing itself. */
export default function FeaturesBento() {
  return (
    <section
      aria-labelledby="features-title"
      className="bg-background py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2
          id="features-title"
          className="max-w-2xl text-balance font-semibold text-4xl tracking-tight sm:text-5xl"
        >
          Everything a good analyst does before you ask
        </h2>
        <Reveal className="mt-12">
          <BentoGrid className="auto-rows-[21rem] gap-4">
            {features.map(({ title, text, Graphic, span }) => (
              <BentoCard key={title} colSpan={span}>
                <BentoCardMedia aria-hidden="true">
                  <Graphic />
                </BentoCardMedia>
                <BentoCardHeader>
                  <BentoCardTitle asChild>
                    <h3>{title}</h3>
                  </BentoCardTitle>
                  <BentoCardDescription>{text}</BentoCardDescription>
                </BentoCardHeader>
              </BentoCard>
            ))}
          </BentoGrid>
        </Reveal>
      </div>
    </section>
  );
}
