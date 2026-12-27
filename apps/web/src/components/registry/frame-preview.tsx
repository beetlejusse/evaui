"use client";

import * as Tabs from "@radix-ui/react-tabs";
import posthog from "posthog-js";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { ArrowUpRight, Code, Eye, Monitor, Smartphone, Tablet } from "@/components/icons";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

const devices = [
  { id: "desktop", label: "Desktop width", width: "100%", icon: Monitor },
  { id: "tablet", label: "Tablet width", width: "48rem", icon: Tablet },
  { id: "phone", label: "Phone width", width: "24.5rem", icon: Smartphone },
] as const;

type Device = (typeof devices)[number]["id"];

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

const tab = cn(
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-transparent px-3 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground data-[state=active]:border-border data-[state=active]:bg-muted/70 data-[state=active]:text-foreground",
  focusRing
);

interface FramePreviewProps {
  /** Registry name of the block or template. */
  name: string;
  title: string;
  /** The install command, copied from the toolbar. */
  command: string;
  /** Contents of the Code tab. */
  code: ReactNode;
  /**
   * `fit` sizes the frame to the page inside it (blocks). `scroll` gives it a
   * screen-sized window that scrolls on its own (templates).
   */
  mode?: "fit" | "scroll";
}

/**
 * A live page in a frame, at desktop, tablet, or phone width.
 *
 * Responsive styles answer to the viewport, so a frame is the only honest way
 * to show a narrower layout. It loads when it comes near the screen, follows
 * the site's theme and accent (both live in localStorage, which frames on the
 * same origin share), and stays mounted behind the Code tab.
 */
export function FramePreview({ name, title, command, code, mode = "fit" }: FramePreviewProps) {
  const [device, setDevice] = useState<Device>("desktop");
  const [height, setHeight] = useState<number | null>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const observerRef = useRef<ResizeObserver | null>(null);
  const href = `/view/${name}`;
  const itemType = mode === "fit" ? "block" : "template";

  const track = useCallback(() => {
    const frame = frameRef.current;
    const view = frame?.contentWindow as (Window & typeof globalThis) | null | undefined;
    const root = frame?.contentDocument?.querySelector("[data-view-root]");
    if (mode !== "fit" || !view || !root) return;
    observerRef.current?.disconnect();
    observerRef.current = new view.ResizeObserver(() => {
      setHeight(Math.ceil(root.getBoundingClientRect().height));
    });
    observerRef.current.observe(root);
  }, [mode]);

  useEffect(() => {
    // The frame may have finished loading before React attached onLoad.
    if (frameRef.current?.contentDocument?.readyState === "complete") track();
    return () => observerRef.current?.disconnect();
  }, [track]);

  return (
    <Tabs.Root
      defaultValue="preview"
      onValueChange={(value) => {
        if (value !== "code") return;
        posthog.capture("source_code_viewed", { item_name: name, item_type: itemType });
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <Tabs.List className="inline-flex items-center gap-2" aria-label={`${title}: view`}>
          <Tabs.Trigger value="preview" className={tab}>
            <Eye className="size-4" />
            Preview
          </Tabs.Trigger>
          <Tabs.Trigger value="code" className={tab}>
            <Code className="size-4" />
            Code
          </Tabs.Trigger>
        </Tabs.List>

        <div className="flex items-center gap-2">
          <fieldset className="hidden items-center gap-0.5 rounded-lg border border-border p-0.5 md:flex">
            <legend className="sr-only">Preview width</legend>
            {devices.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-pressed={device === id}
                onClick={() => setDevice(id)}
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground",
                  focusRing,
                  device === id && "bg-muted text-foreground"
                )}
              >
                <Icon className="size-4" />
              </button>
            ))}
          </fieldset>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              posthog.capture("full_preview_opened", { item_name: name, item_type: itemType })
            }
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground",
              focusRing
            )}
          >
            Open
            <span className="sr-only">{title} on its own page</span>
            <ArrowUpRight className="size-3.5" />
          </a>
          <CopyButton
            value={command}
            variant="outline"
            size="sm"
            label="Copy install"
            onCopy={() =>
              posthog.capture("install_command_copied", {
                item_name: name,
                package_manager: "bun",
                source: "frame_preview",
              })
            }
          >
            <span className="hidden sm:inline">Copy install</span>
          </CopyButton>
        </div>
      </div>

      <Tabs.Content
        value="preview"
        forceMount
        tabIndex={-1}
        className="mt-4 focus-visible:outline-none data-[state=inactive]:hidden"
      >
        <div className="rounded-2xl border border-border bg-muted/30">
          <div
            className="mx-auto max-w-full overflow-hidden rounded-2xl transition-[width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: devices.find((entry) => entry.id === device)?.width }}
          >
            <iframe
              ref={frameRef}
              src={href}
              title={`${title} preview`}
              loading="lazy"
              onLoad={track}
              className={cn(
                "block w-full bg-background",
                mode === "scroll" && "h-[min(80dvh,54rem)]"
              )}
              style={mode === "fit" ? { height: height ?? 560 } : undefined}
            />
          </div>
        </div>
      </Tabs.Content>

      <Tabs.Content value="code" tabIndex={-1} className="mt-4 focus-visible:outline-none">
        {code}
      </Tabs.Content>
    </Tabs.Root>
  );
}
