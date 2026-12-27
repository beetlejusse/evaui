"use client";

import * as Tabs from "@radix-ui/react-tabs";
import posthog from "posthog-js";
import type { ReactNode } from "react";

import { Check, Code, Copy, Eye, X } from "@/components/icons";
import { installCommand } from "@/lib/install";
import { cn } from "@/lib/utils";

import { copyAnnouncement, useCopy } from "./use-copy";
import { usePackageManager } from "./use-package-manager";

const pill =
  "inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 font-medium text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

const trigger = cn(
  pill,
  "border-transparent text-muted-foreground hover:text-foreground",
  "data-[state=active]:border-border data-[state=active]:bg-muted/70 data-[state=active]:text-foreground"
);

/**
 * Page-level Preview / Code switcher for a component page. The Preview tab
 * holds only the live demo (+ props); switching to Code reveals installation
 * and the full source. `installName` powers the top-right copy action: it
 * copies the install command for the package manager the visitor last picked.
 */
export function ComponentView({
  preview,
  code,
  installName,
}: {
  preview: ReactNode;
  code: ReactNode;
  installName?: string;
}) {
  const [pm] = usePackageManager();
  const command = installName ? installCommand(installName, pm) : undefined;
  const { state, copy } = useCopy(command);

  return (
    <Tabs.Root
      defaultValue="preview"
      onValueChange={(value) => {
        if (value !== "code") return;
        posthog.capture("source_code_viewed", {
          item_name: installName,
          item_type: "component",
        });
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <Tabs.List className="inline-flex items-center gap-2">
          <Tabs.Trigger value="preview" className={trigger}>
            <Eye className="size-4" />
            Preview
          </Tabs.Trigger>
          <Tabs.Trigger value="code" className={trigger}>
            <Code className="size-4" />
            Code
          </Tabs.Trigger>
        </Tabs.List>

        {command ? (
          <>
            <button
              type="button"
              onClick={async () => {
                if ((await copy()) !== "copied") return;
                posthog.capture("install_command_copied", {
                  item_name: installName,
                  package_manager: pm,
                  source: "component_header",
                });
              }}
              aria-label={`Copy install command (${pm})`}
              title={command}
              className={cn(pill, "border-border text-muted-foreground hover:text-foreground")}
            >
              {state === "copied" ? (
                <Check aria-hidden className="size-4 text-brand-text" />
              ) : state === "failed" ? (
                <X aria-hidden className="size-4 text-destructive" />
              ) : (
                <Copy aria-hidden className="size-4" />
              )}
              <span aria-hidden>
                {state === "copied"
                  ? "Copied"
                  : state === "failed"
                    ? "Couldn't copy"
                    : "Copy install"}
              </span>
            </button>
            <span role="status" className="sr-only">
              {copyAnnouncement[state]}
            </span>
          </>
        ) : null}
      </div>

      <Tabs.Content value="preview" className="mt-5 focus-visible:outline-hidden" tabIndex={-1}>
        {preview}
      </Tabs.Content>
      <Tabs.Content value="code" className="mt-5 focus-visible:outline-hidden" tabIndex={-1}>
        {code}
      </Tabs.Content>
    </Tabs.Root>
  );
}

/**
 * TypeScript / JavaScript source switcher. Both variants arrive pre-rendered
 * (server-highlighted) as nodes; this only flips between them.
 */
export function SourceTabs({ ts, js }: { ts: ReactNode; js: ReactNode }) {
  return (
    <Tabs.Root defaultValue="ts">
      <Tabs.List className="inline-flex items-center gap-1 rounded-lg border border-border bg-card/60 p-1">
        {(["ts", "js"] as const).map((lang) => (
          <Tabs.Trigger
            key={lang}
            value={lang}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-3 font-medium text-muted-foreground text-xs uppercase tracking-wide transition-colors data-[state=active]:bg-muted data-[state=active]:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {lang === "ts" ? "TypeScript" : "JavaScript"}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <Tabs.Content value="ts" className="focus-visible:outline-hidden" tabIndex={-1}>
        {ts}
      </Tabs.Content>
      <Tabs.Content value="js" className="focus-visible:outline-hidden" tabIndex={-1}>
        {js}
      </Tabs.Content>
    </Tabs.Root>
  );
}
