"use client";

import * as React from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizablePanelHandle,
} from "@/components/ui/resizable";

import type { DemoMap } from "./types";

const folders = ["Inbox", "Drafts", "Sent", "Archive"];
const files = ["app.tsx", "routes.ts", "theme.css"];

function ResizableDemo() {
  return (
    <div className="h-56 w-full max-w-lg">
      <ResizablePanelGroup className="rounded-lg border bg-card text-card-foreground">
        <ResizablePanel defaultSize="35%" minSize="20%" maxSize="50%">
          <ul aria-label="Folders" className="grid gap-1 p-3 text-sm">
            {folders.map((folder, index) => (
              <li
                key={folder}
                aria-current={index === 0 ? "true" : undefined}
                className="truncate rounded-sm px-2 py-1.5 aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground"
              >
                {folder}
              </li>
            ))}
          </ul>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize folder list" />
        <ResizablePanel defaultSize="65%" minSize="30%">
          <div className="grid gap-1 p-4">
            <p className="font-medium text-sm">Grace Hopper</p>
            <p className="text-pretty text-muted-foreground text-sm">
              The compiler notes are attached. Drag the handle, or focus it and press the arrow
              keys, to give this pane more room.
            </p>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function ResizableVerticalDemo() {
  return (
    <div className="h-64 w-full max-w-sm">
      <ResizablePanelGroup
        orientation="vertical"
        className="rounded-lg border bg-card text-card-foreground"
      >
        <ResizablePanel defaultSize="30%" minSize="20%">
          <div className="flex h-full items-center justify-center p-4 font-medium text-sm">
            Header
          </div>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize header" />
        <ResizablePanel defaultSize="70%" minSize="30%">
          <div className="flex h-full items-center justify-center p-4 text-muted-foreground text-sm">
            Content
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function ResizableNestedDemo() {
  const filesId = React.useId();
  const filesPanel = React.useRef<ResizablePanelHandle>(null);
  const [filesOpen, setFilesOpen] = React.useState(true);

  return (
    <div className="h-72 w-full max-w-xl">
      <ResizablePanelGroup
        onLayoutChange={(layout) => setFilesOpen((layout[filesId] ?? 0) > 0)}
        className="rounded-lg border bg-card font-mono text-card-foreground text-xs"
      >
        <ResizablePanel
          id={filesId}
          panelRef={filesPanel}
          defaultSize="28%"
          minSize="8rem"
          collapsible
        >
          <ul aria-label="Files" className="grid gap-1.5 p-3">
            <li className="text-muted-foreground">src</li>
            {files.map((file) => (
              <li key={file} className="truncate ps-3">
                {file}
              </li>
            ))}
          </ul>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize file tree" />
        <ResizablePanel defaultSize="72%" minSize="40%">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="65%" minSize="25%">
              <div className="grid gap-1 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-muted-foreground">app.tsx</p>
                  <button
                    type="button"
                    aria-controls={filesId}
                    aria-expanded={filesOpen}
                    onClick={() => {
                      const panel = filesPanel.current;
                      if (panel?.isCollapsed()) panel.expand();
                      else panel?.collapse();
                    }}
                    className="inline-flex h-6 shrink-0 items-center rounded-sm border px-2 font-sans text-muted-foreground text-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-expanded:text-foreground"
                  >
                    Files
                  </button>
                </div>
                <p className="whitespace-pre">export function App() {"{"}</p>
                <p className="whitespace-pre ps-4">return &lt;Routes /&gt;;</p>
                <p className="whitespace-pre">{"}"}</p>
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize terminal" />
            <ResizablePanel defaultSize="35%" minSize="20%">
              <div className="grid gap-1 p-3">
                <p className="text-muted-foreground">Terminal</p>
                <p className="whitespace-pre">$ bun run dev</p>
                <p className="whitespace-pre">{"ready in 212\u00a0ms"}</p>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

const demos: DemoMap = {
  resizable: ResizableDemo,
  "resizable-vertical": ResizableVerticalDemo,
  "resizable-nested": ResizableNestedDemo,
};

export default demos;
