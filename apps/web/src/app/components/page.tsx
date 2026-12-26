import { getPublicEntries } from "@evaui/registry/registry";
import Link from "next/link";

import { CategoryLinks } from "@/components/site/category-links";
import { PageIntro } from "@/components/site/page-intro";
import { buildNavGroups } from "@/lib/component-nav";
import { firstSentence } from "@/lib/first-sentence";
import { coverImage, pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Components",
  description:
    "More than 100 accessible, animated React components: forms, overlays, navigation, charts, backgrounds, AI chat, and more. Copy one command and edit the source.",
  path: "/components",
  image: coverImage("components"),
  imageAlt: "Browse 100+ components. A selection of live EvaUI components in dark theme.",
});

const anchor = (category: string) => category.replaceAll(" ", "-");

/**
 * The catalog on one page: every component by category, in the same order as
 * the sidebar beside it, each with one sentence on what it is.
 */
export default function ComponentsPage() {
  const groups = buildNavGroups();
  const descriptions = new Map(
    getPublicEntries().map(({ item }) => [item.name, firstSentence(item.description)])
  );
  const total = descriptions.size;

  return (
    <div className="pb-16">
      <PageIntro
        label="Components"
        title={`${total} components, yours to edit`}
        description="Accessible React components with motion built in. Open one to try it live, then copy its command or its source."
      >
        <CategoryLinks
          links={groups.map(({ category, items }) => ({
            category,
            href: `#${anchor(category)}`,
            count: items.length,
          }))}
        />
      </PageIntro>

      <div className="space-y-16">
        {groups.map(({ category, items }) => (
          <section
            key={category}
            aria-labelledby={anchor(category)}
            className="grid gap-x-10 gap-y-4 xl:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <h2
              id={anchor(category)}
              className="font-display font-semibold text-2xl capitalize tracking-tight xl:sticky xl:top-24 xl:self-start"
            >
              {category === "ai" ? "AI" : category}
            </h2>
            <ul className="grid gap-x-10 border-border/60 border-t sm:grid-cols-2">
              {items.map((item) => (
                <li key={item.name} className="group relative border-border/60 border-b py-5">
                  <h3 className="font-medium">
                    <Link
                      href={`/components/${item.name}`}
                      className="outline-none transition-colors duration-200 after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50 group-hover:text-brand-text"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-pretty text-muted-foreground text-sm leading-relaxed">
                    {descriptions.get(item.name)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
