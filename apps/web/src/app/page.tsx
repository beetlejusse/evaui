import { getPublicEntries } from "@evaui/registry/registry";
import { Suspense } from "react";

import { EverydaySection } from "@/components/landing/everyday-section";
import { OddOnesSection } from "@/components/landing/odd-ones-section";
import { PagesSection } from "@/components/landing/pages-section";
import { SourceSection } from "@/components/landing/source-section";
import { FaqSection } from "@/components/site/faq-section";
import { Hero } from "@/components/site/hero";

const componentCount = getPublicEntries().length;

/*
 * Nothing here suspends. The boundaries let React bring one section to life at
 * a time, instead of the whole page in a single long task.
 */
export default function HomePage() {
  return (
    <div className="pb-3 sm:pb-4">
      <Hero componentCount={componentCount} />
      <Suspense>
        <OddOnesSection />
      </Suspense>
      <Suspense>
        <EverydaySection />
      </Suspense>
      <Suspense>
        <SourceSection />
      </Suspense>
      <Suspense>
        <PagesSection />
      </Suspense>
      <Suspense>
        <FaqSection />
      </Suspense>
    </div>
  );
}
