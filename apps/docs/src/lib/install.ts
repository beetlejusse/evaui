import { siteConfig } from "@/config/site";

/**
 * How each package manager runs the shadcn CLI without installing it. The
 * docs write commands with `bunx`; the command tabs swap the runner per tab.
 * Matches the main site's lib/install.ts.
 */
export type PackageManager = "bun" | "npm" | "pnpm" | "yarn";

export const RUNNERS: Record<PackageManager, string> = {
  bun: "bunx",
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
};

export const packageManagers = Object.keys(RUNNERS) as PackageManager[];

/** The install command for a component, e.g. `npx shadcn@latest add @evaui/button`. */
export function installCommand(name: string, pm: PackageManager = "bun"): string {
  return `${RUNNERS[pm]} shadcn@latest add ${siteConfig.namespace}/${name}`;
}

/** Rewrite a `bunx …` command for another package manager. */
export function withRunner(command: string, pm: PackageManager): string {
  return command.replace(/^bunx /gm, `${RUNNERS[pm]} `);
}
