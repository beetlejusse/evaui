import type { ReactNode } from "react";

import { BlocksArt } from "@/components/covers/blocks-art";
import { ComponentsArt } from "@/components/covers/components-art";
import { CoverChip, CoverFrame } from "@/components/covers/cover-frame";
import { type PageCoverName, pageCovers } from "@/components/covers/covers";
import { DocsArt } from "@/components/covers/docs-art";
import { TemplatesArt } from "@/components/covers/templates-art";
import { ThemesArt } from "@/components/covers/themes-art";

const art: Record<PageCoverName, ReactNode> = {
  components: <ComponentsArt />,
  blocks: <BlocksArt />,
  templates: <TemplatesArt />,
  themes: <ThemesArt />,
  docs: <DocsArt />,
};

/** The promise on the left and the real thing on the right, as on the landing page. */
export function PageCover({ name }: { name: PageCoverName }) {
  const { headline, lead, chip } = pageCovers[name];
  return (
    <CoverFrame>
      <div className="absolute inset-y-0 start-12 flex w-[33rem] flex-col justify-center pt-10">
        <h1 className="whitespace-nowrap font-bold font-display text-[5.25rem] leading-[0.95] tracking-[-0.02em]">
          <span className="block">{headline[0]}</span>
          <span className="block text-brand-text">{headline[1]}</span>
        </h1>
        <p className="mt-6 max-w-[29.5rem] text-pretty text-[1.625rem] text-muted-foreground leading-[1.35]">
          {lead}
        </p>
        <div className="mt-8">
          <CoverChip>{chip}</CoverChip>
        </div>
      </div>
      {art[name]}
    </CoverFrame>
  );
}
