import type { Metadata } from "next";

import { PageIntro } from "@/components/site/page-intro";
import { ThemeCustomizer } from "@/components/theme-customizer";

export const metadata: Metadata = {
  title: "Themes",
  description:
    "Pick an accent and radius, preview it live across real components, and copy a ready-to-paste CSS block.",
};

export default function ThemesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
      <PageIntro
        label="Theme studio"
        title="Themes"
        description="Pick an accent and a radius. Every change applies live to the preview and to the rest of the site. When it looks right, copy the CSS into your project."
      />
      <ThemeCustomizer />
    </div>
  );
}
