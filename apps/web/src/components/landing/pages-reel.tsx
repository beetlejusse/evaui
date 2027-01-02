"use client";

import { Coverflow, CoverflowItem } from "@evaui/registry/ui/coverflow";
import Link from "next/link";
import { useState } from "react";

import { ArrowUpRight } from "@/components/icons";
import { TemplateThumbnail } from "@/components/registry/template-thumbnail";

export interface ReelPage {
  name: string;
  title: string;
}

/** The templates as a row of stills to leaf through, on the library's own Coverflow. */
export function PagesReel({ pages }: { pages: ReelPage[] }) {
  const first = Math.min(2, pages.length - 1);
  const [index, setIndex] = useState(first);
  const current = pages[index];
  return (
    <Coverflow
      aria-label="Page templates"
      className="[&_[data-slot=coverflow-controls]]:max-w-xs"
      itemWidth={820}
      rotate={32}
      defaultIndex={first}
      onIndexChange={setIndex}
      controls
      caption={
        current ? (
          <Link
            href={`/templates/${current.name}`}
            className="inline-flex items-center gap-1.5 rounded-sm font-medium outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {current.title}
            <ArrowUpRight className="size-4" />
          </Link>
        ) : null
      }
    >
      {pages.map((page) => (
        <CoverflowItem key={page.name}>
          <TemplateThumbnail name={page.name} title={page.title} className="bg-card shadow-2xl" />
        </CoverflowItem>
      ))}
    </Coverflow>
  );
}
