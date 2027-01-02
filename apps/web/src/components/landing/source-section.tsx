import Link from "next/link";

import { ArrowUpRight } from "@/components/icons";
import { SourceLab } from "@/components/landing/source-lab";
import { RevealGroup } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { CodeBlock } from "@/components/registry/code-block";
import { InstallTabs } from "@/components/registry/install-tabs";
import { docsHref, siteConfig } from "@/config/site";
import { highlight } from "@/lib/highlight";

const setup = `{
  "registries": {
    "${siteConfig.namespace}": "${siteConfig.url}/r/{name}.json"
  }
}`;

const facts = [
  {
    title: "No package",
    body: "Nothing from EvaUI lands in your package.json. Updates are copies you ask for.",
  },
  {
    title: "Keyboard first",
    body: "Interactive parts sit on Radix or follow the WAI-ARIA patterns, focus included.",
  },
  {
    title: "Plain Tailwind",
    body: "Tailwind v4 classes and CSS variables. No theme object, no runtime styles.",
  },
  {
    title: "MIT licensed",
    body: "Use it at work, change it, sell what you build with it.",
  },
];

/** What "own" means: the source to change, and the two steps that get it into a repo. */
export async function SourceSection() {
  const html = await highlight(setup, "json");

  return (
    <section
      id="how-it-works"
      className="[contain-intrinsic-block-size:auto_2226px] [content-visibility:auto] md:[contain-intrinsic-block-size:auto_2182px] lg:[contain-intrinsic-block-size:auto_1390px] relative w-full px-2 sm:px-[1.2%]"
    >
      <div className="px-3 pt-28 sm:px-6 md:pt-40">
        <div className="mb-10 flex flex-col gap-5 md:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <SplitHeading
            as="h2"
            className="font-bold text-5xl leading-[0.92] tracking-[-0.035em] sm:text-7xl lg:text-8xl"
            segments={[{ text: "It is a file." }, { break: true }, { text: "Change it." }]}
          />
          <p className="max-w-sm text-pretty text-base text-muted-foreground leading-relaxed lg:text-lg">
            Drag a number in the source and watch the button. There is no API to fight, because the
            file is in your repo.
          </p>
        </div>

        <SourceLab />

        <div className="mt-16 grid gap-x-12 gap-y-10 lg:grid-cols-2">
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-2xl tracking-tight">Set up once</h3>
            <p className="mt-2 max-w-md text-pretty text-muted-foreground">
              Tell the shadcn CLI where {siteConfig.namespace} lives, in the components.json you
              already have.
            </p>
            <CodeBlock
              code={setup}
              html={html}
              language="json"
              filename="components.json"
              className="mt-5 mb-0"
            />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-2xl tracking-tight">
              Add what you like
            </h3>
            <p className="mt-2 max-w-md text-pretty text-muted-foreground">
              The CLI copies the source and installs what it imports. From then on it is your code.
            </p>
            <div className="mt-5">
              <InstallTabs name="dialog" />
            </div>
            <Link
              href={docsHref("/installation")}
              className="mt-5 inline-flex items-center gap-1.5 rounded-sm font-medium text-sm underline decoration-muted-foreground/50 underline-offset-4 outline-hidden transition-colors hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              Read the installation guide
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>

        <RevealGroup
          stagger={0.05}
          className="mt-16 grid gap-x-8 gap-y-8 border-border border-t pt-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {facts.map((fact) => (
            <div key={fact.title}>
              <h3 className="font-semibold">{fact.title}</h3>
              <p className="mt-1.5 text-pretty text-muted-foreground text-sm leading-relaxed">
                {fact.body}
              </p>
            </div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
