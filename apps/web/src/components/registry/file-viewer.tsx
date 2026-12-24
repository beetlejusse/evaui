"use client";

import * as Tabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";

interface FileViewerProps {
  /** Where each file lands after an install, and its rendered code. */
  files: { path: string; code: ReactNode }[];
}

/** The files of a template: a list of paths beside the selected file's source. */
export function FileViewer({ files }: FileViewerProps) {
  return (
    <Tabs.Root
      defaultValue={files[0]?.path}
      orientation="vertical"
      className="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]"
    >
      <Tabs.List
        aria-label="Files"
        className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible"
      >
        {files.map(({ path }) => {
          const slash = path.lastIndexOf("/");
          return (
            <Tabs.Trigger
              key={path}
              value={path}
              className="shrink-0 rounded-lg px-3 py-2 text-left font-mono text-muted-foreground text-xs outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=active]:bg-muted data-[state=active]:text-foreground"
            >
              <span className="block text-[0.65rem] opacity-60">{path.slice(0, slash + 1)}</span>
              {path.slice(slash + 1)}
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>
      {files.map(({ path, code }) => (
        <Tabs.Content
          key={path}
          value={path}
          tabIndex={-1}
          className="min-w-0 focus-visible:outline-none"
        >
          {code}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
