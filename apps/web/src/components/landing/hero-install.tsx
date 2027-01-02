"use client";

import posthog from "posthog-js";

import { CopyButton } from "@/components/registry/copy-button";
import { usePackageManager } from "@/components/registry/use-package-manager";
import { installCommand, runnerFor } from "@/lib/install";

const NAME = "button";

/** The first command a visitor needs, ready to copy. */
export function HeroInstall() {
  const [pm] = usePackageManager();
  const command = installCommand(NAME, pm);
  return (
    <div className="flex w-full max-w-md items-center gap-2 rounded-2xl border border-white/10 bg-code py-1.5 ps-4 pe-1.5 text-code-foreground shadow-[0_10px_18px_-8px_rgb(0_0_0/0.35),0_30px_50px_-28px_rgb(0_0_0/0.5)]">
      <span aria-hidden className="select-none font-mono text-sm text-white/45">
        $
      </span>
      <code
        title={command}
        className="min-w-0 flex-1 truncate py-2 text-start font-mono text-[0.8125rem]"
      >
        <span className="text-white/60">{runnerFor(pm)} add</span> @evaui/{NAME}
      </code>
      <CopyButton
        value={command}
        label="Copy the install command"
        className="rounded-lg border-white/15 bg-white/8 text-white/75 hover:bg-white/15 hover:text-white"
        onCopied={() =>
          posthog.capture("install_command_copied", {
            item_name: NAME,
            package_manager: pm,
            source: "hero",
          })
        }
      />
    </div>
  );
}
