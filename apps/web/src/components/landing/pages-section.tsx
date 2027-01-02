import { getBlockEntries, getTemplateEntries } from "@evaui/registry/registry";
import Link from "next/link";

import { ArrowUpRight } from "@/components/icons";
import { PagesReel } from "@/components/landing/pages-reel";
import { SplitHeading } from "@/components/motion/split-heading";

const link =
  "inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 font-medium text-sm outline-hidden transition-[background-color,scale] duration-150 ease-out hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-96";

export function PagesSection() {
  const templates = getTemplateEntries().map((entry) => ({
    name: entry.item.name,
    title: entry.item.title ?? entry.item.name,
  }));

  return (
    <section
      id="templates"
      className="[contain-intrinsic-block-size:auto_559px] [content-visibility:auto] md:[contain-intrinsic-block-size:auto_812px] lg:[contain-intrinsic-block-size:auto_974px] relative w-full overflow-hidden"
    >
      <div className="flex flex-col gap-6 px-5 pt-28 pb-6 sm:px-[calc(1.2%+1.5rem)] md:pt-40 lg:flex-row lg:items-end lg:justify-between">
        <SplitHeading
          as="h2"
          className="font-bold text-5xl leading-[0.92] tracking-[-0.035em] sm:text-7xl lg:text-8xl"
          segments={[{ text: "Or take" }, { break: true }, { text: "the whole page." }]}
        />
        <div className="flex flex-wrap gap-3">
          <Link href="/templates" className={link}>
            {templates.length} templates
            <ArrowUpRight className="size-4" />
          </Link>
          <Link href="/blocks" className={link}>
            {getBlockEntries().length} blocks
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
      <PagesReel pages={templates} />
    </section>
  );
}
