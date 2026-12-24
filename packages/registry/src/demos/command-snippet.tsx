"use client";

import { CommandSnippet } from "@/components/ui/command-snippet";

import type { DemoMap } from "./types";

function CommandSnippetDemo() {
  return <CommandSnippet size="lg" command="npx shadcn@latest add @evaui/button" />;
}

function CommandSnippetPromptDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-3">
      <CommandSnippet command="bun run dev" />
      <CommandSnippet prompt=">" command="git log --oneline --graph --decorate --all" />
    </div>
  );
}

const demos: DemoMap = {
  "command-snippet": CommandSnippetDemo,
  "command-snippet-prompt": CommandSnippetPromptDemo,
};

export default demos;
