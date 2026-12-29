import posthog from "posthog-js";

import { docsHref, siteConfig } from "@/config/site";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

// Block and template previews load `/view/` in frames on our own pages. Tracking
// those would count every preview as a visit. Opened in a tab, they still count.
const isPreviewFrame = window.self !== window.top && window.location.pathname.startsWith("/view/");

if (token && !isPreviewFrame) {
  posthog.init(token, {
    api_host: "/eva-ingest",
    ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST?.includes("eu.")
      ? "https://eu.posthog.com"
      : "https://us.posthog.com",
    defaults: "2026-08-30",
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
    // Only explicit posthog.logger lines are sent; console capture is not enabled here.
    logs: {
      serviceName: "eva-ui-web",
      environment: process.env.NODE_ENV,
    },
    loaded: (client) => client.logger.info("web client started"),
  });

  // These links sit in many places, several of them server components, so one
  // delegated listener names them all.
  document.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      const href = link?.getAttribute("href");
      if (!link || !href) return;
      const location = link.closest("header")
        ? "header"
        : link.closest("footer")
          ? "footer"
          : link.closest("[role=dialog]")
            ? "menu"
            : "body";
      if (href === docsHref("/installation")) {
        posthog.capture("installation_guide_clicked", { location });
      } else if (href.startsWith(siteConfig.links.github)) {
        posthog.capture("github_link_clicked", { location });
      } else if (href.startsWith(siteConfig.links.coffee)) {
        posthog.capture("coffee_link_clicked", { location });
      }
    },
    true
  );
} else if (!token && process.env.NODE_ENV === "development") {
  console.error(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured"
  );
}
