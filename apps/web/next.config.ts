import type { NextConfig } from "next";

// PostHog reverse proxy, following the region in NEXT_PUBLIC_POSTHOG_HOST.
const apiHost = new URL(process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com")
  .hostname;
const assetHost = apiHost.replace(".i.posthog.com", "-assets.i.posthog.com");

const nextConfig: NextConfig = {
  transpilePackages: ["@evaui/registry", "@evaui/schema"],
  reactStrictMode: true,
  poweredByHeader: false,
  // Required for PostHog's trailing-slash API requests.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      { source: "/eva-ingest/static/:path*", destination: `https://${assetHost}/static/:path*` },
      { source: "/eva-ingest/array/:path*", destination: `https://${assetHost}/array/:path*` },
      { source: "/eva-ingest/:path*", destination: `https://${apiHost}/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/r/:path*.json",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
