"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** Which edges of the scroll container have columns hidden past them. */
type Overflow = "left" | "right" | "both";

interface ScrollState {
  /** Columns hidden to the left, to the right, or both, if any. */
  overflow: Overflow | undefined;
  /** Whether the container scrolls at all, on either axis. */
  scrolls: boolean;
  /** The id of the table caption, to name the scrollable region after it. */
  captionId: string | undefined;
}

const NOT_SCROLLING: ScrollState = { overflow: undefined, scrolls: false, captionId: undefined };

/**
 * Watches the container for columns past either edge. Scroll positions are
 * read in effects and events only, never during render, and the state only
 * changes when an edge appears or disappears, so scrolling does not re-render.
 */
function useScrollState(container: React.RefObject<HTMLDivElement | null>) {
  const [state, setState] = React.useState<ScrollState>(NOT_SCROLLING);

  React.useEffect(() => {
    const node = container.current;
    if (!node) return;

    // In right-to-left layouts scrollLeft runs from 0 down to minus the overflow.
    let rtl = false;
    const update = () => {
      const hidden = node.scrollWidth - node.clientWidth;
      const fromLeft = rtl ? hidden + node.scrollLeft : node.scrollLeft;
      const left = hidden > 1 && fromLeft > 1;
      const right = hidden > 1 && fromLeft < hidden - 1;
      const next: ScrollState = {
        overflow: left && right ? "both" : left ? "left" : right ? "right" : undefined,
        scrolls: hidden > 1 || node.scrollHeight - node.clientHeight > 1,
        captionId: node.querySelector(":scope > table > caption")?.id || undefined,
      };
      setState((previous) =>
        previous.overflow === next.overflow &&
        previous.scrolls === next.scrolls &&
        previous.captionId === next.captionId
          ? previous
          : next
      );
    };
    const measure = () => {
      rtl = getComputedStyle(node).direction === "rtl";
      update();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    node.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, [container]);

  return state;
}

/** Whether a header cell sits in the header row or beside the data, so it can default its scope. */
const TableSectionContext = React.createContext<"head" | "body" | "foot" | null>(null);

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Props for the scrollable wrapper around the table, e.g. a `className` that caps its height. */
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
}

/**
 * A styled native `<table>` inside a wrapper that scrolls when the columns do
 * not fit, so wide tables never break the page layout.
 *
 * While columns are hidden past an edge, a soft shadow on that edge says there
 * is more to see. Once the wrapper scrolls, it also joins the tab order as a
 * region named after the table caption (or the table `aria-label`), so the
 * keyboard can scroll it; anything set through `containerProps` wins.
 *
 * Native semantics are untouched: use `TableCaption` to name the table and
 * `aria-sort` on sortable columns. Header cells default to `scope="col"` in
 * `TableHeader` and `scope="row"` in the body and footer.
 */
const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, containerProps, ...props }, ref) => {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const { overflow, scrolls, captionId } = useScrollState(containerRef);

    // The region needs a name: the caption first, then whatever names the table.
    const named = Boolean(
      containerProps?.["aria-label"] ||
        containerProps?.["aria-labelledby"] ||
        captionId ||
        props["aria-label"] ||
        props["aria-labelledby"]
    );
    const labelledBy =
      containerProps?.["aria-labelledby"] ??
      (containerProps?.["aria-label"] ? undefined : (captionId ?? props["aria-labelledby"]));
    const label = containerProps?.["aria-label"] ?? (labelledBy ? undefined : props["aria-label"]);

    return (
      <div
        data-slot="table-container"
        data-overflow={overflow}
        {...containerProps}
        ref={containerRef}
        role={containerProps?.role ?? (scrolls && named ? "region" : undefined)}
        tabIndex={containerProps?.tabIndex ?? (scrolls ? 0 : undefined)}
        aria-label={scrolls || containerProps?.["aria-label"] ? label : undefined}
        aria-labelledby={scrolls || containerProps?.["aria-labelledby"] ? labelledBy : undefined}
        className={cn(
          "relative w-full overflow-auto overscroll-x-contain [--table-edge:color-mix(in_oklab,var(--foreground)_14%,transparent)]",
          "data-[overflow=both]:inset-shadow-[12px_0_10px_-10px_var(--table-edge),-12px_0_10px_-10px_var(--table-edge)] data-[overflow=left]:inset-shadow-[12px_0_10px_-10px_var(--table-edge)] data-[overflow=right]:inset-shadow-[-12px_0_10px_-10px_var(--table-edge)]",
          "focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring",
          containerProps?.className
        )}
      >
        <table
          ref={ref}
          data-slot="table"
          className={cn("w-full caption-bottom text-sm", className)}
          {...props}
        />
      </div>
    );
  }
);
Table.displayName = "Table";

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <TableSectionContext.Provider value="head">
    <thead
      ref={ref}
      data-slot="table-header"
      className={cn("[&_tr]:border-b [&_tr]:hover:bg-transparent", className)}
      {...props}
    />
  </TableSectionContext.Provider>
));
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <TableSectionContext.Provider value="body">
    <tbody
      ref={ref}
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  </TableSectionContext.Provider>
));
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <TableSectionContext.Provider value="foot">
    <tfoot
      ref={ref}
      data-slot="table-footer"
      className={cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className)}
      {...props}
    />
  </TableSectionContext.Provider>
));
TableFooter.displayName = "TableFooter";

/**
 * A table row. Highlights on hover, and takes the selected background when
 * `data-state="selected"` is set on it.
 */
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      data-slot="table-row"
      className={cn(
        "border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
);
TableRow.displayName = "TableRow";

/**
 * A header cell (`<th>`). Text is aligned to the start of the line, so it
 * mirrors in RTL. Its `scope` defaults to `col` inside `TableHeader` and to
 * `row` in the body and footer. Set `aria-sort` on it when its column is the
 * sorted one.
 */
const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, scope, ...props }, ref) => {
  const section = React.useContext(TableSectionContext);
  return (
    <th
      ref={ref}
      data-slot="table-head"
      scope={scope ?? (section === "head" ? "col" : section ? "row" : undefined)}
      className={cn(
        "h-10 whitespace-nowrap px-2 text-start align-middle font-medium text-foreground has-[[role=checkbox],input[type=checkbox]]:pe-0 [&>[role=checkbox]]:translate-y-0.5",
        className
      )}
      {...props}
    />
  );
});
TableHead.displayName = "TableHead";

/**
 * A data cell (`<td>`). Content stays on one line, which is what lets the
 * table scroll instead of squashing its columns; add `max-w-*` and `truncate`
 * to a cell to cut long text with an ellipsis, or `whitespace-normal` to wrap.
 */
const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    data-slot="table-cell"
    className={cn(
      "whitespace-nowrap p-2 align-middle has-[[role=checkbox],input[type=checkbox]]:pe-0 [&>[role=checkbox]]:translate-y-0.5",
      className
    )}
    {...props}
  />
));
TableCell.displayName = "TableCell";

/**
 * The name of the table, read out when the table is reached. It also names
 * the scrollable region around the table once that can be scrolled.
 */
const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, id, ...props }, ref) => {
  const generatedId = React.useId();
  return (
    <caption
      ref={ref}
      id={id ?? generatedId}
      data-slot="table-caption"
      className={cn("mt-4 text-muted-foreground text-sm", className)}
      {...props}
    />
  );
});
TableCaption.displayName = "TableCaption";

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
