import { getBlockEntries, getTemplateEntries } from "@evaui/registry/registry";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RegistryPage } from "@/components/registry/registry-page";

interface PageProps {
  params: Promise<{ name: string }>;
}

const entries = [...getTemplateEntries(), ...getBlockEntries()];

export function generateStaticParams() {
  return entries.map((entry) => ({ name: entry.item.name }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { name } = await params;
  const entry = entries.find((candidate) => candidate.item.name === name);
  return { title: entry?.item.title ?? name, robots: { index: false } };
}

/**
 * One block or template on its own, without the site around it. Preview
 * frames embed this page and "Open" links go to it. The site chrome steps
 * aside for `/view/` (see site-chrome.tsx).
 */
export default async function ViewPage({ params }: PageProps) {
  const { name } = await params;
  if (!entries.some((entry) => entry.item.name === name)) notFound();

  return (
    <div data-view-root className="w-full">
      <RegistryPage name={name} />
    </div>
  );
}
