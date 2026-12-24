import type { PageLoader } from "../blocks";

/**
 * Lazy loaders for the templates, keyed by registry name. Each one resolves to
 * the template's page, which pulls in its own parts.
 */
export const templateLoaders: Record<string, PageLoader> = {
  "saas-landing": () => import("./saas-landing/page"),
  dashboard: () => import("./dashboard/page"),
  "ai-chat": () => import("./ai-chat/page"),
  portfolio: () => import("./portfolio/page"),
  waitlist: () => import("./waitlist/page"),
  changelog: () => import("./changelog/page"),
};
