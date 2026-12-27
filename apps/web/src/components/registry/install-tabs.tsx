"use client";

import * as Tabs from "@radix-ui/react-tabs";
import posthog from "posthog-js";

import { type PackageManager, installCommand, packageManagers } from "@/lib/install";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { usePackageManager } from "./use-package-manager";

const LABELS: Record<PackageManager, string> = {
  bun: "bun",
  npm: "npm",
  pnpm: "pnpm",
  yarn: "yarn",
};

/**
 * Install block with a package-manager switcher (bun / npm / pnpm / yarn). Each
 * tab shows the exact `shadcn add` invocation for that runner, with copy. The
 * choice is shared site-wide (see use-package-manager), so every install
 * command on the site follows the last one picked.
 */
export function InstallTabs({ name, className }: { name: string; className?: string }) {
  const [current, setCurrent] = usePackageManager();
  return (
    <Tabs.Root
      value={current}
      onValueChange={(value) => setCurrent(value as PackageManager)}
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-code text-code-foreground",
        className
      )}
    >
      <Tabs.List className="flex items-center gap-1 border-white/10 border-b px-2">
        {packageManagers.map((pm) => (
          <Tabs.Trigger
            key={pm}
            value={pm}
            className="relative rounded-md px-3 py-2.5 font-medium font-mono text-white/50 text-xs transition-colors hover:text-white/80 data-[state=active]:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=active]:after:absolute data-[state=active]:after:inset-x-2 data-[state=active]:after:-bottom-px data-[state=active]:after:h-0.5 data-[state=active]:after:rounded-full data-[state=active]:after:bg-code-foreground"
          >
            {LABELS[pm]}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {packageManagers.map((pm) => {
        const command = installCommand(name, pm);
        return (
          <Tabs.Content
            key={pm}
            value={pm}
            // The panel holds no control of its own, so it stays out of the tab order.
            tabIndex={-1}
            className="flex items-center gap-3 px-4 py-3 focus-visible:outline-hidden"
          >
            <span className="select-none font-mono text-white/30 text-sm">$</span>
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[0.8125rem]">
              {command}
            </code>
            <CopyButton
              value={command}
              label={`Copy ${pm} install command`}
              onCopied={() =>
                posthog.capture("install_command_copied", {
                  item_name: name,
                  package_manager: pm,
                  source: "install_tabs",
                })
              }
              className="border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
            />
          </Tabs.Content>
        );
      })}
    </Tabs.Root>
  );
}
