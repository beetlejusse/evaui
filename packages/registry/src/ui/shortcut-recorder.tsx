"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** Modifiers in the order they are written and shown. */
const MODIFIERS = ["Mod", "Ctrl", "Meta", "Alt", "Shift"] as const;
type Modifier = (typeof MODIFIERS)[number];

const MODIFIER_ALIASES: Record<string, Modifier> = {
  mod: "Mod",
  cmd: "Mod",
  command: "Mod",
  cmdorctrl: "Mod",
  commandorcontrol: "Mod",
  "⌘": "Mod",
  ctrl: "Ctrl",
  control: "Ctrl",
  "⌃": "Ctrl",
  meta: "Meta",
  win: "Meta",
  super: "Meta",
  alt: "Alt",
  opt: "Alt",
  option: "Alt",
  "⌥": "Alt",
  shift: "Shift",
  "⇧": "Shift",
};

/** Keys that are named by where they sit, so a shortcut survives a layout change. */
const CODE_KEYS: Record<string, string> = {
  Space: "Space",
  Comma: ",",
  Period: ".",
  Slash: "/",
  Backslash: "\\",
  BracketLeft: "[",
  BracketRight: "]",
  Semicolon: ";",
  Quote: "'",
  Backquote: "`",
  Minus: "-",
  Equal: "=",
  NumpadAdd: "Plus",
  NumpadSubtract: "-",
  NumpadMultiply: "*",
  NumpadDivide: "/",
  NumpadDecimal: ".",
  NumpadEnter: "Enter",
};

/** Keys that are pressed on the way to a shortcut and never end one. */
const IGNORED_KEYS = new Set([
  "Shift",
  "Control",
  "Alt",
  "Meta",
  "AltGraph",
  "CapsLock",
  "NumLock",
  "ScrollLock",
  "Fn",
  "FnLock",
  "Hyper",
  "Super",
  "OS",
  "Dead",
  "Process",
  "Unidentified",
  "ContextMenu",
]);

const KEY_GLYPHS: Record<string, string> = {
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Enter: "↵",
  Escape: "Esc",
  Backspace: "⌫",
  Delete: "Del",
  PageUp: "PgUp",
  PageDown: "PgDn",
  Plus: "+",
};

const KEY_NAMES: Record<string, string> = {
  ArrowUp: "Up arrow",
  ArrowDown: "Down arrow",
  ArrowLeft: "Left arrow",
  ArrowRight: "Right arrow",
  PageUp: "Page up",
  PageDown: "Page down",
  ",": "Comma",
  ".": "Period",
  "/": "Slash",
  "\\": "Backslash",
  "[": "Left bracket",
  "]": "Right bracket",
  ";": "Semicolon",
  "'": "Quote",
  "`": "Backtick",
  "-": "Minus",
  "=": "Equals",
  "*": "Asterisk",
};

const APPLE_GLYPHS: Record<Modifier, string> = {
  Mod: "⌘",
  Ctrl: "⌃",
  Meta: "⌘",
  Alt: "⌥",
  Shift: "⇧",
};

const APPLE_NAMES: Record<Modifier, string> = {
  Mod: "Command",
  Ctrl: "Control",
  Meta: "Command",
  Alt: "Option",
  Shift: "Shift",
};

const PC_GLYPHS: Record<Modifier, string> = {
  Mod: "Ctrl",
  Ctrl: "Ctrl",
  Meta: "Win",
  Alt: "Alt",
  Shift: "Shift",
};

const PC_NAMES: Record<Modifier, string> = {
  Mod: "Control",
  Ctrl: "Control",
  Meta: "Windows",
  Alt: "Alt",
  Shift: "Shift",
};

function isModifier(part: string): part is Modifier {
  return (MODIFIERS as readonly string[]).includes(part);
}

function isFunctionKey(key: string) {
  return /^F\d{1,2}$/.test(key);
}

/**
 * Rewrites a shortcut in its canonical form: known modifiers first, in a
 * fixed order, then the key. `"shift+cmd+k"` becomes `"Mod+Shift+K"`.
 */
export function normalizeShortcut(shortcut: string): string {
  // A trailing "++" is the plus key itself.
  const parts = shortcut
    .trim()
    .replace(/\+\+$/, "+Plus")
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);
  const modifiers = new Set<Modifier>();
  let key = "";
  for (const part of parts) {
    const modifier = MODIFIER_ALIASES[part.toLowerCase()];
    if (modifier) modifiers.add(modifier);
    else key = part.length === 1 ? part.toUpperCase() : part[0]?.toUpperCase() + part.slice(1);
  }
  return [...MODIFIERS.filter((modifier) => modifiers.has(modifier)), key]
    .filter(Boolean)
    .join("+");
}

export interface FormatShortcutOptions {
  /** Use the Apple glyphs (⌘ ⇧ ⌥ ⌃) and names. Elsewhere the keys are written out. */
  apple?: boolean;
}

/**
 * The key caps of a shortcut, as they are printed on the user's keyboard.
 * `formatShortcut("Mod+Shift+K", { apple: true })` is `["⌘", "⇧", "K"]`, and
 * `["Ctrl", "Shift", "K"]` without `apple`. Join them yourself for a menu.
 */
export function formatShortcut(shortcut: string, { apple = false }: FormatShortcutOptions = {}) {
  const glyphs = apple ? APPLE_GLYPHS : PC_GLYPHS;
  return normalizeShortcut(shortcut)
    .split("+")
    .filter(Boolean)
    .map((part) => (isModifier(part) ? glyphs[part] : (KEY_GLYPHS[part] ?? part)));
}

/** The shortcut in words, for screen readers: "Command Shift K". */
function speakShortcut(shortcut: string, apple: boolean) {
  const names = apple ? APPLE_NAMES : PC_NAMES;
  return normalizeShortcut(shortcut)
    .split("+")
    .filter(Boolean)
    .map((part) => (isModifier(part) ? names[part] : (KEY_NAMES[part] ?? part)))
    .join(" ");
}

function subscribeNever() {
  return () => {};
}

/** Whether the keyboard has a Command key. False on the server and during hydration. */
function useIsApple() {
  return React.useSyncExternalStore(
    subscribeNever,
    () => {
      const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
      return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform || nav.platform || "");
    },
    () => false
  );
}

type KeyState = Pick<
  React.KeyboardEvent,
  "metaKey" | "ctrlKey" | "altKey" | "shiftKey" | "key" | "code"
>;

/** The modifiers held during an event. Command on Apple and Control elsewhere are both `Mod`. */
function heldModifiers(event: KeyState, apple: boolean): Modifier[] {
  const held = new Set<Modifier>();
  if (apple ? event.metaKey : event.ctrlKey) held.add("Mod");
  if (apple && event.ctrlKey) held.add("Ctrl");
  if (!apple && event.metaKey) held.add("Meta");
  if (event.altKey) held.add("Alt");
  if (event.shiftKey) held.add("Shift");
  return MODIFIERS.filter((modifier) => held.has(modifier));
}

/** The name of the key that ends a shortcut, or null for a key that cannot. */
function keyName(event: KeyState): string | null {
  if (IGNORED_KEYS.has(event.key)) return null;
  const { code } = event;
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^Numpad\d$/.test(code)) return code.slice(6);
  if (CODE_KEYS[code]) return CODE_KEYS[code];
  if (event.key === " ") return "Space";
  if (event.key === "+") return "Plus";
  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
}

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

export interface ShortcutRecorderLabels {
  /** Shown while recording, before any key is held. */
  recording: string;
  /** Accessible name of the clear button. */
  clear: string;
  /** Read by screen readers when the field is empty. */
  empty: string;
  /** Announced when recording starts. */
  started: string;
  /** Announced when recording is cancelled. */
  cancelled: string;
  /** Announced when the shortcut is removed. */
  cleared: string;
  /** Announced when a shortcut is recorded. Receives it in words. */
  saved: (shortcut: string) => string;
  /** Shown when a key is pressed with no modifier. */
  needsModifier: string;
  /** Shown when the shortcut is in `reserved`. Receives it in words. */
  reserved: (shortcut: string) => string;
  /** Shown when the shortcut is in `conflicts`. Receives what it is bound to. */
  conflict: (boundTo: string) => string;
}

const defaultLabels: ShortcutRecorderLabels = {
  recording: "Press keys…",
  clear: "Clear shortcut",
  empty: "No shortcut set",
  started: "Recording. Press a key combination, or Escape to cancel.",
  cancelled: "Recording cancelled.",
  cleared: "Shortcut cleared.",
  saved: (shortcut) => `Shortcut set to ${shortcut}.`,
  needsModifier: "Add a modifier key, such as Ctrl or Command.",
  reserved: (shortcut) => `${shortcut} is reserved. Try another.`,
  conflict: (boundTo) => `Already used by ${boundTo}.`,
};

export interface ShortcutRecorderProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "value" | "defaultValue" | "onChange" | "children" | "type"
  > {
  /** The shortcut, such as `"Mod+Shift+K"`. An empty string is no shortcut. */
  value?: string;
  /** The shortcut at first, when uncontrolled. */
  defaultValue?: string;
  /** Called with the new shortcut when one is recorded or cleared. */
  onValueChange?: (value: string) => void;
  /** Shortcuts that are refused, such as the ones the browser keeps. */
  reserved?: string[];
  /** Shortcuts already in use, mapped to what they do. Accepted with a warning. */
  conflicts?: Record<string, string>;
  /** Refuse a key on its own. Function keys are always accepted. */
  requireModifier?: boolean;
  /** Shown while the field is empty. */
  placeholder?: string;
  /** Field name. Renders a hidden input so the value submits with a native form. */
  name?: string;
  /** Hide the button that removes the shortcut. Backspace still clears. */
  hideClear?: boolean;
  /** Replaces the built-in messages, for translation. */
  labels?: Partial<ShortcutRecorderLabels>;
  /** Called when recording starts and stops. */
  onRecordingChange?: (recording: boolean) => void;
}

const capClasses =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-border bg-muted px-1 font-medium font-sans text-foreground text-xs leading-none shadow-[inset_0_-1px_0_0_var(--border)]";

/**
 * A field that records a keyboard shortcut.
 *
 * Activate it with a click, Enter, or Space, then press the combination. Held
 * modifiers appear as key caps while you press them, and the first other key
 * saves the shortcut. Escape cancels, Backspace or Delete removes the
 * shortcut, and Tab stops recording and moves on, so the keyboard is never
 * trapped. Recording also stops when focus leaves.
 *
 * The value is a string such as `"Mod+Shift+K"`, where `Mod` is Command on
 * Apple keyboards and Control elsewhere, so one stored shortcut works on both.
 * Keys are named by position (`event.code`), which keeps Option combinations
 * and other layouts readable. The caps show ⌘ ⇧ ⌥ ⌃ on Apple devices and
 * written names elsewhere; `formatShortcut` gives you the same caps for a menu.
 *
 * It is a `<button>`, so label it like one: `aria-label`, `aria-labelledby`,
 * or a `<label htmlFor>`. The shortcut is read out in words, and each change
 * is announced through a polite live region. A browser never hands over a few
 * combinations, such as the one that closes the tab; list them in `reserved`.
 */
const ShortcutRecorder = React.forwardRef<HTMLButtonElement, ShortcutRecorderProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = "",
      onValueChange,
      reserved,
      conflicts,
      requireModifier = true,
      placeholder = "Record shortcut",
      name,
      hideClear = false,
      labels: labelsProp,
      onRecordingChange,
      disabled = false,
      onClick,
      onKeyDown,
      onKeyUp,
      onBlur,
      "aria-describedby": ariaDescribedby,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const buttonRef = React.useRef<HTMLButtonElement>(null);
    React.useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement);
    const id = React.useId();
    const valueId = `${id}-value`;
    const messageId = `${id}-message`;

    const apple = useIsApple();
    const labels = { ...defaultLabels, ...labelsProp };
    const [rawValue, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
    const value = normalizeShortcut(rawValue ?? "");

    const [recording, setRecordingState] = React.useState(false);
    const [held, setHeld] = React.useState<Modifier[]>([]);
    const [error, setError] = React.useState("");
    const [announcement, setAnnouncement] = React.useState("");
    /** Space was pressed as part of a recording, so its release must not click. */
    const spaceRecorded = React.useRef(false);

    const setRecording = (next: boolean) => {
      if (next === recording) return;
      setRecordingState(next);
      setHeld([]);
      onRecordingChange?.(next);
    };

    const reservedSet = React.useMemo(
      () => new Set((reserved ?? []).map(normalizeShortcut)),
      [reserved]
    );
    const boundTo = React.useMemo(() => {
      if (!value || !conflicts) return undefined;
      for (const [shortcut, action] of Object.entries(conflicts)) {
        if (normalizeShortcut(shortcut) === value) return action;
      }
      return undefined;
    }, [conflicts, value]);

    const clear = () => {
      setRecording(false);
      setError("");
      if (value) {
        setValue("");
        setAnnouncement(labels.cleared);
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      const modifiers = heldModifiers(event, apple);
      const bare = modifiers.length === 0;

      if (!recording) {
        // Enter and Space reach the button as a click, which starts recording.
        if (bare && (event.key === "Backspace" || event.key === "Delete") && value) {
          event.preventDefault();
          clear();
        }
        return;
      }

      // Tab is never recorded: it stops and moves on, so focus is not trapped.
      if (event.key === "Tab") {
        setRecording(false);
        setError("");
        return;
      }

      event.preventDefault();
      if (event.key === " ") spaceRecorded.current = true;
      // A dialog around the field must not close on the Escape that cancels.
      event.stopPropagation();

      if (bare && event.key === "Escape") {
        setRecording(false);
        setError("");
        setAnnouncement(labels.cancelled);
        return;
      }
      if (bare && (event.key === "Backspace" || event.key === "Delete")) {
        clear();
        return;
      }

      const key = keyName(event);
      if (!key) {
        setHeld(modifiers);
        return;
      }

      const typing = modifiers.every((modifier) => modifier === "Shift");
      if (requireModifier && typing && !isFunctionKey(key)) {
        setError(labels.needsModifier);
        setAnnouncement(labels.needsModifier);
        return;
      }

      const next = [...modifiers, key].join("+");
      if (reservedSet.has(next)) {
        const message = labels.reserved(speakShortcut(next, apple));
        setError(message);
        setAnnouncement(message);
        return;
      }

      setRecording(false);
      setError("");
      setValue(next);
      setAnnouncement(labels.saved(speakShortcut(next, apple)));
    };

    // While recording, the caps are the modifiers being held right now.
    const parts = recording ? held : value.split("+").filter(Boolean);
    const caps = parts.map((part) => ({ part, glyph: formatShortcut(part, { apple })[0] ?? part }));
    const spoken = value ? speakShortcut(value, apple) : labels.empty;
    const warning = !recording && boundTo ? labels.conflict(boundTo) : "";
    const message = error || warning;
    const invalid = ariaInvalid ?? (error ? true : undefined);
    const showClear = !hideClear && !disabled && !recording && value !== "";

    return (
      <div
        data-slot="shortcut-recorder"
        data-recording={recording ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn("grid w-full min-w-0 gap-1.5", className)}
      >
        <div
          data-slot="shortcut-recorder-control"
          data-invalid={invalid ? "" : undefined}
          className={cn(
            "relative flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-transparent shadow-xs transition-[border-color,box-shadow] dark:bg-input/30",
            "has-[[data-slot=shortcut-recorder-trigger]:focus-visible]:border-ring has-[[data-slot=shortcut-recorder-trigger]:focus-visible]:ring-1 has-[[data-slot=shortcut-recorder-trigger]:focus-visible]:ring-ring",
            recording && "border-ring ring-1 ring-ring",
            "data-[invalid]:border-destructive data-[invalid]:ring-destructive",
            disabled && "opacity-50"
          )}
        >
          <button
            ref={buttonRef}
            type="button"
            data-slot="shortcut-recorder-trigger"
            aria-pressed={recording}
            aria-invalid={invalid}
            aria-describedby={
              [valueId, message ? messageId : null, ariaDescribedby].filter(Boolean).join(" ") ||
              undefined
            }
            disabled={disabled}
            className={cn(
              "flex h-full min-w-0 flex-1 cursor-pointer items-center gap-1 rounded-[inherit] px-2.5 text-start text-base outline-hidden md:text-sm",
              "disabled:cursor-not-allowed",
              showClear && "pe-9"
            )}
            onClick={(event) => {
              onClick?.(event);
              if (event.defaultPrevented) return;
              setError("");
              setRecording(!recording);
              setAnnouncement(recording ? labels.cancelled : labels.started);
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={(event) => {
              onKeyUp?.(event);
              if (event.key === " " && spaceRecorded.current) {
                // Some browsers click a button when Space is released, whatever
                // happened to the press.
                spaceRecorded.current = false;
                event.preventDefault();
              }
              if (recording) setHeld(heldModifiers(event, apple));
            }}
            onBlur={(event) => {
              onBlur?.(event);
              setRecording(false);
              setError("");
            }}
            {...props}
          >
            {recording ? (
              <span
                aria-hidden="true"
                className="relative me-1 flex size-2 shrink-0 items-center justify-center"
              >
                <span className="absolute size-full animate-ping rounded-full bg-destructive opacity-60 motion-reduce:animate-none" />
                <span className="size-1.5 rounded-full bg-destructive" />
              </span>
            ) : null}
            {caps.length > 0 ? (
              <span aria-hidden="true" className="flex min-w-0 items-center gap-1 overflow-hidden">
                {caps.map(({ part, glyph }) => (
                  <kbd
                    key={part}
                    className={cn(
                      capClasses,
                      "motion-safe:animate-[shortcut-recorder-cap_150ms_ease-out_both]"
                    )}
                  >
                    {glyph}
                  </kbd>
                ))}
              </span>
            ) : null}
            {recording ? (
              held.length === 0 ? (
                <span className="truncate text-muted-foreground">{labels.recording}</span>
              ) : null
            ) : value ? (
              <span className="sr-only">{spoken}</span>
            ) : (
              <span className="truncate text-muted-foreground">{placeholder}</span>
            )}
          </button>
          {showClear ? (
            <button
              type="button"
              data-slot="shortcut-recorder-clear"
              aria-label={labels.clear}
              className="absolute end-1.5 grid size-6 cursor-pointer place-items-center rounded-sm text-muted-foreground outline-hidden transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => {
                clear();
                buttonRef.current?.focus();
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5">
                <path
                  d="m4 4 8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          ) : null}
        </div>
        {message ? (
          <p
            id={messageId}
            data-slot="shortcut-recorder-message"
            className={cn(
              "text-xs",
              error ? "text-destructive" : "text-amber-700 dark:text-amber-400"
            )}
          >
            {message}
          </p>
        ) : null}
        {/* Outside the button, so a label on it does not hide the value. */}
        <span id={valueId} hidden>
          {spoken}
        </span>
        <span role="status" aria-live="polite" className="sr-only">
          {announcement}
        </span>
        {name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
      </div>
    );
  }
);
ShortcutRecorder.displayName = "ShortcutRecorder";

export { ShortcutRecorder };
