"use client";

import { RegistryDemo } from "@/components/registry/registry-demo";
import { FileCard } from "@/components/site/hero-wall";

function DemoCard({ component, demo = component }: { component: string; demo?: string }) {
  return (
    <FileCard file={`ui/${component}.tsx`} href={`/components/${component}`}>
      <div className="flex justify-center">
        <RegistryDemo component={component} name={demo} />
      </div>
    </FileCard>
  );
}

/** Live components in the landing page's file cards, none of them on that page. */
export function ComponentsArt() {
  return (
    <div className="absolute inset-y-0 end-5 grid w-[35.5rem] grid-cols-[17.625rem_minmax(0,1fr)] content-center items-center gap-4 pt-12 [mask-image:linear-gradient(to_bottom,transparent_9%,black_15%,black_90%,transparent)]">
      <div className="grid gap-4">
        <DemoCard component="slider" />
        <DemoCard component="calendar" />
      </div>
      <div className="grid gap-4">
        <DemoCard component="toggle-group" />
        <DemoCard component="rating" demo="rating-half" />
        <DemoCard component="switch" demo="switch-sizes" />
      </div>
    </div>
  );
}
