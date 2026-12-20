"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef } from "react";

import type { DocsNavSection } from "@/config/docs";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export function DocsSidebar({ sections }: { sections: DocsNavSection[] }) {
  const pathname = usePathname();
  const id = useId();
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  // The pill only travels between pages; on first paint it is placed, not slid in.
  const placed = useRef(false);

  useGSAP(
    () => {
      const nav = navRef.current;
      const pill = pillRef.current;
      if (!nav || !pill) return;

      const activeEl = itemRefs.current.get(pathname);
      if (!activeEl) {
        gsap.to(pill, { autoAlpha: 0, duration: 0.2 });
        return;
      }

      const navRect = nav.getBoundingClientRect();
      const rect = activeEl.getBoundingClientRect();
      const vars = { autoAlpha: 1, y: rect.top - navRect.top, height: rect.height };

      if (!placed.current || prefersReducedMotion()) {
        gsap.set(pill, vars);
        placed.current = true;
      } else {
        gsap.to(pill, { ...vars, duration: 0.4, ease: "power3.out" });
      }
    },
    { dependencies: [pathname], scope: navRef }
  );

  return (
    <nav ref={navRef} aria-label="Docs" className="relative flex flex-col gap-6">
      <div
        ref={pillRef}
        aria-hidden="true"
        className="absolute left-0 w-full rounded-lg bg-accent opacity-0"
        style={{ willChange: "transform, height" }}
      />
      {sections.map((section, index) => {
        const headingId = `${id}-section-${index}`;
        return (
          <div key={section.title}>
            <p id={headingId} className="mb-2 px-2 font-semibold text-foreground text-sm">
              {section.title}
            </p>
            <ul aria-labelledby={headingId} className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      ref={(el) => {
                        if (el) itemRefs.current.set(item.href, el);
                      }}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        // Inset ring: the scrolling sidebar would clip an offset one.
                        "relative z-10 block rounded-lg px-2 py-1.5 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                        active
                          ? "font-medium text-accent-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
