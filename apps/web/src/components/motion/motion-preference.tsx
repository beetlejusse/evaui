"use client";

import { MotionToggle } from "@evaui/registry/ui/motion-toggle";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "evaui-motion-paused";

interface MotionPreference {
  paused: boolean;
  setPaused: (paused: boolean) => void;
}

const MotionPreferenceContext = createContext<MotionPreference | null>(null);

/**
 * A site-wide pause for decorative motion (WCAG 2.2.2): the marquee, the hero's
 * pulsing bars and drifting glows. The choice is remembered, and it is written
 * to `<html data-motion="paused">`; globals.css then stops the CSS loops inside
 * every container marked `data-motion-loop`. Reduced-motion users never see
 * these loops in the first place.
 */
export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  const [paused, setPausedState] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(STORAGE_KEY) === "true") setPausedState(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (paused) root.dataset.motion = "paused";
    else delete root.dataset.motion;
  }, [paused]);

  const setPaused = useCallback((next: boolean) => {
    setPausedState(next);
    window.localStorage.setItem(STORAGE_KEY, String(next));
  }, []);

  const value = useMemo(() => ({ paused, setPaused }), [paused, setPaused]);
  return (
    <MotionPreferenceContext.Provider value={value}>{children}</MotionPreferenceContext.Provider>
  );
}

export function useMotionPreference(): MotionPreference {
  const ctx = useContext(MotionPreferenceContext);
  if (!ctx) throw new Error("useMotionPreference must be used within MotionPreferenceProvider");
  return ctx;
}

/** The pause/play button for the site's decorative motion. */
export function SiteMotionToggle({ className }: { className?: string }) {
  const { paused, setPaused } = useMotionPreference();
  return (
    <MotionToggle
      paused={paused}
      onPausedChange={setPaused}
      label="background motion"
      className={className}
    />
  );
}
