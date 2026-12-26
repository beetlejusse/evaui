import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CoverFrame } from "@/components/covers/cover-frame";
import { FRAME, coverNames, getCoverTemplate, isPageCover } from "@/components/covers/covers";
import { PageCover } from "@/components/covers/page-cover";
import { TemplateCover } from "@/components/covers/template-cover";

interface PageProps {
  params: Promise<{ name: string }>;
}

export const metadata: Metadata = { title: "Share cover", robots: { index: false } };

export function generateStaticParams() {
  return coverNames.map((name) => ({ name }));
}

/**
 * A page's link preview, laid out as a page so it can use the site's fonts,
 * tokens, and live components. scripts/covers.ts photographs it. It sits
 * under `/view/` to stay free of the site chrome and out of search.
 */
export default async function CoverPage({ params }: PageProps) {
  const { name } = await params;
  if (name === FRAME) return <CoverFrame />;
  if (isPageCover(name)) return <PageCover name={name} />;

  const template = getCoverTemplate(name);
  if (!template) notFound();
  return <TemplateCover name={template.name} title={template.title ?? template.name} />;
}
