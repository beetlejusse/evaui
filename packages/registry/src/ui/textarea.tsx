import * as React from "react";

import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

/**
 * A multi-line text field. A styled native `<textarea>`, so every attribute
 * and form library works unchanged.
 *
 * It grows with its content (`field-sizing: content`) from a two-line
 * minimum; add a `max-h-*` class to cap the growth and scroll instead.
 * Browsers without `field-sizing` fall back to a fixed, manually resizable
 * height. Set `aria-invalid` to show the error state. Text is 16px on small
 * screens so iOS does not zoom the page on focus.
 */
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      data-slot="textarea"
      className={cn(
        "field-sizing-content flex min-h-16 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-hidden transition-[color,border-color,box-shadow] md:text-sm dark:bg-input/30",
        "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground",
        "focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export { Textarea };
