import { getBlockEntries } from "@evaui/registry/registry";
import type { Metadata } from "next";
import Link from "next/link";

import { CodeBlock } from "@/components/registry/code-block";
import { FramePreview } from "@/components/registry/frame-preview";
import { PageIntro } from "@/components/site/page-intro";
import { highlight } from "@/lib/highlight";
import { installCommand } from "@/lib/install";
import { getPrimarySource } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Blocks",
  description:
    "Page sections built from EvaUI components: heroes, features, pricing, testimonials, sign-in, and more. Copy one command and edit the source.",
};

export default async function BlocksPage() {
  const blocks = await Promise.all(
    getBlockEntries().map(async ({ item, category }) => {
      const source = getPrimarySource(item.name);
      const raw = source?.content ?? "// source unavailable";
      return {
        name: item.name,
        title: item.title ?? item.name,
        description: item.description,
        category,
        raw,
        html: await highlight(raw, "tsx"),
        parts: (item.registryDependencies ?? [])
          .map((dep) => dep.replace("@evaui/", ""))
          .filter((dep) => dep !== "utils"),
      };
    })
  );

  const categories = new Map<string, { href: string; count: number }>();
  for (const block of blocks) {
    const current = categories.get(block.category);
    if (current) current.count += 1;
    else categories.set(block.category, { href: `#${block.name}`, count: 1 });
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6">
      <PageIntro
        label="Blocks"
        title={`${blocks.length} sections, ready to paste`}
        description="Finished page sections assembled from EvaUI components. Every preview is the live section in a frame: resize it, switch the theme, then copy the command."
      >
        <ul className="flex flex-wrap gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
          {[...categories].map(([category, { href, count }]) => (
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
      </PageIntro>

      <div className="space-y-20">
        {blocks.map((block) => (
          <section key={block.name} id={block.name} className="scroll-mt-24">
            <p className="font-mono text-[0.7rem] text-muted-foreground uppercase tracking-[0.14em]">
              {block.category}
            </p>
            <h2 className="mt-2 font-display font-semibold text-2xl tracking-tight sm:text-3xl">
              {block.title}
            </h2>
            <p className="mt-2 mb-6 max-w-2xl text-muted-foreground">{block.description}</p>
            <FramePreview
              name={block.name}
              title={block.title}
              command={installCommand(block.name, "bun")}
              code={
                <>
                  {block.parts.length > 0 ? (
                    <p className="mb-3 text-muted-foreground text-sm">
                      Installs with{" "}
                      {block.parts.map((part, index) => (
                        <span key={part}>
                          {index > 0 ? ", " : ""}
                          <Link
                            href={`/components/${part}`}
                            className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-brand"
                          >
                            {part}
                          </Link>
                        </span>
                      ))}
                      .
                    </p>
                  ) : null}
                  <CodeBlock
                    code={block.raw}
                    html={block.html}
                    filename={`components/${block.name}.tsx`}
                    collapsible
                    className="my-0"
                  />
                </>
              }
            />
          </section>
        ))}
      </div>
    </div>
  );
}
