"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface Swatch {
  value: string;
  /** Name of the color, read aloud and shown as a tooltip. */
  label: string;
  /** Any CSS color. */
  color: string;
}

export interface SwatchPickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "children"> {
  swatches: Swatch[];
  /** The picked value, when you control it. */
  value?: string;
  /** The value picked at first, when you do not. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Submits the value with the surrounding form under this name. */
  name?: string;
  disabled?: boolean;
}

/**
 * Pick one color. The swatches are native radio buttons, so Tab and the arrow
 * keys work as expected. Name the group with `aria-label` or `aria-labelledby`.
 */
const SwatchPicker = React.forwardRef<HTMLDivElement, SwatchPickerProps>(
  (
    { className, swatches, value, defaultValue, onValueChange, name, disabled = false, ...props },
    ref
  ) => {
    const [inner, setInner] = React.useState(defaultValue);
    const fallback = React.useId();
    const picked = value ?? inner;
    return (
      <div
        ref={ref}
        role="radiogroup"
        data-slot="swatch-picker"
        className={cn("flex flex-wrap gap-2", disabled && "opacity-50", className)}
        {...props}
      >
        {swatches.map((swatch) => (
          <label
            key={swatch.value}
            title={swatch.label}
            className="relative grid size-8 cursor-pointer place-items-center rounded-lg bg-(--swatch) ring-1 ring-foreground/15 ring-inset transition-transform duration-150 has-disabled:cursor-not-allowed has-checked:outline-2 has-checked:outline-foreground has-checked:outline-offset-2 has-focus-visible:ring-[3px] has-focus-visible:ring-ring active:scale-95 motion-reduce:transition-none"
            style={{ "--swatch": swatch.color } as React.CSSProperties}
          >
            <input
              type="radio"
              className="peer sr-only"
              name={name ?? fallback}
              value={swatch.value}
              checked={picked === swatch.value}
              disabled={disabled}
              aria-label={swatch.label}
              onChange={() => {
                setInner(swatch.value);
                onValueChange?.(swatch.value);
              }}
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4 scale-50 text-white opacity-0 drop-shadow-[0_0_1px_rgb(0_0_0/0.9)] transition-[opacity,scale] duration-150 peer-checked:scale-100 peer-checked:opacity-100 motion-reduce:transition-none"
            >
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </label>
        ))}
      </div>
    );
  }
);
SwatchPicker.displayName = "SwatchPicker";

export { SwatchPicker };
