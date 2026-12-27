"use client";

import posthog from "posthog-js";
import { useCallback, useSyncExternalStore } from "react";

import { type PackageManager, packageManagers } from "@/lib/install";

const STORAGE_KEY = "evaui-package-manager";
const EVENT = "evaui:package-manager";

function read(): PackageManager {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return packageManagers.includes(saved as PackageManager) ? (saved as PackageManager) : "bun";
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * The visitor's package manager, shared by every install command on the site:
 * pick npm in one install block and the other blocks, the page's copy button
 * and the navbar command all follow. Remembered across visits; bun until then
 * (and on the server).
 */
export function usePackageManager() {
  const pm = useSyncExternalStore(subscribe, read, () => "bun" as PackageManager);
  const setPm = useCallback((next: PackageManager) => {
    // The tabs report one mouse click twice: on press, then on focus.
    if (next === read()) return;
    window.localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event(EVENT));
    posthog.capture("package_manager_selected", { package_manager: next });
  }, []);
  return [pm, setPm] as const;
}
