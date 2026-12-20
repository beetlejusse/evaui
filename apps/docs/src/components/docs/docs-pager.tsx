"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ArrowLeft, ArrowRight } from "@/components/icons";
import type { DocsNavItem } from "@/config/docs";

const linkClass =
  "group flex flex-col gap-1 rounded-md text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function DocsPager({ items }: { items: DocsNavItem[] }) {
  const pathname = usePathname();
  const index = items.findIndex((item) => item.href === pathname);
  if (index === -1) return null;

  const prev = index > 0 ? items[index - 1] : undefined;
  const next = index < items.length - 1 ? items[index + 1] : undefined;

  return (
    <nav
      aria-label="Previous and next page"
      className="mt-14 flex items-center justify-between gap-4 border-t border-border pt-6"
    >
      {prev ? (
        <Link href={prev.href} className={`${linkClass} items-start`}>
          <span className="inline-flex items-center gap-1 text-xs">
            <ArrowLeft className="size-3" /> Previous
          </span>
          <span className="font-medium text-foreground">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} className={`${linkClass} items-end text-right`}>
          <span className="inline-flex items-center gap-1 text-xs">
            Next <ArrowRight className="size-3" />
          </span>
          <span className="font-medium text-foreground">{next.title}</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
