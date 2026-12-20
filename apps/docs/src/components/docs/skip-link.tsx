import type { ReactNode } from "react";

/**
 * A link that stays off screen until it takes keyboard focus, then appears in
 * the top-left corner above the header. It lets keyboard and screen-reader
 * users jump past the header and the sidebar (WCAG 2.4.1).
 */
export function SkipLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:font-medium focus:text-background focus:text-sm focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
    >
      {children}
    </a>
  );
}
