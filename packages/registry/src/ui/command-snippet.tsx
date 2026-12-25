import * as React from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export interface CommandSnippetProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "children" | "onCopy"> {
  /** The command to show and copy. */
  command: string;
  /** Sign before the command. It is not copied. */
  prompt?: string;
  size?: "default" | "lg";
  /** Called with the command once it is on the clipboard. */
  onCopy?: (text: string) => void;
}

/** One command in a pill, with a button that copies it. Long commands scroll sideways. */
const CommandSnippet = React.forwardRef<HTMLDivElement, CommandSnippetProps>(
  ({ className, command, prompt = "$", size = "default", onCopy, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="command-snippet"
      className={cn(
        "inline-flex max-w-full items-center gap-2 rounded-full border bg-card text-card-foreground",
        size === "lg" ? "h-12 ps-5 pe-1.5 text-base" : "h-10 ps-4 pe-1 text-sm",
        className
      )}
      {...props}
    >
      <span aria-hidden="true" className="select-none font-mono text-primary">
        {prompt}
      </span>
      <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono [scrollbar-width:none]">
        {command}
      </code>
      <CopyButton
        value={command}
        label="Copy command"
        variant="ghost"
        size="icon"
        className="size-8 shrink-0 rounded-full"
        onCopy={onCopy}
      />
    </div>
  )
);
CommandSnippet.displayName = "CommandSnippet";

export { CommandSnippet };
