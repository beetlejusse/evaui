import type { CSSProperties } from "react";

export interface ThemeTokens {
  primary: string;
  "primary-foreground": string;
  ring: string;
  /**
   * The accent as a text colour. `--primary` is tuned as a fill, and several
   * presets are too light to read as small text on the page, so text gets
   * its own value that keeps 4.5:1 on the background and on a primary/10 tint.
   */
  "brand-text": string;
}

export interface ThemePreset {
  id: string;
  label: string;
  light: ThemeTokens;
  dark: ThemeTokens;
}

export const themePresets: ThemePreset[] = [
  // The default accent: listed first, and mirrored in globals.css so the
  // server-rendered page already shows it.
  {
    id: "rose",
    label: "Rose",
    light: {
      primary: "oklch(0.56 0.22 15)",
      "primary-foreground": "oklch(0.98 0 0)",
      ring: "oklch(0.56 0.22 15)",
      "brand-text": "oklch(0.53 0.21 15)",
    },
    dark: {
      primary: "oklch(0.7 0.19 15)",
      "primary-foreground": "oklch(0.16 0.03 15)",
      ring: "oklch(0.7 0.19 15)",
      "brand-text": "oklch(0.7 0.19 15)",
    },
  },
  {
    id: "violet",
    label: "Violet",
    light: {
      primary: "oklch(0.55 0.24 292)",
      "primary-foreground": "oklch(0.98 0 0)",
      ring: "oklch(0.55 0.24 292)",
      "brand-text": "oklch(0.55 0.24 292)",
    },
    dark: {
      primary: "oklch(0.72 0.18 292)",
      "primary-foreground": "oklch(0.16 0.02 292)",
      ring: "oklch(0.72 0.18 292)",
      "brand-text": "oklch(0.72 0.18 292)",
    },
  },
  {
    id: "neutral",
    label: "Neutral",
    light: {
      primary: "oklch(0.205 0 0)",
      "primary-foreground": "oklch(0.985 0 0)",
      ring: "oklch(0.556 0 0)",
      "brand-text": "oklch(0.205 0 0)",
    },
    dark: {
      primary: "oklch(0.922 0 0)",
      "primary-foreground": "oklch(0.205 0 0)",
      ring: "oklch(0.556 0 0)",
      "brand-text": "oklch(0.922 0 0)",
    },
  },
  {
    id: "blue",
    label: "Blue",
    light: {
      primary: "oklch(0.55 0.2 255)",
      "primary-foreground": "oklch(0.98 0 0)",
      ring: "oklch(0.55 0.2 255)",
      "brand-text": "oklch(0.53 0.17 255)",
    },
    dark: {
      primary: "oklch(0.7 0.16 255)",
      "primary-foreground": "oklch(0.16 0.03 255)",
      ring: "oklch(0.7 0.16 255)",
      "brand-text": "oklch(0.7 0.16 255)",
    },
  },
  {
    id: "emerald",
    label: "Emerald",
    light: {
      primary: "oklch(0.6 0.15 160)",
      "primary-foreground": "oklch(0.16 0.03 160)",
      ring: "oklch(0.6 0.15 160)",
      "brand-text": "oklch(0.51 0.115 160)",
    },
    dark: {
      primary: "oklch(0.72 0.14 160)",
      "primary-foreground": "oklch(0.16 0.03 160)",
      ring: "oklch(0.72 0.14 160)",
      "brand-text": "oklch(0.72 0.14 160)",
    },
  },
  {
    id: "amber",
    label: "Amber",
    light: {
      primary: "oklch(0.72 0.16 70)",
      "primary-foreground": "oklch(0.2 0.02 70)",
      ring: "oklch(0.54 0.117 70)",
      "brand-text": "oklch(0.54 0.117 70)",
    },
    dark: {
      primary: "oklch(0.78 0.15 70)",
      "primary-foreground": "oklch(0.2 0.02 70)",
      ring: "oklch(0.78 0.15 70)",
      "brand-text": "oklch(0.78 0.15 70)",
    },
  },
];

/**
 * A preset's fill and its foreground for both modes, as CSS variables. A
 * swatch reads them with `bg-(--swatch-light) dark:bg-(--swatch-dark)`, so the
 * colour follows light/dark in CSS and needs no client-side mode check.
 */
export function swatchVars(preset: ThemePreset): CSSProperties {
  return {
    "--swatch-light": preset.light.primary,
    "--swatch-dark": preset.dark.primary,
    "--swatch-fg-light": preset.light["primary-foreground"],
    "--swatch-fg-dark": preset.dark["primary-foreground"],
  } as CSSProperties;
}

export const radiusOptions = ["0", "0.3rem", "0.5rem", "0.75rem", "0.85rem", "1rem"] as const;
export type RadiusOption = (typeof radiusOptions)[number];

/** The tokens a shadcn project's `globals.css` defines; `brand-text` is this site's own. */
const EXPORTED_TOKENS = ["primary", "primary-foreground", "ring"] as const;

export function serializeTheme(preset: ThemePreset, radius: string): string {
  const lines = (tokens: ThemeTokens) =>
    EXPORTED_TOKENS.map((k) => `    --${k}: ${tokens[k]};`).join("\n");
  const lightLines = lines(preset.light);
  const darkLines = lines(preset.dark);
  return `:root {
    --radius: ${radius};
${lightLines}
}

.dark {
${darkLines}
}`;
}
