const twitterUrl = process.env.NEXT_PUBLIC_TWITTER_URL ?? "https://x.com/viihshaal";

/**
 * The "@handle" for share-card metadata, read from the profile URL so the two
 * always agree. Plain string work, so a value set without "https://" still parses.
 */
const twitterName =
  twitterUrl
    .replace(/^https?:\/\//, "")
    .split(/[/?#]/)
    .filter(Boolean)[1] ?? "viihshaal";
const twitterHandle = `@${twitterName}`;

export const siteConfig = {
  name: "EvaUI",
  shortName: "EvaUI",
  description:
    "An open-source UI library delivered through the shadcn registry. Install a component and its real source lands in your repo — accessible, animated, themeable, and free of any runtime dependency on us.",
  tagline: "Components that live in your repo, not your node_modules.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://evaui.tech",
  ogImage: "/landing.png",
  /** Registry namespace — a stable technical identifier, not the display name. */
  namespace: "@evaui",
  links: {
    github: process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com/beetlejusse/EVA-ui",
    twitter: twitterUrl,
    /** Where the "Buy me a coffee" links go. */
    coffee: process.env.NEXT_PUBLIC_COFFEE_URL ?? "https://buymeacoffee.com/viihshaal",
  },
  twitterHandle,
} as const;

export type SiteConfig = typeof siteConfig;

export function docsHref(path = ""): string {
  const base = process.env.NEXT_PUBLIC_DOCS_URL?.replace(/\/$/, "");
  const clean = path.startsWith("/") || path === "" ? path : `/${path}`;
  return base ? `${base}${clean}` : `/docs${clean}`;
}

export const docsIsExternal = Boolean(process.env.NEXT_PUBLIC_DOCS_URL);

export const mainNav = [
  { title: "Docs", href: docsHref(), external: docsIsExternal },
  { title: "Components", href: "/components", external: false },
  { title: "Blocks", href: "/blocks", external: false },
  { title: "Templates", href: "/templates", external: false },
  { title: "Themes", href: "/themes", external: false },
] as const;

export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
