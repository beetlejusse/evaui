"use client";

import { AlertCircleIcon, Cancel01Icon, File01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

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

/** Why a file was turned away: wrong type, larger than `maxSize`, or over the file limit. */
export type FileUploadRejectReason = "type" | "size" | "count";

/** A file that failed validation, and why. */
export interface FileUploadRejection {
  file: File;
  reason: FileUploadRejectReason;
}

interface Limits {
  accept: string | undefined;
  maxSize: number | undefined;
  maxFiles: number;
}

/** An `accept` list in words: extensions in capitals, wildcards as families. */
function describeAccept(accept: string) {
  return accept
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      if (token.startsWith(".")) return token.slice(1).toUpperCase();
      if (token.endsWith("/*")) return `${token.slice(0, -2)} files`;
      return token;
    })
    .join(", ");
}

/** What went wrong and how to get past it, in a phrase that follows the file name. */
function rejectionText(reason: FileUploadRejectReason, limits: Limits) {
  if (reason === "type") {
    const accepted = limits.accept ? describeAccept(limits.accept) : "";
    return accepted
      ? `this file type is not accepted. Choose one of: ${accepted}`
      : "this file type is not accepted";
  }
  if (reason === "size") {
    return limits.maxSize === undefined
      ? "the file is too large"
      : `the file is larger than ${formatBytes(limits.maxSize)}. Choose a smaller file`;
  }
  return `the limit is ${limits.maxFiles} ${limits.maxFiles === 1 ? "file" : "files"}. Remove one to add another`;
}

/** Match a file against an `accept` list: extensions, exact MIME types, and `type/*` wildcards. */
function matchesAccept(file: File, accept: string | undefined) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;
  return tokens.some((token) => {
    if (token === "*" || token === "*/*") return true;
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

/** Two picks of the same file on disk are distinct `File` objects, so compare what identifies it. */
function isSameFile(a: File, b: File) {
  return (
    a.name === b.name && a.size === b.size && a.lastModified === b.lastModified && a.type === b.type
  );
}

function fileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

const BYTE_UNITS = ["KB", "MB", "GB", "TB"] as const;

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  let size = bytes / 1024;
  let unit = 0;
  while (size >= 1024 && unit < BYTE_UNITS.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${Number(size.toFixed(size >= 100 ? 0 : 1))} ${BYTE_UNITS[unit]}`;
}

/**
 * Make the native input hold exactly `files`, so a surrounding form submits
 * the validated list. Where a `FileList` cannot be built, the input is just
 * cleared.
 */
function writeInputFiles(input: HTMLInputElement, files: File[]) {
  try {
    const transfer = new DataTransfer();
    for (const file of files) transfer.items.add(file);
    input.files = transfer.files;
  } catch {
    input.value = "";
  }
}

function hasFiles(transfer: DataTransfer) {
  return transfer.types.includes("Files");
}

/** The files of a drop. A dropped folder arrives as an empty pseudo-file and is skipped. */
function droppedFiles(transfer: DataTransfer) {
  const items = Array.from(transfer.items ?? []);
  if (items.length === 0) return Array.from(transfer.files);
  const files: File[] = [];
  for (const item of items) {
    if (item.kind !== "file" || item.webkitGetAsEntry?.()?.isDirectory) continue;
    const file = item.getAsFile();
    if (file) files.push(file);
  }
  return files;
}

/** True when the event started on a control nested in the zone, which handles it itself. */
function startedOnNestedControl(event: React.SyntheticEvent<HTMLElement>) {
  const control = (event.target as Element).closest(
    "a, button, input, select, textarea, label, [role=button]"
  );
  return control !== null && control !== event.currentTarget;
}

interface FileUploadContextValue {
  files: File[];
  disabled: boolean;
  openPicker: () => void;
  addFiles: (incoming: File[]) => void;
  removeFile: (file: File) => void;
  /** The files turned away by the latest pick or drop. */
  rejections: FileUploadRejection[];
  /** The sentence that explains one rejection. */
  describeRejection: (rejection: FileUploadRejection) => string;
  /** Id of the rendered `FileUploadError`, for `aria-describedby`, or undefined while there is none. */
  errorId: string | undefined;
  /** Called by `FileUploadError` with its id while it is mounted. */
  registerError: (id: string) => () => void;
}

const FileUploadContext = React.createContext<FileUploadContextValue | null>(null);

function useFileUpload(part: string) {
  const context = React.useContext(FileUploadContext);
  if (!context) throw new Error(`<${part}> must be rendered inside <FileUpload>.`);
  return context;
}

const FileUploadItemContext = React.createContext<File | null>(null);

export interface FileUploadProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  /** The selected files (controlled). */
  value?: File[];
  /** The files selected on first render (uncontrolled). */
  defaultValue?: File[];
  /** Called with the next list whenever files are added or removed. */
  onValueChange?: (files: File[]) => void;
  /** Accepted types, as in the native attribute: extensions, MIME types, and wildcards. */
  accept?: string;
  /** Allow more than one file. Without it a new file replaces the current one. */
  multiple?: boolean;
  /** The most files the list may hold. Only applies with `multiple`. */
  maxFiles?: number;
  /** The largest accepted file, in bytes. */
  maxSize?: number;
  /** Block picking, dropping, and removing. */
  disabled?: boolean;
  /** Field name. The selected files then submit with the surrounding native form. */
  name?: string;
  /** Called once for every file that fails validation, with the reason. */
  onFileReject?: (file: File, reason: FileUploadRejectReason) => void;
}

/** Combine a caller's `aria-describedby` with ids of our own. */
function describedBy(...ids: (string | undefined)[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}

/**
 * The root of a composable file field: it owns the file list, validates what
 * comes in, and shares both with its parts through context.
 *
 * Files arrive from the dropzone, a trigger button, or both. Each one is
 * checked against `accept`, `maxSize`, and the file limit; a failure is
 * reported through `onFileReject` and never enters the list, and picking a
 * file that is already selected does nothing. Works controlled (`value` /
 * `onValueChange`) or uncontrolled (`defaultValue`).
 *
 * A visually hidden native `<input type="file">` stays in the DOM and always
 * mirrors the list, so with a `name` the files submit with a native form, a
 * form reset empties the list, and a removed or rejected file can be picked
 * again. Additions, removals, and rejections are announced through a polite
 * live region, and focus moves to a neighboring row when a file is removed.
 * Render a `FileUploadError` to also show why the latest files were turned
 * away; the dropzone and trigger are then described by it.
 */
const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      className,
      children,
      value,
      defaultValue,
      onValueChange,
      accept,
      multiple = false,
      maxFiles,
      maxSize,
      disabled = false,
      name,
      onFileReject,
      ...props
    },
    ref
  ) => {
    const [files, setFiles] = useControllableState(value, defaultValue ?? [], onValueChange);
    const inputRef = React.useRef<HTMLInputElement>(null);

    // A fresh `id` per message, so repeating the same text is still announced.
    const [announcement, setAnnouncement] = React.useState({ id: 0, text: "" });
    const announcementTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const announce = React.useCallback((text: string) => {
      setAnnouncement((previous) => ({ id: previous.id + 1, text }));
      // Clear it once it has been read, so it is not found later as stray text.
      clearTimeout(announcementTimer.current);
      announcementTimer.current = setTimeout(() => {
        setAnnouncement((previous) => ({ id: previous.id, text: "" }));
      }, 5000);
    }, []);
    React.useEffect(() => () => clearTimeout(announcementTimer.current), []);

    const openPicker = React.useCallback(() => {
      if (!disabled) inputRef.current?.click();
    }, [disabled]);

    const [rejections, setRejections] = React.useState<FileUploadRejection[]>([]);
    const describeRejection = React.useCallback(
      ({ file, reason }: FileUploadRejection) =>
        `${file.name} was not added: ${rejectionText(reason, {
          accept,
          maxSize,
          maxFiles: multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : 1,
        })}.`,
      [accept, maxSize, maxFiles, multiple]
    );

    // The error part tells the root its id while it is on the page, so the controls can point at it.
    const [errorElementId, setErrorElementId] = React.useState<string | undefined>(undefined);
    const registerError = React.useCallback((id: string) => {
      setErrorElementId(id);
      return () => setErrorElementId((current) => (current === id ? undefined : current));
    }, []);
    const errorId = rejections.length > 0 ? errorElementId : undefined;

    const addFiles = React.useCallback(
      (incoming: File[]) => {
        if (disabled || incoming.length === 0) return;
        const limit = multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : 1;
        // A single-file field replaces its file; a multi-file field appends.
        const kept = multiple ? files : [];
        const accepted: File[] = [];
        const rejected: FileUploadRejection[] = [];

        for (const file of incoming) {
          if (!matchesAccept(file, accept)) {
            rejected.push({ file, reason: "type" });
            continue;
          }
          if (maxSize !== undefined && file.size > maxSize) {
            rejected.push({ file, reason: "size" });
            continue;
          }
          // Picking a file that is already selected is a no-op, not an error.
          if ([...files, ...accepted].some((existing) => isSameFile(existing, file))) continue;
          if (kept.length + accepted.length >= limit) {
            rejected.push({ file, reason: "count" });
            continue;
          }
          accepted.push(file);
        }

        if (accepted.length > 0) setFiles([...kept, ...accepted]);
        // Each pick or drop starts over: only its own rejections are shown.
        setRejections(rejected);
        for (const { file, reason } of rejected) onFileReject?.(file, reason);

        const messages: string[] = [];
        const [firstAccepted] = accepted;
        if (firstAccepted) {
          messages.push(
            accepted.length === 1
              ? `${firstAccepted.name} added.`
              : `${accepted.length} files added.`
          );
        }
        const [firstRejected] = rejected;
        if (firstRejected) {
          messages.push(
            rejected.length === 1
              ? describeRejection(firstRejected)
              : `${rejected.length} files were not added.`
          );
        }
        if (messages.length > 0) announce(messages.join(" "));
      },
      [
        accept,
        announce,
        describeRejection,
        disabled,
        files,
        maxFiles,
        maxSize,
        multiple,
        onFileReject,
        setFiles,
      ]
    );

    // Where focus should go once the row holding it has been removed.
    const focusAfterRemoval = React.useRef<number | null>(null);

    const removeFile = React.useCallback(
      (file: File) => {
        const index = files.indexOf(file);
        if (disabled || index === -1) return;
        const root = inputRef.current?.parentElement;
        focusAfterRemoval.current = root?.contains(document.activeElement) ? index : null;
        setFiles(files.filter((_, position) => position !== index));
        // A removal is a new step, and frees a place a file may have been refused for.
        setRejections([]);
        announce(`${file.name} removed.`);
      },
      [announce, disabled, files, setFiles]
    );

    // Removing the focused row would drop focus on <body>: hand it to the row
    // that took its place, or to the dropzone / trigger when the list is empty.
    React.useEffect(() => {
      const index = focusAfterRemoval.current;
      focusAfterRemoval.current = null;
      const root = inputRef.current?.parentElement;
      if (index === null || !root) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      const buttons = root.querySelectorAll<HTMLElement>("[data-slot=file-upload-item-delete]");
      const target =
        buttons[Math.min(index, files.length - 1)] ??
        root.querySelector<HTMLElement>(
          "[data-slot=file-upload-dropzone], [data-slot=file-upload-trigger]"
        );
      target?.focus();
    }, [files]);

    // Keep the native input in step with the list, for native form submission.
    React.useEffect(() => {
      if (inputRef.current) writeInputFiles(inputRef.current, files);
    }, [files]);

    // A native form reset clears the input, so the list has to follow.
    React.useEffect(() => {
      const form = inputRef.current?.form;
      if (!form) return;
      const handleReset = () => {
        if (files.length > 0) setFiles([]);
        setRejections([]);
      };
      form.addEventListener("reset", handleReset);
      return () => form.removeEventListener("reset", handleReset);
    }, [files, setFiles]);

    const context = React.useMemo<FileUploadContextValue>(
      () => ({
        files,
        disabled,
        openPicker,
        addFiles,
        removeFile,
        rejections,
        describeRejection,
        errorId,
        registerError,
      }),
      [
        files,
        disabled,
        openPicker,
        addFiles,
        removeFile,
        rejections,
        describeRejection,
        errorId,
        registerError,
      ]
    );

    return (
      <FileUploadContext.Provider value={context}>
        <div
          ref={ref}
          data-slot="file-upload"
          data-disabled={disabled ? "" : undefined}
          className={cn("relative grid w-full gap-3", className)}
          {...props}
        >
          {children}
          <input
            ref={inputRef}
            type="file"
            data-slot="file-upload-input"
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            name={name}
            onChange={(event) => {
              const picked = Array.from(event.target.files ?? []);
              // Put the current list back before validating, so the input never
              // keeps a rejected file and the same file can be picked again.
              writeInputFiles(event.target, files);
              addFiles(picked);
            }}
          />
          <span data-slot="file-upload-status" role="status" className="sr-only">
            {announcement.text ? <span key={announcement.id}>{announcement.text}</span> : null}
          </span>
        </div>
      </FileUploadContext.Provider>
    );
  }
);
FileUpload.displayName = "FileUpload";

export type FileUploadDropzoneProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * A drop target that is also a button: click, Enter, or Space opens the file
 * picker, and files dropped on it go through the same validation.
 *
 * Its accessible name is its text content, so say what to do in it (or set
 * `aria-label`). It is a button, so do not nest another button or link inside;
 * put a `FileUploadTrigger` next to it instead. While a file is dragged over
 * it carries `data-dragging`. When disabled it leaves the tab order and
 * refuses drops, without letting the browser open the dropped file.
 */
const FileUploadDropzone = React.forwardRef<HTMLDivElement, FileUploadDropzoneProps>(
  (
    {
      className,
      onClick,
      onKeyDown,
      onDragEnter,
      onDragOver,
      onDragLeave,
      onDrop,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref
  ) => {
    const { disabled, openPicker, addFiles, errorId } = useFileUpload("FileUploadDropzone");
    const [dragging, setDragging] = React.useState(false);
    // dragenter and dragleave also fire for every child the pointer crosses,
    // so the zone has only been left once the two balance out.
    const dragDepth = React.useRef(0);

    return (
      <div
        ref={ref}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-describedby={describedBy(ariaDescribedBy, errorId)}
        data-slot="file-upload-dropzone"
        data-dragging={dragging ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center justify-center gap-2 wrap-break-word rounded-lg border border-input border-dashed px-6 py-8 text-center text-sm transition-[color,box-shadow,background-color,border-color]",
          "hover:bg-accent/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-[dragging]:border-primary data-[dragging]:bg-primary/5",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:bg-transparent",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className
        )}
        onClick={(event) => {
          if (disabled) return;
          onClick?.(event);
          if (event.defaultPrevented || startedOnNestedControl(event)) return;
          openPicker();
        }}
        onKeyDown={(event) => {
          if (disabled) return;
          onKeyDown?.(event);
          if (event.defaultPrevented || event.target !== event.currentTarget) return;
          if (event.key === "Enter" || event.key === " ") {
            // Stop Space from scrolling the page, then act like a native button.
            event.preventDefault();
            if (!event.repeat) event.currentTarget.click();
          }
        }}
        onDragEnter={(event) => {
          onDragEnter?.(event);
          if (!hasFiles(event.dataTransfer)) return;
          event.preventDefault();
          dragDepth.current += 1;
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => {
          onDragOver?.(event);
          if (!hasFiles(event.dataTransfer)) return;
          // Claiming the drag is what stops the browser from opening the file,
          // so a disabled zone claims it too and then refuses the drop.
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        }}
        onDragLeave={(event) => {
          onDragLeave?.(event);
          if (!hasFiles(event.dataTransfer)) return;
          dragDepth.current = Math.max(dragDepth.current - 1, 0);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDrop={(event) => {
          onDrop?.(event);
          if (!hasFiles(event.dataTransfer)) return;
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          if (!disabled) addFiles(droppedFiles(event.dataTransfer));
        }}
        {...props}
      />
    );
  }
);
FileUploadDropzone.displayName = "FileUploadDropzone";

export interface FileUploadTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Render as the child element (Radix `Slot`), e.g. an evaui `Button`. */
  asChild?: boolean;
}

/**
 * A button that opens the file picker. Use it on its own for a compact field,
 * or beside a dropzone. Disabled together with the root.
 */
const FileUploadTrigger = React.forwardRef<HTMLButtonElement, FileUploadTriggerProps>(
  (
    { asChild = false, type, disabled, onClick, "aria-describedby": ariaDescribedBy, ...props },
    ref
  ) => {
    const context = useFileUpload("FileUploadTrigger");
    const Comp = asChild ? Slot : "button";
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) context.openPicker();
    };

    return (
      <Comp
        ref={ref}
        data-slot="file-upload-trigger"
        type={asChild ? undefined : (type ?? "button")}
        disabled={disabled || context.disabled}
        aria-describedby={describedBy(ariaDescribedBy, context.errorId)}
        onClick={handleClick}
        {...props}
      />
    );
  }
);
FileUploadTrigger.displayName = "FileUploadTrigger";

export type FileUploadListProps = React.HTMLAttributes<HTMLUListElement>;

/**
 * The list of selected files. Renders nothing while the list is empty.
 *
 * Without children it renders a `FileUploadItem` with a delete button for
 * every file. Pass children to render the rows yourself, usually by mapping
 * over the controlled `value`.
 */
const FileUploadList = React.forwardRef<HTMLUListElement, FileUploadListProps>(
  ({ className, children, ...props }, ref) => {
    const { files } = useFileUpload("FileUploadList");
    if (files.length === 0) return null;

    return (
      <ul
        ref={ref}
        data-slot="file-upload-list"
        aria-label="Selected files"
        className={cn("grid gap-2", className)}
        {...props}
      >
        {children ??
          files.map((file) => (
            <FileUploadItem key={fileKey(file)} file={file}>
              <FileUploadItemDelete />
            </FileUploadItem>
          ))}
      </ul>
    );
  }
);
FileUploadList.displayName = "FileUploadList";

/** An object URL for an image file, revoked when the file changes or the row unmounts. */
function useImagePreview(file: File) {
  const [url, setUrl] = React.useState<string | null>(null);
  const isImage = file.type.startsWith("image/");

  React.useEffect(() => {
    if (!isImage) return;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
      setUrl(null);
    };
  }, [file, isImage]);

  return [url, setUrl] as const;
}

export interface FileUploadItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /** The file this row represents. */
  file: File;
}

/**
 * One row of the list: a thumbnail for images (a file icon otherwise), the
 * file name, and its size. Children are placed at the end of the row, which
 * is where `FileUploadItemDelete` goes.
 *
 * The thumbnail is an object URL created after mount and revoked when the row
 * unmounts or the file changes. Images the browser cannot decode fall back to
 * the icon.
 */
const FileUploadItem = React.forwardRef<HTMLLIElement, FileUploadItemProps>(
  ({ className, children, file, ...props }, ref) => {
    const [preview, setPreview] = useImagePreview(file);

    return (
      <FileUploadItemContext.Provider value={file}>
        <li
          ref={ref}
          data-slot="file-upload-item"
          className={cn(
            "flex items-center gap-3 rounded-md border bg-card p-2 text-card-foreground text-sm",
            className
          )}
          {...props}
        >
          <span
            data-slot="file-upload-item-preview"
            className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-muted text-muted-foreground [&_svg]:size-5"
          >
            {preview ? (
              <img
                src={preview}
                alt=""
                className="-outline-offset-1 size-full rounded-sm object-cover outline-1 outline-black/10 dark:outline-white/10"
                onError={() => setPreview(null)}
              />
            ) : (
              <HugeiconsIcon icon={File01Icon} strokeWidth={2} aria-hidden="true" />
            )}
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span
              data-slot="file-upload-item-name"
              className="truncate font-medium"
              title={file.name}
            >
              {file.name}
            </span>
            <span data-slot="file-upload-item-size" className="text-muted-foreground text-xs">
              {formatBytes(file.size)}
            </span>
          </span>
          {children}
        </li>
      </FileUploadItemContext.Provider>
    );
  }
);
FileUploadItem.displayName = "FileUploadItem";

export type FileUploadItemDeleteProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

/**
 * Removes its row's file from the list. An icon button named
 * "Remove <file name>"; pass children to replace the icon.
 */
const FileUploadItemDelete = React.forwardRef<HTMLButtonElement, FileUploadItemDeleteProps>(
  ({ className, children, type, disabled, onClick, ...props }, ref) => {
    const context = useFileUpload("FileUploadItemDelete");
    const file = React.useContext(FileUploadItemContext);
    if (!file) throw new Error("<FileUploadItemDelete> must be rendered inside <FileUploadItem>.");

    return (
      <button
        ref={ref}
        type={type ?? "button"}
        data-slot="file-upload-item-delete"
        aria-label={`Remove ${file.name}`}
        disabled={disabled || context.disabled}
        className={cn(
          "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-[color,box-shadow,background-color]",
          "hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) context.removeFile(file);
        }}
        {...props}
      >
        {children ?? <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} aria-hidden="true" />}
      </button>
    );
  }
);
FileUploadItemDelete.displayName = "FileUploadItemDelete";

export interface FileUploadErrorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Write the message for one file that was turned away. Defaults to the
   * file name, what went wrong, and what to do instead.
   */
  formatMessage?: (file: File, reason: FileUploadRejectReason) => React.ReactNode;
}

/**
 * Says why the files of the latest pick or drop were turned away, one line
 * each, next to the field. Renders nothing while every file was accepted, and
 * clears on the next pick, drop, or removal.
 *
 * It is not a live region (the root already announces each rejection), but the
 * dropzone and the trigger are described by it, so the reason is read again
 * when they are focused. Place it right after the dropzone or trigger.
 */
const FileUploadError = React.forwardRef<HTMLDivElement, FileUploadErrorProps>(
  ({ className, formatMessage, id, ...props }, ref) => {
    const { rejections, describeRejection, registerError } = useFileUpload("FileUploadError");
    const generatedId = React.useId();
    const elementId = id ?? generatedId;
    React.useEffect(() => registerError(elementId), [registerError, elementId]);

    if (rejections.length === 0) return null;

    return (
      <div
        ref={ref}
        id={elementId}
        data-slot="file-upload-error"
        className={cn("grid gap-1 text-destructive text-sm", className)}
        {...props}
      >
        {rejections.map((rejection) => (
          <p
            key={`${fileKey(rejection.file)}:${rejection.reason}`}
            className="flex min-w-0 gap-1.5 wrap-break-word"
          >
            <HugeiconsIcon
              icon={AlertCircleIcon}
              strokeWidth={2}
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span className="min-w-0">
              {formatMessage
                ? formatMessage(rejection.file, rejection.reason)
                : describeRejection(rejection)}
            </span>
          </p>
        ))}
      </div>
    );
  }
);
FileUploadError.displayName = "FileUploadError";

export {
  FileUpload,
  FileUploadDropzone,
  FileUploadError,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadList,
  FileUploadTrigger,
};
