import type { Metadata } from "next";

import { absoluteUrl, siteConfig } from "@/config/site";

/** A share picture in `public/covers`, taken by `bun run covers`. */
export function coverImage(name: string): string {
  return `/covers/${name}.jpg`;
}

interface PageMetadataOptions {
  title: string;
  description?: string;
  /** The page's own path, e.g. `/blocks`. */
  path: string;
  /** Share picture, 1200×630. */
  image: string;
  /** What the picture shows, for people who cannot see it. */
  imageAlt: string;
}

/**
 * Title, description, and link preview of one page.
 *
 * Next.js replaces `openGraph` and `twitter` as a whole instead of merging
 * them with the layout's, so a page that sets only a title and description
 * is still shared as the homepage. Every indexed page goes through here.
 */
export function pageMetadata({
  title,
  description = siteConfig.description,
  path,
  image,
  imageAlt,
}: PageMetadataOptions): Metadata {
  const shareTitle = `${title} · ${siteConfig.name}`;
  return {
    title,
    description,
    ...sharePreview({ shareTitle, description, path, image, imageAlt }),
  };
}

/** The `openGraph` and `twitter` fields on their own, with the title as given. */
export function sharePreview({
  shareTitle,
  description,
  path,
  image,
  imageAlt,
}: Omit<PageMetadataOptions, "title" | "description"> & {
  shareTitle: string;
  description: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt }];
  return {
    openGraph: {
      type: "website",
      locale: "en_US",
      url: absoluteUrl(path),
      title: shareTitle,
      description,
      siteName: siteConfig.name,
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
