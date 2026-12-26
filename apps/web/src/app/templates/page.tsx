import { getTemplateEntries } from "@evaui/registry/registry";
import Link from "next/link";

import { ArrowUpRight } from "@/components/icons";
import { TemplateThumbnail } from "@/components/registry/template-thumbnail";
import { PageIntro } from "@/components/site/page-intro";
import { coverImage, pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Templates",
  description:
    "Whole pages to start from: a product landing page, a portfolio, a dashboard, an AI chat, and more. One command copies every file into your project.",
  path: "/templates",
  image: coverImage("templates"),
  imageAlt: "Start from a template. EvaUI page templates shown in dark theme.",
});

export default function TemplatesPage() {
  const templates = getTemplateEntries();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6">
      <PageIntro
        label="Templates"
        title="Start from a finished page"
        description="Complete pages made of EvaUI components and plain files you can read in one sitting. One command adds the page, its parts, and every component they use."
      />

      <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {templates.map(({ item, category }) => {
          const parts = (item.registryDependencies ?? []).filter((dep) => dep !== "@evaui/utils");
          return (
            <li key={item.name} className="group relative">
              <TemplateThumbnail name={item.name} title={item.title ?? item.name} />
              <div className="mt-5 flex items-start justify-between gap-6">
                <div>
                  <h2 className="font-display font-semibold text-2xl tracking-tight">
                    <Link
                      href={`/templates/${item.name}`}
                      className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <p className="mt-2 max-w-md text-muted-foreground">{item.description}</p>
                  <p className="mt-3 font-mono text-[0.7rem] text-muted-foreground uppercase tracking-[0.14em]">
                    {category} <span className="text-border">/</span> {item.files?.length ?? 0}{" "}
                    files <span className="text-border">/</span> {parts.length} components
                  </p>
                </div>
                <ArrowUpRight
                  aria-hidden
                  className="mt-1.5 size-5 shrink-0 text-muted-foreground transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
