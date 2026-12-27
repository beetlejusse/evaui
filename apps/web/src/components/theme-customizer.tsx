"use client";

import { Check, Heart, Search, Star } from "@/components/icons";
import { Button } from "@evaui/registry/ui/button";
import { ShimmerButton } from "@evaui/registry/ui/shimmer-button";
import posthog from "posthog-js";
import { useEffect, useState } from "react";

import { useAccent } from "@/components/providers/accent-provider";
import { CodeBlock } from "@/components/registry/code-block";
import { type RadiusOption, radiusOptions, serializeTheme, swatchVars } from "@/lib/themes";
import { cn } from "@/lib/utils";
import { withoutTransitions } from "@/lib/without-transitions";

/** A panel's small heading; inside a fieldset it is the group's `legend`. */
function PanelLabel({ children, as: Tag = "p" }: { children: string; as?: "p" | "legend" }) {
  return (
    <Tag className="mb-4 font-medium text-muted-foreground text-xs uppercase tracking-[0.2em]">
      {children}
    </Tag>
  );
}

export function ThemeCustomizer() {
  const { presets, accentId, accent, setAccent } = useAccent();
  const [radius, setRadius] = useState<RadiusOption>("0.85rem");

  useEffect(() => {
    const root = document.documentElement;
    withoutTransitions(() => root.style.setProperty("--radius", radius));
    return () => {
      root.style.removeProperty("--radius");
    };
  }, [radius]);

  const css = serializeTheme(accent, radius);

  // grid-cols-1 caps the stacked column at the viewport width; an implicit
  // column would grow to the widest line of the CSS block and run off phones.
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-8">
      {/* ---------- controls ---------- */}
      <div className="glass-strong space-y-8 rounded-2xl p-5 lg:sticky lg:top-24 sm:p-6">
        <fieldset>
          <PanelLabel as="legend">Accent</PanelLabel>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === accentId}
                onClick={() => setAccent(p.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-[color,background-color,border-color]",
                  p.id === accentId
                    ? "border-primary bg-accent/50"
                    : "border-border hover:border-primary/40"
                )}
              >
                <span
                  // Both modes' colours go in as variables and CSS picks one, so
                  // the server render already matches the page's light or dark.
                  className="size-4 shrink-0 rounded-full bg-(--swatch-light) ring-1 ring-black/10 dark:bg-(--swatch-dark) dark:ring-white/15"
                  style={swatchVars(p)}
                />
                <span className="truncate">{p.label}</span>
                {p.id === accentId ? (
                  <Check aria-hidden className="ms-auto size-4 shrink-0 text-brand-text" />
                ) : null}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <PanelLabel as="legend">Radius</PanelLabel>
          <div className="flex flex-wrap gap-2">
            {radiusOptions.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={r === radius}
                onClick={() => setRadius(r)}
                className={cn(
                  "min-w-14 rounded-lg border px-3 py-1.5 text-sm transition-[color,background-color,border-color]",
                  r === radius
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                {r === "0" ? "0" : r.replace("rem", "")}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <PanelLabel>Copy the CSS</PanelLabel>
          <p className="mb-3 text-muted-foreground text-sm">
            Paste into your{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">globals.css</code>.
          </p>
          <CodeBlock
            code={css}
            language="css"
            filename="globals.css"
            onCopied={() => posthog.capture("theme_css_copied", { accent: accentId, radius })}
          />
        </div>
      </div>

      {/* ---------- live preview (fills the width) ---------- */}
      <div className="glass-strong bg-noise relative rounded-2xl p-6 sm:p-8">
        <div className="relative z-10 flex items-baseline justify-between">
          <PanelLabel>Live preview</PanelLabel>
          <span className="rounded-full bg-primary/15 px-2.5 py-1 font-medium text-brand-text text-xs">
            {accent.label}
          </span>
        </div>

        <div className="relative z-10 grid gap-5 md:grid-cols-2">
          {/* buttons */}
          <div className="rounded-2xl border border-border bg-background/60 p-5 md:col-span-2">
            <p className="mb-4 font-medium text-sm">Buttons</p>
            <div className="flex flex-wrap items-center gap-3">
              <ShimmerButton>
                <Star className="size-4" /> Get started
              </ShimmerButton>
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Delete</Button>
              <Button size="icon" variant="outline" aria-label="Like">
                <Heart className="size-4" />
              </Button>
            </div>
          </div>

          {/* card */}
          <div className="rounded-2xl border border-border bg-background/60 p-5">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Check className="size-4" />
              </span>
              <p className="font-semibold">Card title</p>
            </div>
            <p className="mt-3 text-muted-foreground text-sm leading-relaxed">
              A surface using the theme’s radius, accent ring, and tokens.
            </p>
            <div className="mt-4 flex gap-2">
              <Button size="sm">Confirm</Button>
              <Button size="sm" variant="ghost">
                Cancel
              </Button>
            </div>
          </div>

          {/* form */}
          <div className="rounded-2xl border border-border bg-background/60 p-5">
            <p className="mb-4 font-medium text-sm">Inputs</p>
            <div className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  name="preview-search"
                  aria-label="Search (sample field)"
                  autoComplete="off"
                  placeholder="Search…"
                  className="h-10 w-full rounded-lg border border-input bg-background ps-9 pe-3 text-base outline-hidden transition-colors focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {["React", "Next.js", "Tailwind"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-muted-foreground text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-start text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Focusable field
              </button>
            </div>
          </div>

          {/* stat tiles */}
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3 md:col-span-2">
            {[
              { label: "Downloads", value: "128k" },
              { label: "Stars", value: "4.2k" },
              { label: "Forks", value: "312" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-background/60 p-4 text-center"
              >
                <p className="font-display font-bold text-2xl text-brand-text">{stat.value}</p>
                <p className="mt-1 text-muted-foreground text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
