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
  shortName: "EvaUI Docs",
  description: "Documentation for EvaUI — the copy-paste UI library on the shadcn registry.",
  /** This docs site's own origin (metadata / OG absolute URLs). */
  url: process.env.NEXT_PUBLIC_DOCS_URL ?? "https://docs.evaui.tech",
  /** The marketing/home site — the docs header links back here. */
  siteOrigin: process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "http://localhost:3000",
  /** Social share preview (1200×630), taken by `bun run covers` in apps/web. */
  ogImage: "/cover.jpg",
  /** Registry namespace — a stable technical identifier. */
  namespace: "@evaui",
  links: {
    github: process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com/beetlejusse/EVA-ui",
    twitter: twitterUrl,
  },
  twitterHandle,
} as const;

export type SiteConfig = typeof siteConfig;

/** Absolute URL on the docs origin (metadata / OG). */
export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Absolute URL back on the marketing site (e.g. the components gallery). */
export function siteUrl(path = ""): string {
  const base = siteConfig.siteOrigin.replace(/\/$/, "");
  return `${base}${path.startsWith("/") || path === "" ? path : `/${path}`}`;
}
