"use client";

import { blockLoaders } from "@evaui/registry/blocks";
import { templateLoaders } from "@evaui/registry/templates";
import { type ComponentType, type LazyExoticComponent, Suspense, lazy } from "react";

/** Module-level for the same reason as in registry-demo.tsx: `lazy()` needs a stable identity. */
const cache = new Map<string, LazyExoticComponent<ComponentType>>();

function resolvePage(name: string) {
  let Page = cache.get(name);
  if (!Page) {
    const load = templateLoaders[name] ?? blockLoaders[name];
    if (!load) return null;
    Page = lazy(load);
    cache.set(name, Page);
  }
  return Page;
}

/**
 * Renders one block or template from `@evaui/registry`, loaded on demand as
 * its own chunk. Server-rendered like any other page: React resolves the lazy
 * import during SSR.
 */
export function RegistryPage({ name }: { name: string }) {
  const Page = resolvePage(name);
  if (!Page) return null;
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}
