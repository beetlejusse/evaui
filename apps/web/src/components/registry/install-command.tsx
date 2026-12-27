"use client";

import posthog from "posthog-js";

import { installCommand } from "@/lib/install";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { usePackageManager } from "./use-package-manager";

interface InstallCommandProps {
  name: string;
  raw?: string;
  className?: string;
}

export function InstallCommand({ name, raw, className }: InstallCommandProps) {
  const [pm] = usePackageManager();
  const command = raw ?? installCommand(name, pm);
  return (
    <div
      className={cn(
        "glass flex items-center gap-2.5 rounded-xl py-2.5 ps-3 pe-2.5 sm:gap-3",
        className
      )}
    >
      <div className="relative min-w-0 flex-1">
        <code className="block overflow-x-auto whitespace-nowrap font-mono text-[0.8125rem] text-foreground sm:text-sm">
          {command}
        </code>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 end-0 w-8 bg-linear-to-l from-glass to-transparent rtl:bg-linear-to-r"
        />
      </div>
      <CopyButton
        value={command}
        label={`Copy install command for ${name}`}
        onCopied={() =>
          posthog.capture("install_command_copied", {
            item_name: name,
            package_manager: pm,
            source: "install_command",
          })
        }
      />
    </div>
  );
}
