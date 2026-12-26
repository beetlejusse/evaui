import type { Metadata } from "next";

import { absoluteUrl, siteConfig } from "@/config/site";

interface PageMetadataOptions {
  title: string;
  description: string;
  /** The page's own path, e.g. `/installation`. */
  path: string;
}

/**
 * Title, description, and link preview of one docs page.
 *
 * Next.js replaces `openGraph` and `twitter` as a whole instead of merging
 * them with the layout's, so a page that sets only a title and description
 * is still shared as the docs homepage. Every page goes through here.
 */
export function pageMetadata({ title, description, path }: PageMetadataOptions): Metadata {
  return {
    title,
    description,
    ...sharePreview({ shareTitle: `${title} · ${siteConfig.shortName}`, description, path }),
  };
}

/** The `openGraph` and `twitter` fields on their own, with the title as given. */
export function sharePreview({
  shareTitle,
  description,
  path,
}: {
  shareTitle: string;
  description: string;
  path: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [
    { url: siteConfig.ogImage, width: 1200, height: 630, alt: `${siteConfig.name} documentation` },
  ];
  return {
    openGraph: {
      type: "website",
      locale: "en_US",
      url: absoluteUrl(path),
      title: shareTitle,
      description,
      siteName: siteConfig.shortName,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images,
      site: siteConfig.twitterHandle,
      creator: siteConfig.twitterHandle,
    },
  };
}
