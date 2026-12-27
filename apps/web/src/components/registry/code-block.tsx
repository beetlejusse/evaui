"use client";

import posthog from "posthog-js";
import { useId, useState } from "react";

import { ChevronDown } from "@/components/icons";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

interface CodeBlockProps {
  /** Raw code — used for the copy button and the plain fallback rendering. */
  code: string;
  /** Server-highlighted Shiki HTML. When present it replaces the plain <pre>. */
  html?: string;
  language?: string;
  /** Optional filename shown in the header bar. */
  filename?: string;
  className?: string;
  /**
   * Collapse long snippets to a short preview with an "Expand snippet" button.
   * No-op when the code is already short.
   */
  collapsible?: boolean;
  /** Replaces the default `code_copied` event after a successful copy. */
  onCopied?: () => void;
}

/** Rough line count above which a collapsible block starts collapsed. */
const COLLAPSE_THRESHOLD = 14;

/**
 * The site's code surface: dark in both themes, filename + copy in the header,
 * Shiki token colors and CSS line numbers when highlighted HTML is provided.
 */
export function CodeBlock({
  code,
  html,
  language = "tsx",
  filename,
  className,
  collapsible = false,
  onCopied,
}: CodeBlockProps) {
  const isLong = code.split("\n").length > COLLAPSE_THRESHOLD;
  const canCollapse = collapsible && isLong;
  const [expanded, setExpanded] = useState(false);
  const collapsed = canCollapse && !expanded;
  const name = filename ?? language;
  const regionId = useId();

  return (
    <figure
      className={cn(
        "code-surface group relative my-4 overflow-hidden rounded-xl border border-border bg-code text-code-foreground",
        className
      )}
    >
      <figcaption className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="font-mono text-xs text-white/60">{name}</span>
        <CopyButton
          value={code}
          label={`Copy ${name} code`}
          onCopied={
            onCopied ?? (() => posthog.capture("code_copied", { filename: name, language }))
          }
          className="border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
        />
      </figcaption>

      <div className="relative">
        {/* Focusable so the keyboard can scroll long lines; out of the tab order while collapsed. */}
        <div
          id={regionId}
          role="region"
          aria-label={`${name} source`}
          tabIndex={collapsed ? -1 : 0}
          className={cn(
            "overflow-x-auto focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
            collapsed && "max-h-80 overflow-hidden"
          )}
        >
          {html ? (
            <div
              className="py-4 text-[0.8125rem] leading-relaxed"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted Shiki output rendered on our own server
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <pre className="px-4 py-4 text-[0.8125rem] leading-relaxed">
              <code className="font-mono">{code}</code>
            </pre>
          )}
        </div>

        {canCollapse ? (
          <div
            className={cn(
              "flex justify-center",
              collapsed
                ? "-mt-20 pointer-events-none relative bg-linear-to-t from-code via-code/90 to-transparent pt-14 pb-5"
                : "border-white/10 border-t py-3"
            )}
          >
            <button
              type="button"
              aria-expanded={!collapsed}
              aria-controls={regionId}
              onClick={() => setExpanded((v) => !v)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 font-medium text-sm text-white/80 backdrop-blur transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              {collapsed ? "Expand snippet" : "Collapse snippet"}
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-200 motion-reduce:transition-none",
                  !collapsed && "rotate-180"
                )}
              />
            </button>
          </div>
        ) : null}
      </div>
    </figure>
  );
}
