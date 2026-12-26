import { ArrowLeft02Icon, RssIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { ChangelogFeed } from "@/components/changelog/changelog-feed";
import { AppName } from "@/components/ui/app-logo";
import { Button } from "@/components/ui/button";

export default function ChangelogPage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <a
          href="/"
          className="inline-flex items-center gap-2 rounded-sm text-muted-foreground text-sm outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <HugeiconsIcon
            icon={ArrowLeft02Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-4 rtl:rotate-180"
          />
          <AppName fallback="Your app" />
        </a>
        <Button asChild variant="outline" size="sm">
          <a href="/changelog.xml">
            <HugeiconsIcon icon={RssIcon} strokeWidth={2} aria-hidden="true" />
            RSS
          </a>
        </Button>
      </header>

      <main className="mx-auto max-w-5xl px-6">
        <div className="pt-16 pb-14 sm:pt-28 sm:pb-20">
          <h1 className="font-semibold text-6xl leading-none tracking-[-0.05em] sm:text-8xl">
            Changelog
          </h1>
          <p className="mt-6 max-w-lg text-pretty text-lg text-muted-foreground leading-relaxed">
            What changed in <AppName fallback="your app" />, about every three weeks. We write it
            the way we write briefs: the part you need first.
          </p>
        </div>
        <ChangelogFeed />
      </main>

      <footer className="mx-auto max-w-5xl px-6">
        <p className="border-t py-10 text-muted-foreground text-sm">
          Older releases are in the{" "}
          <a
            href="#archive"
            className="rounded-sm text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            archive
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
