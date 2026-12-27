"use client";

import { Button } from "@evaui/registry/ui/button";
import Link from "next/link";
import posthog from "posthog-js";
import { useEffect } from "react";

import { siteConfig } from "@/config/site";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // A boundary swallows the error, so PostHog's autocapture never sees it.
    posthog.captureException(error);
    posthog.logger.error("page render failed", { digest: error.digest });
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm font-semibold text-destructive">Error</p>
      <h1 className="mt-3 text-balance font-bold font-display text-3xl tracking-tight">
        This page didn’t load
      </h1>
      <p className="mt-3 text-pretty text-muted-foreground">
        Try again, or go back home. If it keeps happening,{" "}
        <a
          href={`${siteConfig.links.github}/issues`}
          target="_blank"
          rel="noreferrer"
          className="text-foreground underline underline-offset-4"
        >
          open an issue on GitHub
        </a>{" "}
        and include the reference below.
      </p>
      {error.digest ? (
        <p className="mt-2 font-mono text-muted-foreground text-xs">Reference: {error.digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" asChild>
          <Link href="/">Back home</Link>
        </Button>
      </div>
    </div>
  );
}
