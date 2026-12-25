import type { ComponentType } from "react";

export type PageLoader = () => Promise<{ default: ComponentType }>;

/**
 * Lazy loaders for the blocks, keyed by registry name. Each block is its own
 * chunk, so the gallery only downloads the ones it shows.
 */
export const blockLoaders: Record<string, PageLoader> = {
  "hero-aurora": () => import("./hero-aurora"),
  "hero-product": () => import("./hero-product"),
  "hero-terminal": () => import("./hero-terminal"),
  "logo-cloud": () => import("./logo-cloud"),
  "testimonials-wall": () => import("./testimonials-wall"),
  "features-bento": () => import("./features-bento"),
  "integrations-beams": () => import("./integrations-beams"),
  "stats-band": () => import("./stats-band"),
  "pricing-tiers": () => import("./pricing-tiers"),
  "faq-split": () => import("./faq-split"),
  "team-grid": () => import("./team-grid"),
  "blog-list": () => import("./blog-list"),
  "cta-panel": () => import("./cta-panel"),
  "login-form": () => import("./login-form"),
  "signup-split": () => import("./signup-split"),
  "contact-form": () => import("./contact-form"),
  "footer-columns": () => import("./footer-columns"),
  "not-found": () => import("./not-found"),
  "hero-pixel": () => import("./hero-pixel"),
  "leaderboard-live": () => import("./leaderboard-live"),
  "usage-overview": () => import("./usage-overview"),
  "profile-showcase": () => import("./profile-showcase"),
  "compare-duel": () => import("./compare-duel"),
  "share-studio": () => import("./share-studio"),
  "footer-ascii": () => import("./footer-ascii"),
};
