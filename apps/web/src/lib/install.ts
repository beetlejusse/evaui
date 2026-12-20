import { siteConfig } from "@/config/site";
export type PackageManager = "bun" | "npm" | "pnpm" | "yarn";

const RUNNERS: Record<PackageManager, string> = {
  bun: "bunx shadcn@latest",
  npm: "npx shadcn@latest",
  pnpm: "pnpm dlx shadcn@latest",
  yarn: "yarn dlx shadcn@latest",
};

export const packageManagers = Object.keys(RUNNERS) as PackageManager[];

/** The runner a package manager uses for the shadcn CLI, e.g. `bunx shadcn@latest`. */
export function runnerFor(pm: PackageManager = "bun"): string {
  return RUNNERS[pm];
}

export function installCommand(name: string, pm: PackageManager = "bun"): string {
  return `${RUNNERS[pm]} add ${siteConfig.namespace}/${name}`;
}

export function initCommandFor(pm: PackageManager = "bun"): string {
  return `${RUNNERS[pm]} init`;
}

export const initCommand = initCommandFor("bun");
