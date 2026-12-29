import { getBlockEntries, getPublicEntries, getTemplateEntries } from "@evaui/registry/registry";

import { ArrowUpRight } from "@/components/icons";
import { CoffeeCup } from "@/components/site/coffee";
import { siteConfig } from "@/config/site";

/** A row of dots between a line's name and its price, on the narrow receipt only. */
function Leader() {
  return (
    <span
      aria-hidden
      className="min-w-4 flex-1 translate-y-1 border-muted-foreground/40 border-b border-dotted xl:hidden"
    />
  );
}

/**
 * The footer's bill: everything in the library, priced at nothing, and one
 * optional way to say thanks. On wide screens it is a ruled strip of cells,
 * like the top bar; on narrow ones, a short receipt with dotted leaders.
 * The counts are read from the registry, so the bill is always current.
 */
export function CoffeeBill() {
  const lines = [
    { count: getPublicEntries().length, label: "components" },
    { count: getBlockEntries().length, label: "blocks" },
    { count: getTemplateEntries().length, label: "templates" },
  ];

  return (
    <section aria-label="Support EvaUI" className="pb-12 lg:pb-14">
      <p className="max-w-md text-pretty text-muted-foreground text-sm leading-relaxed xl:max-w-none">
        <span className="text-foreground">EvaUI is free and open source.</span> If it saved you an
        afternoon, a coffee keeps it going.
      </p>
      <div className="mt-4 flex max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-background/40 font-mono text-xs uppercase tracking-[0.14em] xl:h-14 xl:max-w-none xl:flex-row xl:items-stretch">
        <ul className="flex flex-col xl:flex-1 xl:flex-row xl:items-stretch">
          {lines.map(({ count, label }) => (
            <li
              key={label}
              className="flex items-center gap-3 border-border/70 px-5 py-3 xl:flex-1 xl:justify-between xl:border-r xl:py-0"
            >
              <span className="text-muted-foreground">
                <span className="text-foreground tabular-nums">{count}</span> {label}
              </span>
              <Leader />
              <span aria-hidden className="text-muted-foreground tabular-nums">
                0.00
              </span>
              <span className="sr-only">free</span>
            </li>
          ))}
        </ul>
        <a
          href={siteConfig.links.coffee}
          target="_blank"
          rel="noreferrer"
          className="steam-host group/coffee relative flex items-center justify-center gap-2.5 overflow-hidden border-border/70 border-t bg-accent/50 px-6 py-3.5 font-semibold text-foreground outline-hidden transition-colors duration-300 hover:text-brand-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset xl:border-t-0 xl:py-0"
        >
          <span
            aria-hidden
            className="absolute inset-0 origin-bottom scale-y-0 bg-brand transition-transform duration-300 ease-out group-hover/coffee:scale-y-100"
          />
          <CoffeeCup className="relative size-4" />
          <span className="relative">Buy me a coffee</span>
          <ArrowUpRight size={14} className="relative" />
        </a>
      </div>
    </section>
  );
}
