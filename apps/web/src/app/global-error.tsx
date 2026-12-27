"use client";

import ErrorPage from "./error";

import "./globals.css";

/**
 * Catches what `error.tsx` can't: errors thrown by the root layout. It replaces
 * that layout, so it brings its own document. Rendering `ErrorPage` reports the
 * error to PostHog the same way.
 */
export default function RootError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <ErrorPage {...props} />
      </body>
    </html>
  );
}
