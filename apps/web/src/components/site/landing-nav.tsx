"use client";

import Link from "next/link";
import { useMemo } from "react";

import { ArrowUpRight, Check, Github } from "@/components/icons";
import { useAccent } from "@/components/providers/accent-provider";
import { CoffeeCup } from "@/components/site/coffee";
import { useSiteSearch } from "@/components/site/site-search";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { docsHref, docsIsExternal, siteConfig } from "@/config/site";
import { swatchVars } from "@/lib/themes";
import { cn } from "@/lib/utils";

const docs = [
  { title: "Introduction", hint: "What EvaUI is and why it is a registry.", path: "" },
  {
    title: "Installation",
    hint: "Register the namespace and add a component.",
    path: "/installation",
  },
  { title: "Theming", hint: "Tokens, dark mode, and CSS variables.", path: "/theming" },
  { title: "CLI", hint: "The shadcn commands you will use day to day.", path: "/cli" },
  { title: "FAQ", hint: "Short answers to common questions.", path: "/faq" },
];

const trigger =
  "h-8 rounded-full bg-transparent px-3.5 font-nav font-medium text-[0.9rem] text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus:bg-foreground/5 focus:text-foreground data-[state=open]:bg-foreground/10 data-[state=open]:text-foreground data-[state=open]:hover:bg-foreground/10 data-[state=open]:focus:bg-foreground/10";

// Inner radius = the panel's radius minus its padding, so corners sit concentric.
const panelLink =
  "rounded-lg p-3 hover:bg-foreground/5 hover:text-foreground focus:bg-foreground/5 focus:text-foreground";

/**
 * The landing page's menu: three triggers that open rich panels in one shared,
 * morphing surface. Built with the library's own Navigation Menu.
 *
 * - Components: the catalog at a glance, with every category and its count,
 *   plus the blocks and templates built from them.
 * - Docs: the five getting-started pages.
 * - Themes: accent swatches that retint the whole site right from the menu.
 */
export function LandingMenu({
  className,
  compact = false,
}: {
  className?: string;
  /** Tighter triggers on narrower screens, for the hero's left cut-out. */
  compact?: boolean;
}) {
  const triggerClass = cn(
    trigger,
    compact && "px-2.5 text-[0.85rem] 2xl:px-3.5 2xl:text-[0.9rem] [&>svg]:hidden xl:[&>svg]:block"
  );

  const { components, blocks, templates } = useSiteSearch();
  const { presets, accentId, setAccent } = useAccent();

  const categories = useMemo(() => {
    const map = new Map<string, { category: string; count: number; href: string }>();
    for (const component of components) {
      const current = map.get(component.category);
      if (current) current.count += 1;
      else {
        map.set(component.category, {
          category: component.category,
          count: 1,
          href: `/components/${component.name}`,
        });
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [components]);

  return (
    <NavigationMenu
      className={cn(
        // Restyle the shared panel surface: a soft, rounded, opaque card.
        "**:data-[slot=navigation-menu-viewport]:mt-3 **:data-[slot=navigation-menu-viewport]:rounded-2xl **:data-[slot=navigation-menu-viewport]:border-border **:data-[slot=navigation-menu-viewport]:bg-popover **:data-[slot=navigation-menu-viewport]:shadow-2xl **:data-[slot=navigation-menu-viewport]:shadow-black/30",
        className
      )}
    >
      <NavigationMenuList className="gap-0.5">
        <NavigationMenuItem>
          <NavigationMenuTrigger className={triggerClass}>Components</NavigationMenuTrigger>
          <NavigationMenuContent className="p-3">
            <div className="grid w-[min(36rem,calc(100vw-3rem))] grid-cols-[13rem_minmax(0,1fr)] gap-3">
              <NavigationMenuLink asChild>
                <Link
                  href="/components"
                  className="group/feature relative flex h-full flex-col justify-end overflow-hidden rounded-lg bg-linear-to-br from-primary/25 via-primary/10 to-transparent p-4 ring-1 ring-border ring-inset hover:bg-transparent focus:bg-transparent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
                >
                  <span
                    aria-hidden
                    className="-right-10 -top-10 absolute size-32 rounded-full bg-primary/30 blur-2xl transition-transform duration-500 group-hover/feature:scale-125"
                  />
                  <span className="relative font-bold font-display text-5xl text-foreground leading-none tracking-tight">
                    {components.length}
                  </span>
                  <span className="relative mt-2 font-medium text-foreground text-sm">
                    components, yours to copy
                  </span>
                  <span className="relative mt-3 inline-flex items-center gap-1 text-muted-foreground text-xs transition-colors group-hover/feature:text-foreground">
                    Browse the catalog
                    <ArrowUpRight size={12} className="shrink-0" />
                  </span>
                </Link>
              </NavigationMenuLink>

              <ul className="grid grid-cols-2 gap-0.5">
                {categories.map(({ category, count, href }) => (
                  <li key={category}>
                    <NavigationMenuLink asChild>
                      <Link
                        href={href}
                        className={cn(
                          panelLink,
                          "flex-row items-center justify-between gap-3 px-3 py-2.5"
                        )}
                      >
                        <span className="font-medium capitalize">{category}</span>
                        <span className="text-muted-foreground text-xs tabular-nums">{count}</span>
                      </Link>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>

              <ul className="col-span-full grid grid-cols-2 gap-3 border-border/70 border-t pt-3">
                {[
                  {
                    title: "Templates",
                    hint: "Whole pages to start from",
                    href: "/templates",
                    count: templates.length,
                  },
                  {
                    title: "Blocks",
                    hint: "Page sections, ready to paste",
                    href: "/blocks",
                    count: blocks.length,
                  },
                ].map((item) => (
                  <li key={item.href}>
                    <NavigationMenuLink asChild>
                      <Link
                        href={item.href}
                        className={cn(panelLink, "flex-row items-center justify-between gap-3")}
                      >
                        <span>
                          <span className="block font-medium">{item.title}</span>
                          <span className="block text-muted-foreground text-xs">{item.hint}</span>
                        </span>
                        <span className="text-muted-foreground text-xs tabular-nums">
                          {item.count}
                        </span>
                      </Link>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuTrigger className={triggerClass}>Docs</NavigationMenuTrigger>
          <NavigationMenuContent className="p-3">
            <ul className="grid w-[min(26rem,calc(100vw-3rem))] gap-0.5">
              {docs.map((doc) => (
                <li key={doc.title}>
                  <NavigationMenuLink asChild>
                    <a
                      href={docsHref(doc.path)}
                      {...(docsIsExternal ? { rel: "noreferrer" } : {})}
                      className={cn(panelLink, "gap-0.5")}
                    >
                      <span className="font-medium">{doc.title}</span>
                      <span className="text-muted-foreground text-xs leading-relaxed">
                        {doc.hint}
                      </span>
                    </a>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuTrigger className={triggerClass}>Themes</NavigationMenuTrigger>
          <NavigationMenuContent className="p-3">
            <div className="w-[min(22rem,calc(100vw-3rem))]">
              <p className="px-1 pt-1 font-medium text-sm">Pick an accent</p>
              <p className="px-1 text-muted-foreground text-xs leading-relaxed">
                Every component on this site follows it. Try one.
              </p>
              <fieldset className="mt-3 flex flex-wrap gap-2 px-1">
                <legend className="sr-only">Accent color</legend>
                {presets.map((preset) => {
                  const active = preset.id === accentId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setAccent(preset.id)}
                      aria-pressed={active}
                      aria-label={`${preset.label} accent`}
                      title={preset.label}
                      className={cn(
                        // The hairline keeps a swatch that matches the menu (Neutral on dark) visible.
                        "grid size-8 place-items-center rounded-full bg-(--swatch-light) text-(--swatch-fg-light) outline -outline-offset-1 outline-black/10 ring-offset-2 ring-offset-popover transition-shadow duration-200 hover:ring-2 hover:ring-foreground/30 focus-visible:ring-2 focus-visible:ring-ring dark:bg-(--swatch-dark) dark:text-(--swatch-fg-dark) dark:outline-white/15",
                        active && "ring-2 ring-foreground/70"
                      )}
                      style={swatchVars(preset)}
                    >
                      {active ? <Check className="size-3.5" /> : null}
                    </button>
                  );
                })}
              </fieldset>
              <NavigationMenuLink asChild>
                <Link
                  href="/themes"
                  className={cn(
                    panelLink,
                    "mt-3 flex-row items-center justify-between border-border/70 border-t pt-3"
                  )}
                >
                  <span>
                    <span className="block font-medium">Open the theme studio</span>
                    <span className="block text-muted-foreground text-xs">
                      Tune accent and radius, then copy the CSS.
                    </span>
                  </span>
                  <ArrowUpRight size={16} />
                </Link>
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

/** GitHub link and the primary action, shared by both landing header states. */
/**
 * The round "Buy me a coffee" icon of the landing header. Icon only, so it
 * stays quieter than the links beside it; the hint names it. Pass the display
 * class (`inline-flex`, or a responsive one) with `className`.
 */
export function CoffeeButton({ className }: { className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={siteConfig.links.coffee}
          target="_blank"
          rel="noreferrer"
          aria-label="Buy me a coffee"
          className={cn(
            "steam-host size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-hidden transition-colors duration-200 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            className
          )}
        >
          <CoffeeCup className="size-4" />
        </a>
      </TooltipTrigger>
      <TooltipContent>Buy me a coffee</TooltipContent>
    </Tooltip>
  );
}

export function LandingActions({
  className,
  githubClassName = "hidden xl:inline-flex",
  githubLabelClassName,
  coffeeClassName = "inline-flex",
}: {
  className?: string;
  /** Visibility classes for the GitHub link, which is the first thing to drop when space is tight. */
  githubClassName?: string;
  /** Classes for the word "GitHub", to leave only the icon where space is tight. */
  githubLabelClassName?: string;
  /** Visibility classes for the "Buy me a coffee" icon. */
  coffeeClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1 xl:gap-1.5", className)}>
      <a
        href={siteConfig.links.github}
        target="_blank"
        rel="noreferrer"
        className={cn(
          "h-8 items-center gap-2 rounded-full px-3.5 font-medium font-nav text-[0.9rem] text-muted-foreground outline-hidden transition-colors duration-200 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          githubClassName
        )}
      >
        <Github className="size-4" />
        <span className={githubLabelClassName}>GitHub</span>
      </a>
      <CoffeeButton className={coffeeClassName} />
      <a
        href={docsHref("/installation")}
        {...(docsIsExternal ? { rel: "noreferrer" } : {})}
        className="group inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground pr-3 pl-4 font-nav font-semibold text-[0.85rem] text-background outline-hidden transition-colors duration-200 hover:bg-brand hover:text-brand-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        Get started
        <ArrowUpRight size={14} className="shrink-0" />
      </a>
    </div>
  );
}
