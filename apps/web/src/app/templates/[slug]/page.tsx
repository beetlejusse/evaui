import { getTemplateEntries } from "@evaui/registry/registry";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CodeBlock } from "@/components/registry/code-block";
import { FileViewer } from "@/components/registry/file-viewer";
import { FramePreview } from "@/components/registry/frame-preview";
import { InstallTabs } from "@/components/registry/install-tabs";
import { PageIntro } from "@/components/site/page-intro";
import { docsHref } from "@/config/site";
import { highlight } from "@/lib/highlight";
import { installCommand } from "@/lib/install";
import { coverImage, pageMetadata } from "@/lib/metadata";
import { getBuiltRegistryItem } from "@/lib/registry";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const findTemplate = (slug: string) =>
  getTemplateEntries().find((entry) => entry.item.name === slug);

export function generateStaticParams() {
  return getTemplateEntries().map((entry) => ({ slug: entry.item.name }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const entry = findTemplate((await params).slug);
  if (!entry) return {};
  const title = entry.item.title ?? entry.item.name;
  return pageMetadata({
    title,
    description: entry.item.description,
    path: `/templates/${entry.item.name}`,
    image: coverImage(`template-${entry.item.name}`),
    imageAlt: `Screenshot of the ${title} template from EvaUI.`,
  });
}

export default async function TemplatePage({ params }: PageProps) {
  const entry = findTemplate((await params).slug);
  if (!entry) notFound();

  const { item } = entry;
  const title = item.title ?? item.name;
  const files = await Promise.all(
    (getBuiltRegistryItem(item.name)?.files ?? []).map(async (file) => {
      // Where the CLI writes it: `@components/…` is the components alias.
      const path = (file.target || file.path).replace(/^@/, "");
      return {
        path,
        code: (
          <CodeBlock
            code={file.content}
            html={await highlight(file.content, "tsx")}
            filename={path}
            className="my-0"
          />
        ),
      };
    })
  );
  const parts = (item.registryDependencies ?? [])
    .map((dep) => dep.replace("@evaui/", ""))
    .filter((dep) => dep !== "utils")
    .sort();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6">
      <PageIntro label="Templates" title={title} description={item.description ?? ""} />

      <FramePreview
        name={item.name}
        title={title}
        mode="scroll"
        command={installCommand(item.name, "bun")}
        code={<FileViewer files={files} />}
      />

      <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section>
          <h2 className="font-display font-semibold text-2xl tracking-tight">Add it</h2>
          <p className="mt-2 mb-5 text-muted-foreground">
            The page goes to your app directory and its parts to a folder of their own, so nothing
            you already have is touched. You need the{" "}
            <Link
              href={docsHref("/installation")}
              className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-brand"
            >
              @evaui namespace
            </Link>{" "}
            in your components.json.
          </p>
          <InstallTabs name={item.name} />
        </section>

        <section>
          <h2 className="font-display font-semibold text-2xl tracking-tight">What it is made of</h2>
          <ul className="mt-5 flex flex-wrap gap-2 text-sm">
            {parts.map((part) => (
              <li key={part}>
                <Link
                  href={`/components/${part}`}
                  className="inline-block rounded-md border border-border/70 px-2.5 py-1 text-muted-foreground outline-none transition-colors hover:border-border hover:bg-accent/50 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {part}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
