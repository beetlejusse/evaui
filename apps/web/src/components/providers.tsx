"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { AccentProvider } from "@/components/providers/accent-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      {/* motion/react animates even under reduced motion unless told otherwise. */}
      <MotionConfig reducedMotion="user">
        <AccentProvider>{children}</AccentProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
