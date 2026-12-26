"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import * as React from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizablePanelHandle,
} from "@/components/ui/resizable";

import { people, photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const mail = [
  {
    person: people.maya,
    subject: "The line between us",
    time: "09:12",
    body: "Drag it, or focus it and press the arrow keys. The list always keeps a quarter of the window, so nobody gets squeezed out.",
  },
  {
    person: people.daniel,
    subject: "Lunch on Friday",
    time: "08:40",
    body: "The place by the harbor has a table for nine at half past twelve. I said yes before somebody else did.",
  },
  {
    person: people.amara,
    subject: "Interview notes",
    time: "Tue",
    body: "Six people, one complaint: they could not find the invoice. In the draft it is the first thing on the order page.",
  },
  {
    person: people.noah,
    subject: "Photos from Lofoten",
    time: "Mon",
    body: "All 214 of them. The first ten are good and the rest are of the same gull.",
  },
] as const;
const files = ["app.tsx", "routes.ts", "theme.css"];

function ResizableDemo() {
  const [open, setOpen] = React.useState(0);
  const message = mail[open] ?? mail[0];

  return (
    <div className="h-84 w-full max-w-3xl">
      <ResizablePanelGroup className={cn(panel, "overflow-hidden")}>
        <ResizablePanel defaultSize="40%" minSize="26%" maxSize="60%">
          <ul aria-label="Messages" className="grid gap-0.5 p-2">
            {mail.map(({ person, subject, time }, index) => (
              <li key={subject}>
                <button
                  type="button"
                  aria-current={index === open}
                  onClick={() => setOpen(index)}
                  className="flex w-full items-center gap-3 rounded-lg p-2.5 text-start text-sm outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-muted"
                >
                  <img
                    src={person.avatar}
                    alt=""
                    width={36}
                    height={36}
                    className="size-9 shrink-0 rounded-full bg-muted object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className="flex-1 truncate font-medium">{person.name}</span>
                      <span className="shrink-0 text-muted-foreground text-xs tabular-nums max-sm:hidden">
                        {time}
                      </span>
                    </span>
                    <span className="block truncate text-muted-foreground">{subject}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize message list" />
        <ResizablePanel defaultSize="60%" minSize="40%">
          <div className="flex h-full flex-col p-5">
            <p className="text-balance font-semibold text-xl tracking-tight">{message.subject}</p>
            <p className="mt-1 text-muted-foreground text-sm">
              {message.person.name}, {message.time}
            </p>
            <p className="mt-4 text-pretty text-sm leading-relaxed">{message.body}</p>
            <Button variant="outline" size="sm" className="mt-auto self-start">
              Reply
            </Button>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function ResizableVerticalDemo() {
  return (
    <div className="h-80 w-full max-w-md">
      <ResizablePanelGroup
        orientation="vertical"
        className="overflow-hidden rounded-lg border bg-card text-card-foreground"
      >
        <ResizablePanel defaultSize="55%" minSize="25%">
          <img
            src={photo(scenes.skyline, 448, 300)}
            alt="A city skyline at dusk"
            className="size-full bg-muted object-cover"
          />
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize photo" />
        <ResizablePanel defaultSize="45%" minSize="25%">
          <div className="p-4 text-sm">
            <p className="font-medium">Notes</p>
            <p className="mt-1 text-pretty text-muted-foreground">
              Blue hour, from the roof of the parking garage. Drag the line to give the picture or
              the notes more room.
            </p>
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
