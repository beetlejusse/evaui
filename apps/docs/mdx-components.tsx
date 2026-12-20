import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

import { CodeBlock } from "@/components/registry/code-block";
import { CommandTabs } from "@/components/registry/command-tabs";
import { getFlatDocsNav } from "@/config/docs";
import { siteUrl } from "@/config/site";
import { cn } from "@/lib/utils";

/** Paths this docs app serves. Any other root-relative link lives on the main site. */
const docsPaths = new Set(getFlatDocsNav().map((item) => item.href));

const SHELL_LANGUAGES = new Set(["bash", "sh", "shell", "zsh"]);

/**
 * Global MDX element mapping — styles the prose docs so they match the rest of
 * the design system rather than looking like raw HTML. Headings need no
 * scroll margin: `scroll-padding-top` on the page clears the fixed header.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ className, ...props }: ComponentPropsWithoutRef<"h1">) => (
      <h1
        className={cn(
          "mt-2 text-balance font-bold text-3xl text-foreground tracking-tight",
          className
        )}
        {...props}
      />
    ),
    h2: ({ className, ...props }: ComponentPropsWithoutRef<"h2">) => (
      <h2
        className={cn(
          "mt-12 text-balance border-border border-b pb-2 font-semibold text-2xl tracking-tight first:mt-0",
          className
        )}
        {...props}
      />
    ),
    h3: ({ className, ...props }: ComponentPropsWithoutRef<"h3">) => (
      <h3
        className={cn("mt-8 text-balance font-semibold text-lg tracking-tight", className)}
        {...props}
      />
    ),
    p: ({ className, ...props }: ComponentPropsWithoutRef<"p">) => (
      <p
        className={cn(
          "max-w-prose text-pretty text-muted-foreground leading-7 [&:not(:first-child)]:mt-5",
          className
        )}
        {...props}
      />
    ),
    ul: ({ className, ...props }: ComponentPropsWithoutRef<"ul">) => (
      <ul
        className={cn("my-5 ml-6 max-w-prose list-disc space-y-2 text-muted-foreground", className)}
        {...props}
      />
    ),
    ol: ({ className, ...props }: ComponentPropsWithoutRef<"ol">) => (
      <ol
        className={cn(
          "my-5 ml-6 max-w-prose list-decimal space-y-2 text-muted-foreground",
          className
        )}
        {...props}
      />
    ),
    li: ({ className, ...props }: ComponentPropsWithoutRef<"li">) => (
      <li
        className={cn("text-pretty leading-7 marker:text-muted-foreground", className)}
        {...props}
      />
    ),
    a: ({ href = "", className, ...props }: ComponentPropsWithoutRef<"a">) => {
      const styles = cn(
        "rounded-sm font-medium text-foreground underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      );
      // Same-page anchors.
      if (href.startsWith("#")) {
        return <a href={href} className={styles} {...props} />;
      }
      if (href.startsWith("/")) {
        const path = href.split(/[?#]/)[0] ?? href;
        if (docsPaths.has(path)) {
          return <Link href={href} className={styles} {...props} />;
        }
        // Components, themes and the registry JSON are served by the main site.
        return <a href={siteUrl(href)} className={styles} {...props} />;
      }
      return <a href={href} className={styles} target="_blank" rel="noreferrer" {...props} />;
    },
    strong: (props: ComponentPropsWithoutRef<"strong">) => (
      <strong className="font-semibold text-foreground" {...props} />
    ),
    blockquote: ({ className, ...props }: ComponentPropsWithoutRef<"blockquote">) => (
      <blockquote
        className={cn(
          "mt-6 max-w-prose border-primary/50 border-l-2 pl-6 text-muted-foreground italic",
          className
        )}
        {...props}
      />
    ),
    table: ({ className, ...props }: ComponentPropsWithoutRef<"table">) => (
      <div className="my-6 w-full overflow-x-auto">
        <table className={cn("w-full border-collapse text-sm", className)} {...props} />
      </div>
    ),
    th: ({ className, ...props }: ComponentPropsWithoutRef<"th">) => (
      <th
        className={cn(
          "border-border border-b px-4 py-2 text-start font-medium text-foreground",
          className
        )}
        {...props}
      />
    ),
    td: ({ className, ...props }: ComponentPropsWithoutRef<"td">) => (
      <td
        className={cn("border-border/60 border-b px-4 py-2 text-muted-foreground", className)}
        {...props}
      />
    ),
    hr: (props: ComponentPropsWithoutRef<"hr">) => (
      <hr className="my-10 border-border" {...props} />
    ),
    code: ({ className, ...props }: ComponentPropsWithoutRef<"code">) => (
      <code
        className={cn(
          "relative rounded bg-muted px-[0.4rem] py-[0.2rem] font-mono text-[0.85em] text-foreground",
          className
        )}
        {...props}
      />
    ),
    pre: ({ children, ...props }: ComponentPropsWithoutRef<"pre">) => {
      // Extract the raw text/lang from the nested <code> for our CodeBlock.
      const child = children as { props?: { children?: string; className?: string } } | undefined;
      const raw = typeof child?.props?.children === "string" ? child.props.children : "";
      const lang = child?.props?.className?.replace("language-", "") ?? "tsx";
      if (raw) {
        const code = raw.replace(/\n$/, "");
        // Shell commands written with bunx get a tab per package manager.
        const lines = code.split("\n").filter(Boolean);
        if (SHELL_LANGUAGES.has(lang) && lines.every((line) => line.startsWith("bunx "))) {
          return <CommandTabs command={code} />;
        }
        return <CodeBlock code={code} language={lang} />;
      }
      return <pre {...props}>{children}</pre>;
    },
    ...components,
  };
}
