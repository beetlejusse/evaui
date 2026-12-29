"use client";

import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { useMemo } from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { docsHref, docsIsExternal, siteConfig } from "@/config/site";
import type { SearchEntry, SearchIndex } from "@/lib/search-index";
import { switchTheme } from "@/lib/theme-transition";

interface SearchPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  index: SearchIndex;
}

const pages = [
  { title: "Home", hint: "Landing page", href: "/" },
  { title: "Components", hint: "Browse the catalog", href: "/components" },
  { title: "Blocks", hint: "Page sections, ready to paste", href: "/blocks" },
  { title: "Templates", hint: "Whole pages to start from", href: "/templates" },
  { title: "Themes", hint: "Pick an accent and radius", href: "/themes" },
];

const docs = [
  { title: "Introduction", hint: "What EvaUI is and how it works", path: "" },
  { title: "Installation", hint: "Register the namespace, add a component", path: "/installation" },
  { title: "Theming", hint: "Tokens, dark mode, CSS variables", path: "/theming" },
  { title: "CLI", hint: "The shadcn commands you will use", path: "/cli" },
  { title: "FAQ", hint: "Common questions", path: "/faq" },
];

const themes = [
  { value: "light", title: "Light mode" },
  { value: "dark", title: "Dark mode" },
  { value: "system", title: "Auto mode (match your system)" },
];

/**
 * Ranks a result for a query. Every word of the query must appear somewhere
 * (name, category, or description); matches in the name rank above matches
 * that are only in the description. Replaces cmdk's fuzzy scorer, which lets
 * long descriptions outrank an exact name match.
 */
function rank(value: string, search: string, keywords?: string[]): number {
  const query = search.trim().toLowerCase();
  if (!query) return 1;
  const name = value.toLowerCase();
  const haystack = `${name} ${(keywords ?? []).join(" ").toLowerCase()}`;
  if (!query.split(/\s+/).every((word) => haystack.includes(word))) return 0;
  if (name.startsWith(query)) return 1;
  if (name.split(/[\s-]+/).some((part) => part.startsWith(query))) return 0.9;
  if (name.includes(query)) return 0.8;
  return 0.4;
}

/** Small mono tag on the trailing edge of a result. */
function Tag({ children }: { children: string }) {
  return (
    <span className="ms-auto shrink-0 ps-3 font-mono text-xs text-muted-foreground uppercase tracking-[0.12em]">
      {children}
    </span>
  );
}

function Row({ title, hint }: { title: string; hint?: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate font-medium">{title}</span>
      {hint ? <span className="truncate text-muted-foreground text-xs">{hint}</span> : null}
    </span>
  );
}

/**
 * The site-wide search: every component, the docs pages, the site's own pages,
 * and a few actions, in one command palette. Built with the library's own
 * `Command` component. Loaded on demand the first time search is opened.
 */
export default function SearchPalette({ open, onOpenChange, index }: SearchPaletteProps) {
  const router = useRouter();
  const { setTheme } = useTheme();

  const groups = useMemo(() => {
    const byCategory = new Map<string, SearchEntry[]>();
    for (const component of index.components) {
      const list = byCategory.get(component.category) ?? [];
      list.push(component);
      byCategory.set(component.category, list);
    }
    if (index.templates.length > 0) byCategory.set("templates", index.templates);
    if (index.blocks.length > 0) byCategory.set("blocks", index.blocks);
    return [...byCategory.entries()];
  }, [index]);

  const run = (action: () => void) => {
    onOpenChange(false);
    action();
  };

  // The typed query is user input, so only the picked result is sent.
  const selected = (resultType: string, destination: string) =>
    posthog.capture("search_result_selected", { result_type: resultType, destination });

  const visit = (resultType: string, href: string, external = false) =>
    run(() => {
      selected(resultType, href);
      if (external) window.location.assign(href);
      else router.push(href);
    });

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search"
      description="Search components, blocks, templates, documentation, and pages."
      // Opened many times a session, so it appears at once and only fades out.
      contentClassName="sm:max-w-xl rounded-xl data-[state=open]:animate-none"
      filter={rank}
    >
      <CommandInput placeholder="Search components, templates, docs…" />
      <CommandList className="max-h-[min(60dvh,26rem)]">
        <CommandEmpty>No results. Try a component name, like “dialog”.</CommandEmpty>

        {groups.map(([category, items]) => (
          <CommandGroup
            key={category}
            heading={category}
            className="[&_[cmdk-group-heading]]:capitalize"
          >
            {items.map((item) => (
              <CommandItem
                key={item.name}
                value={`${item.title} ${item.name}`}
                keywords={[category, item.category, item.description]}
                onSelect={() => visit(item.category, item.href)}
              >
                <Row title={item.title} hint={item.description} />
                <Tag>{item.category}</Tag>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}

        <CommandSeparator />
        <CommandGroup heading="Documentation">
          {docs.map((doc) => (
            <CommandItem
              key={doc.title}
              value={`docs ${doc.title}`}
              keywords={[doc.hint, "documentation", "guide"]}
              onSelect={() => visit("docs", docsHref(doc.path), docsIsExternal)}
            >
              <Row title={doc.title} hint={doc.hint} />
              <Tag>Docs</Tag>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Pages">
          {pages.map((page) => (
            <CommandItem
              key={page.href}
              value={`page ${page.title}`}
              keywords={[page.hint]}
              onSelect={() => visit("page", page.href)}
            >
              <Row title={page.title} hint={page.hint} />
              <Tag>Page</Tag>
            </CommandItem>
          ))}
          <CommandItem
            value="github repository source code"
            onSelect={() =>
              run(() => {
                selected("link", siteConfig.links.github);
                posthog.capture("github_link_clicked", { location: "search" });
                window.open(siteConfig.links.github, "_blank", "noopener,noreferrer");
              })
            }
          >
            <Row title="GitHub" hint="Source code and issues" />
            <Tag>Link</Tag>
          </CommandItem>
          <CommandItem
            value="buy me a coffee support sponsor donate tip"
            onSelect={() =>
              run(() => {
                selected("link", siteConfig.links.coffee);
                posthog.capture("coffee_link_clicked", { location: "search" });
                window.open(siteConfig.links.coffee, "_blank", "noopener,noreferrer");
              })
            }
          >
            <Row title="Buy me a coffee" hint="Support EvaUI" />
            <Tag>Link</Tag>
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="Appearance">
          {themes.map((theme) => (
            <CommandItem
              key={theme.value}
              value={`mode appearance ${theme.title}`}
              keywords={["appearance", "mode", "color scheme"]}
              onSelect={() =>
                run(() => {
                  selected("action", theme.value);
                  switchTheme(theme.value, setTheme);
                })
              }
            >
              <Row title={theme.title} />
              <Tag>Action</Tag>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>

      <div className="flex items-center gap-4 border-t px-3 py-2 font-mono text-xs text-muted-foreground uppercase tracking-[0.12em]">
        <span>
          <kbd className="font-mono text-foreground">↑↓</kbd> Navigate
        </span>
        <span>
          <kbd className="font-mono text-foreground">↵</kbd> Open
        </span>
        <span className="ml-auto">
          <kbd className="font-mono text-foreground">Esc</kbd> Close
        </span>
      </div>
    </CommandDialog>
  );
}
