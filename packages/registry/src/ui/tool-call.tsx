"use client";

import {
  AlertCircleIcon,
  ArrowDown01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Loading03Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ToolCallStatus = "pending" | "running" | "success" | "error";

/** Each status has its own icon and words; color only adds to them. */
const statusIcons = {
  pending: { icon: Clock01Icon, className: undefined },
  running: { icon: Loading03Icon, className: "animate-spin motion-reduce:animate-pulse" },
  success: { icon: CheckmarkCircle02Icon, className: "text-foreground" },
  error: { icon: AlertCircleIcon, className: "text-destructive" },
};

const defaultLabels = {
  pending: "Waiting",
  approval: "Needs approval",
  running: "Running",
  success: "Done",
  error: "Failed",
  input: "Input",
  output: "Output",
  errorOutput: "Error",
  approve: "Allow",
  deny: "Deny",
};

export type ToolCallLabels = typeof defaultLabels;

function useControllableState<T>(
  prop: T | undefined,
  defaultProp: T,
  onChange?: (value: T) => void
) {
  const [state, setState] = React.useState(defaultProp);
  const controlled = prop !== undefined;
  const value = controlled ? prop : state;
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setState(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [value, setValue] as const;
}

const isEmpty = (value: unknown) => value === undefined || value === null || value === "";

/** One React element, or a list of them. Strings count as text and everything else as data. */
function isElement(value: unknown): value is React.ReactNode {
  if (Array.isArray(value)) return value.length > 0 && value.every(isElement);
  return React.isValidElement(value);
}

function toText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.message;
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    // Circular structures and big integers cannot be written as JSON.
    return String(value);
  }
}

/** The arguments on one line: `path: cart.test.ts, retries: 2`. */
function summarize(value: unknown): string {
  if (isEmpty(value) || isElement(value)) return "";
  if (typeof value !== "object" || value instanceof Error) {
    return toText(value).trim().split("\n")[0] ?? "";
  }
  const brief = (entry: unknown) => {
    if (Array.isArray(entry)) return `${entry.length} ${entry.length === 1 ? "item" : "items"}`;
    return typeof entry === "object" && entry !== null ? "{…}" : String(entry);
  };
  if (Array.isArray(value)) return brief(value);
  return Object.entries(value as object)
    .map(([key, entry]) => `${key}: ${brief(entry)}`)
    .join(", ");
}

function formatDuration(seconds: number) {
  if (seconds < 1) return `${Math.round(seconds * 1000)} ms`;
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)} s`;
  return `${Math.floor(seconds / 60)} min ${Math.round(seconds % 60)} s`;
}

/** JSON with the keys set back, so the values are what the eye lands on. */
function Json({ text }: { text: string }) {
  let offset = 0;
  return text.split("\n").map((line) => {
    const start = offset;
    offset += line.length + 1;
    const colon = line.trimStart().startsWith('"') ? line.indexOf('": ') : -1;
    return (
      <React.Fragment key={start}>
        {colon > 0 ? (
          <span className="text-muted-foreground">{line.slice(0, colon + 3)}</span>
        ) : null}
        {line.slice(colon > 0 ? colon + 3 : 0)}
        {"\n"}
      </React.Fragment>
    );
  });
}

function ToolCallSection({
  title,
  value,
  destructive = false,
}: { title: string; value: unknown; destructive?: boolean }) {
  const titleId = React.useId();
  const boxRef = React.useRef<HTMLPreElement>(null);
  const [scrolls, setScrolls] = React.useState(false);
  const textual = !isElement(value);
  // Only a value that is cut off needs a tab stop, to be scrolled from the
  // keyboard. It is measured after every render and whenever the width changes.
  React.useEffect(() => {
    const box = boxRef.current;
    if (box) setScrolls(box.scrollHeight > box.clientHeight);
  });
  React.useEffect(() => {
    const box = boxRef.current;
    if (!textual || !box) return;
    const observer = new ResizeObserver(() => setScrolls(box.scrollHeight > box.clientHeight));
    observer.observe(box);
    return () => observer.disconnect();
  }, [textual]);

  return (
    <div className="grid min-w-0 gap-1.5">
      <p id={titleId} className="font-medium text-muted-foreground text-xs">
        {title}
      </p>
      {textual ? (
        <pre
          ref={boxRef}
          role="group"
          aria-labelledby={titleId}
          // Code and logs read from left to right, also on a page that does not.
          dir={typeof value === "string" ? "auto" : "ltr"}
          tabIndex={scrolls ? 0 : undefined}
          className={cn(
            "max-h-64 overflow-auto overscroll-contain whitespace-pre-wrap break-words rounded-md bg-muted/60 px-3 py-2.5 font-mono text-xs leading-relaxed focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
            destructive && "bg-destructive/10 text-destructive"
          )}
        >
          {typeof value === "object" && !(value instanceof Error) ? (
            <Json text={toText(value)} />
          ) : (
            toText(value)
          )}
        </pre>
      ) : (
        <div className="min-w-0">{value as React.ReactNode}</div>
      )}
    </div>
  );
}

export interface ToolCallProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Name of the tool, as the assistant calls it. */
  name: string;
  /** Where the call is: waiting, running, or finished one way or the other. */
  status: ToolCallStatus;
  /** What the tool was asked. Objects are printed as JSON, strings and elements as they are. */
  input?: unknown;
  /** What it returned, in the same forms. */
  output?: unknown;
  /** What went wrong, in the same forms or as an `Error`. */
  error?: unknown;
  /** Seconds the call took. */
  duration?: number;
  /** One line about the call. Defaults to the arguments, or to the error when it failed. */
  summary?: React.ReactNode;
  /** Icon of the tool. */
  icon?: React.ReactNode;
  /** Whether the details are visible (controlled). */
  open?: boolean;
  /** Whether they start visible (uncontrolled). Defaults to calls that need approval. */
  defaultOpen?: boolean;
  /** Called when the reader opens or closes the details. */
  onOpenChange?: (open: boolean) => void;
  /** Called when the reader allows a pending call. Adds the approval footer. */
  onApprove?: () => void;
  /** Called when the reader refuses a pending call. Adds the approval footer. */
  onDeny?: () => void;
  /** What the approval footer asks. */
  question?: React.ReactNode;
  /** Wording of the status, the sections, and the buttons, for other languages. */
  labels?: Partial<ToolCallLabels>;
}

/**
 * One call to a tool: what it was asked, what it returned, and how it went.
 *
 * Closed, it is a single line with the name, a summary, and the status in an
 * icon and in words. Open, it shows the input and the output. A pending call
 * with `onApprove` or `onDeny` starts open and asks the reader first; screen
 * readers hear that it needs approval, and both buttons are described by the
 * question. Afterwards focus moves to the header, because the buttons are
 * gone. Each later change of status is announced in a few words.
 */
const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>(
  (
    {
      className,
      name,
      status,
      input,
      output,
      error,
      duration,
      summary,
      icon,
      open: openProp,
      defaultOpen,
      onOpenChange,
      onApprove,
      onDeny,
      question,
      labels: labelsProp,
      ...props
    },
    ref
  ) => {
    const labels = { ...defaultLabels, ...labelsProp };
    const asks = status === "pending" && Boolean(onApprove || onDeny);
    const [open, setOpen] = useControllableState(openProp, defaultOpen ?? asks, onOpenChange);
    const headerRef = React.useRef<HTMLDivElement & HTMLButtonElement>(null);
    const panelId = React.useId();
    const questionId = React.useId();

    const hasDetails = !isEmpty(input) || !isEmpty(output) || !isEmpty(error);
    const expanded = open && hasDetails;
    const line = summary ?? ((status === "error" && summarize(error)) || summarize(input));
    const { icon: statusIcon, className: statusClass } = statusIcons[status];
    const statusLabel = asks ? labels.approval : labels[status];

    // A short line for screen readers when the status changes, such as
    // "run_tests: Done", never the input or output. A call that mounts asking
    // for approval says so; any other call stays quiet until it changes. The
    // region is in the page, empty, before it says anything.
    const [announcement, setAnnouncement] = React.useState("");
    const announced = React.useRef<string | null>(null);
    React.useEffect(() => {
      if (announced.current === statusLabel) return;
      const mounted = announced.current !== null;
      announced.current = statusLabel;
      if (mounted || asks) setAnnouncement(`${name}: ${statusLabel}`);
    }, [name, statusLabel, asks]);

    const answer = (callback: (() => void) | undefined) => {
      // The buttons are about to go; keep focus on the call they belonged to.
      headerRef.current?.focus();
      callback?.();
    };

    const header = cn(
      "flex h-10 w-full min-w-0 items-center gap-2.5 rounded-[inherit] px-3 text-start transition-[background-color] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
      "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      (expanded || asks) && "rounded-b-none"
    );
    const headerContent = (
      <>
        <span aria-hidden="true" className="text-muted-foreground">
          {icon ?? <HugeiconsIcon icon={Wrench01Icon} strokeWidth={2} />}
        </span>
        <span className="max-w-[50%] shrink-0 truncate font-medium font-mono text-[0.8125rem]">
          {name}
        </span>
        <span dir="auto" className="min-w-0 flex-1 truncate text-muted-foreground rtl:text-right">
          {line}
        </span>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1.5 text-muted-foreground text-xs",
            status === "error" && "text-destructive",
            asks && "font-medium text-foreground"
          )}
        >
          <HugeiconsIcon
            key={status}
            icon={statusIcon}
            strokeWidth={2}
            aria-hidden="true"
            className={cn("size-3.5", statusClass)}
          />
          {statusLabel}
          {duration !== undefined && status !== "pending" && status !== "running" ? (
            <span dir="ltr" className="text-muted-foreground tabular-nums">
              {formatDuration(duration)}
            </span>
          ) : null}
        </span>
        {hasDetails ? (
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-300 ease-out motion-reduce:transition-none",
              expanded && "rotate-180"
            )}
          />
        ) : null}
      </>
    );

    return (
      <div
        ref={ref}
        data-slot="tool-call"
        data-status={status}
        data-state={expanded ? "open" : "closed"}
        className={cn(
          "w-full min-w-0 overflow-hidden rounded-lg border bg-card text-card-foreground text-sm",
          className
        )}
        {...props}
      >
        {hasDetails ? (
          <button
            ref={headerRef}
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            className={cn(header, "hover:bg-accent/50")}
            onClick={() => setOpen(!open)}
          >
            {headerContent}
          </button>
        ) : (
          // With nothing to open, the header is text, not a button that does nothing.
          // Focus lands on it by script only, after an approval answer.
          <div ref={headerRef} tabIndex={-1} className={header}>
            {headerContent}
          </div>
        )}

        {hasDetails ? (
          <div
            id={panelId}
            data-state={expanded ? "open" : "closed"}
            className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity,visibility] duration-300 ease-out data-[state=closed]:invisible data-[state=closed]:grid-rows-[0fr] data-[state=closed]:opacity-0 motion-reduce:transition-[opacity,visibility]"
          >
            <div className="min-h-0 overflow-hidden">
              <div className="grid gap-3.5 border-t p-3">
                {isEmpty(input) ? null : <ToolCallSection title={labels.input} value={input} />}
                {isEmpty(output) ? null : <ToolCallSection title={labels.output} value={output} />}
                {isEmpty(error) ? null : (
                  <ToolCallSection title={labels.errorOutput} value={error} destructive />
                )}
              </div>
            </div>
          </div>
        ) : null}

        <p role="status" className="sr-only">
          {announcement}
        </p>
        {asks ? (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-t bg-muted/40 py-2.5 ps-3 pe-2.5">
            <p id={questionId} className="min-w-0 break-words">
              {question ?? "Allow this call?"}
            </p>
            <div className="ms-auto flex gap-2">
              {onDeny ? (
                <Button
                  variant="outline"
                  size="sm"
                  aria-describedby={questionId}
                  onClick={() => answer(onDeny)}
                >
                  {labels.deny}
                </Button>
              ) : null}
              {onApprove ? (
                <Button size="sm" aria-describedby={questionId} onClick={() => answer(onApprove)}>
                  {labels.approve}
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    );
  }
);
ToolCall.displayName = "ToolCall";

export { ToolCall };
