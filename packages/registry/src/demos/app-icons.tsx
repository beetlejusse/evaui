import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * App icons for the demos, drawn for this library. They stand in for the tools
 * a product connects to, without borrowing anyone's logo.
 */

interface Art {
  label: string;
  /** Top and bottom of the tile. */
  tile: readonly [string, string];
  art: (shade: string) => React.ReactNode;
}

const white = "#fff";

const icons = {
  mail: {
    label: "Mail",
    tile: ["#4cb5ff", "#1467f0"],
    art: (shade) => (
      <>
        <rect x="9" y="13.5" width="30" height="21" rx="4.5" fill={white} />
        <path
          d="m11 16.5 10.4 8.6a4 4 0 0 0 5.2 0L37 16.5"
          fill="none"
          stroke={shade}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </>
    ),
  },
  calendar: {
    label: "Calendar",
    tile: ["#ffffff", "#e6e7ee"],
    art: () => (
      <>
        <path d="M0 0h48v14.5H0z" fill="#f2413d" />
        <path d="M14 7.25h20" stroke={white} strokeWidth="3" strokeLinecap="round" />
        <path
          d="M15.5 24.2c.5-2 2.1-3.2 4.2-3.2 2.5 0 4.3 1.5 4.3 3.7 0 3.3-4 4.9-8.3 10.3h8.7M28.3 21h6.6c-2.9 4-4.6 8.5-5.1 14"
          fill="none"
          stroke="#23242b"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  chat: {
    label: "Team chat",
    tile: ["#5fe07f", "#12a150"],
    art: (shade) => (
      <>
        <path
          d="M24 11c-8.3 0-15 5.4-15 12.2 0 3.9 2.2 7.3 5.7 9.5.2 1.8-.6 3.6-2 5 2.8 0 5.3-1 7.2-2.7 1.3.3 2.7.4 4.1.4 8.3 0 15-5.4 15-12.2S32.3 11 24 11Z"
          fill={white}
        />
        {[17.5, 24, 30.5].map((x) => (
          <circle key={x} cx={x} cy="23.2" r="2.1" fill={shade} />
        ))}
      </>
    ),
  },
  notes: {
    label: "Documents",
    tile: ["#ffd45c", "#f59a0b"],
    art: (shade) => (
      <>
        <path
          d="M13 12.5A3.5 3.5 0 0 1 16.5 9h10L35 17.5v18a3.5 3.5 0 0 1-3.5 3.5h-15a3.5 3.5 0 0 1-3.5-3.5Z"
          fill={white}
        />
        <path d="M26.5 9v5.5a3 3 0 0 0 3 3H35Z" fill={shade} opacity=".4" />
        <path
          d="M18 23.5h12M18 28.5h12M18 33.5h7"
          stroke={shade}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </>
    ),
  },
  database: {
    label: "Database",
    tile: ["#a98bff", "#6237e6"],
    art: (shade) => (
      <>
        <path d="M11.5 15v18c0 3 5.6 5.5 12.5 5.5S36.5 36 36.5 33V15Z" fill={white} />
        <ellipse cx="24" cy="15" rx="12.5" ry="5.5" fill={white} />
        <path
          d="M11.5 15.5c0 3 5.6 5.3 12.5 5.3s12.5-2.3 12.5-5.3M11.5 24.5c0 3 5.6 5.3 12.5 5.3s12.5-2.3 12.5-5.3"
          fill="none"
          stroke={shade}
          strokeWidth="2.2"
        />
      </>
    ),
  },
  payments: {
    label: "Payments",
    tile: ["#7c86ff", "#3d35d9"],
    art: (shade) => (
      <>
        <rect x="8.5" y="13" width="31" height="22" rx="4.5" fill={white} />
        <path d="M8.5 18.5h31v4.5h-31z" fill={shade} />
        <path d="M13.5 29.5h6" stroke={shade} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="33.5" cy="29.5" r="2" fill={shade} />
      </>
    ),
  },
  storage: {
    label: "Cloud storage",
    tile: ["#6fdcf5", "#0a93c9"],
    art: () => (
      <path
        d="M16.2 34.5a7.2 7.2 0 0 1-.8-14.35A9.5 9.5 0 0 1 33.6 21.1 6.8 6.8 0 0 1 32.8 34.5Z"
        fill={white}
      />
    ),
  },
  analytics: {
    label: "Analytics",
    tile: ["#3a3d4d", "#171822"],
    art: () => (
      <>
        <rect x="11" y="25" width="6" height="12" rx="2" fill="#4cb5ff" />
        <rect x="21" y="17.5" width="6" height="19.5" rx="2" fill="#5fe07f" />
        <rect x="31" y="11" width="6" height="26" rx="2" fill="#ff6d83" />
      </>
    ),
  },
  code: {
    label: "Repositories",
    tile: ["#ff9a62", "#ee4d1f"],
    art: () => (
      <g fill="none" stroke={white} strokeWidth="2.8" strokeLinecap="round">
        <path d="M16.5 17.5v13M31.5 17.5c0 7-15 4-15 11" />
        <circle cx="16.5" cy="14" r="3.4" fill={white} stroke="none" />
        <circle cx="31.5" cy="14" r="3.4" fill={white} stroke="none" />
        <circle cx="16.5" cy="34" r="3.4" fill={white} stroke="none" />
      </g>
    ),
  },
  customers: {
    label: "Customers",
    tile: ["#ff8fb8", "#db2777"],
    art: (shade) => (
      <>
        <path d="M23 35c0-5.2 3.6-8.6 8-8.6s8.5 3.4 8.5 8.6Z" fill={white} opacity=".65" />
        <circle cx="31" cy="18.8" r="4.7" fill={white} opacity=".65" />
        <path
          d="M7.5 36.5c0-6.2 4.7-10.2 10.5-10.2s10.5 4 10.5 10.2Z"
          fill={white}
          stroke={shade}
          strokeWidth="1.8"
        />
        <circle cx="18" cy="17.5" r="6" fill={white} stroke={shade} strokeWidth="1.8" />
      </>
    ),
  },
} satisfies Record<string, Art>;

export type AppIconName = keyof typeof icons;

export const appLabel = (name: AppIconName) => icons[name].label;

/** One app icon. Size it with `className`; name it in the text beside it. */
export function AppIcon({ name, className }: { name: AppIconName; className?: string }) {
  const id = React.useId();
  const { tile, art }: Art = icons[name];
  return (
    <span
      className={cn(
        "relative block size-11 shrink-0 overflow-hidden rounded-[24%] shadow-[0_1px_2px_rgb(0_0_0/0.25),0_8px_20px_-6px_rgb(0_0_0/0.45)]",
        // A lit upper edge and a thin rim, so the tile reads as an object.
        "after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(0_0_0/0.18)]",
        className
      )}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true" className="block size-full">
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={tile[0]} />
          <stop offset="1" stopColor={tile[1]} />
        </linearGradient>
        <path d="M0 0h48v48H0z" fill={`url(#${id})`} />
        {art(tile[1])}
      </svg>
    </span>
  );
}

/** The mark in the middle of the diagrams: a lit tile with three bars that read as an E. */
export function EvaMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-20 place-items-center rounded-[26%] text-white",
        "bg-[linear-gradient(160deg,color-mix(in_oklab,var(--primary)_72%,white),var(--primary)_45%,color-mix(in_oklab,var(--primary)_68%,black))]",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.45),inset_0_0_0_1px_rgb(255_255_255/0.12),0_18px_50px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]",
        className
      )}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-1/2 drop-shadow-sm">
        <g fill="currentColor">
          <path d="M9.5 5h17l-3.2 5.2H6.3Z" />
          <path d="M8 13.4h12.5l-3.2 5.2H4.8Z" />
          <path d="M6.5 21.8h17L20.3 27H3.3Z" />
        </g>
      </svg>
      <span className="sr-only">Eva</span>
    </span>
  );
}
