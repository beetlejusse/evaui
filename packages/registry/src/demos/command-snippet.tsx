"use client";

import { AppLogo } from "@/components/ui/app-logo";
import { CommandSnippet } from "@/components/ui/command-snippet";
import { cn } from "@/lib/utils";
import { panel } from "./scene";

import type { DemoMap } from "./types";

function CommandSnippetDemo() {
  return (
    <div className="grid w-full grid-cols-1 justify-items-center text-center">
      <AppLogo variant="tile" className="size-16" />
      <p className="mt-6 text-balance font-semibold text-3xl tracking-tight sm:text-4xl">
        One command and it is yours
      </p>
      <p className="mt-3 max-w-sm text-balance text-muted-foreground">
        The file lands in your project. Open it, change it, keep it.
      </p>
      <CommandSnippet
        size="lg"
        command="npx shadcn@latest add @evaui/button"
        className="mt-7 max-w-full"
      />
    </div>
  );
}

function CommandSnippetPromptDemo() {
  return (
    <ol className={cn(panel, "max-w-md divide-y")}>
      <li className="flex flex-col items-start gap-3 p-5">
        <p className="font-medium text-sm">Start the site on your machine</p>
        <CommandSnippet command="bun run dev" />
      </li>
      <li className="flex flex-col items-start gap-3 p-5">
        <p className="font-medium text-sm">See who changed what</p>
        <CommandSnippet
          prompt=">"
          command="git log --oneline --graph --decorate --all"
          className="max-w-full"
        />
      </li>
    </ol>
  );
}

const demos: DemoMap = {
  "command-snippet": CommandSnippetDemo,
  "command-snippet-prompt": CommandSnippetPromptDemo,
};

export default demos;
