export interface CategoryLink {
  category: string;
  /** Where the category starts on this page, e.g. `#forms`. */
  href: string;
  count: number;
}

/** Jumps to each category of a catalog page, with how many entries it holds. */
export function CategoryLinks({ links }: { links: CategoryLink[] }) {
  return (
    <ul className="flex flex-wrap gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
      {links.map(({ category, href, count }) => (
        <li key={category}>
          <a
            href={href}
            className="inline-flex items-center gap-2 rounded-md border border-border/70 px-3 py-1.5 text-muted-foreground outline-none transition-colors duration-200 hover:border-border hover:bg-accent/50 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {category}
            <span className="text-brand tabular-nums">{count}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
