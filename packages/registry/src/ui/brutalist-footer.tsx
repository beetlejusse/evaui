"use client";

import { ArrowRight01Icon, ArrowUp01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import * as React from "react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Marquee } from "@/components/ui/marquee";
import { cn } from "@/lib/utils";

export type BrutalistFooterLink = {
  label: string;
  href: string;
  /** Opens in a new tab and shows an arrow. */
  external?: boolean;
};

export type BrutalistFooterColumn = {
  title: string;
  links: BrutalistFooterLink[];
  /** Flat fill of the column's cell (any CSS color). Its text is always dark. */
  color?: string;
};

export type BrutalistFooterSocial = {
  /** Read by screen readers; the link shows only the icon. */
  label: string;
  href: string;
  /** Any icon from @hugeicons/core-free-icons. */
  icon: IconSvgElement;
};

export type BrutalistFooterNewsletter = {
  /** Heading above the field. */
  title?: React.ReactNode;
  placeholder?: string;
  /** Label of the submit button. */
  button?: string;
  /** Shown in place of the form once the address is accepted. */
  success?: React.ReactNode;
  /** Receives the address. Return a promise to hold the button while it settles; reject to show an error. */
  onSubmit?: (email: string) => void | Promise<void>;
};

export interface BrutalistFooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The brand, set large in the first cell. Defaults to your app's icon and name. */
  brand?: React.ReactNode;
  /** A sentence under the brand name. */
  tagline?: React.ReactNode;
  /** Link columns. Give each a `color` for a block of flat color. */
  columns?: BrutalistFooterColumn[];
  /** Square icon links under the brand. */
  socials?: BrutalistFooterSocial[];
  /** Phrases that scroll across the top. Leave it out for no ticker. */
  ticker?: React.ReactNode[];
  /** Freeze the ticker. It also pauses on hover and while focus is inside it. */
  tickerPaused?: boolean;
  /** An email field in the brand cell. */
  newsletter?: BrutalistFooterNewsletter;
  /** Copyright line in the bottom bar. */
  legal?: React.ReactNode;
  /** The back-to-top button: `false` to hide it, or a string for its label. */
  backToTop?: boolean | string;
  /** CSS color of the ticker, the buttons, and the shadow under the brand name. */
  accent?: string;
  /** Rendered in place of `<a>`, such as the `Link` of your router. */
  linkComponent?: React.ElementType;
}

export const defaultBrutalistFooterColumns: BrutalistFooterColumn[] = [
  {
    title: "Product",
    color: "oklch(0.84 0.13 350)",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
  {
    title: "Company",
    color: "oklch(0.84 0.1 235)",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers" },
      { label: "Press kit", href: "#press" },
    ],
  },
  {
    title: "Elsewhere",
    color: "oklch(0.88 0.16 150)",
    links: [
      { label: "GitHub", href: "https://github.com", external: true },
      { label: "Discord", href: "https://discord.com", external: true },
      { label: "Newsletter", href: "#newsletter" },
    ],
  },
];

/** A hard shadow that the element sinks into when pressed. */
const press =
  "shadow-[4px_4px_0_0_var(--brutal-line)] transition-[transform,box-shadow] duration-150 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--brutal-line)] active:translate-x-1 active:translate-y-1 active:shadow-none motion-reduce:transition-none";

const focusRing =
  "outline-none focus-visible:outline-[3px] focus-visible:outline-(--brutal-line) focus-visible:outline-offset-2";

/**
 * A neo-brutalist page footer: thick rules, flat blocks of color, and hard
 * shadows with no blur. The logo and the name in it come from the app it is
 * installed in.
 *
 * A ticker runs across the top. Below it the brand name, an optional
 * newsletter field and social links sit beside link columns, each in its own
 * cell that can take a flat color. The bottom bar holds the copyright line
 * and a back-to-top button. Buttons sink into their shadows when pressed.
 *
 * The rules and shadows take the foreground color, so in a dark theme they
 * turn light while the colored cells keep their dark text. Responsive through
 * container queries. Under reduced motion the ticker stands still and the
 * page jumps to the top instead of scrolling.
 */
const BrutalistFooter = React.forwardRef<HTMLElement, BrutalistFooterProps>(
  (
    {
      className,
      style,
      brand,
      tagline,
      columns = defaultBrutalistFooterColumns,
      socials,
      ticker,
      tickerPaused = false,
      newsletter,
      legal,
      backToTop = true,
      accent = "oklch(0.9 0.17 98)",
      linkComponent: Link = "a",
      ...props
    },
    ref
  ) => {
    const fieldId = React.useId();
    const [state, setState] = React.useState<"idle" | "pending" | "done" | "error">("idle");

    const subscribe = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
      if (!email || state === "pending") return;
      setState("pending");
      try {
        await newsletter?.onSubmit?.(email);
        setState("done");
      } catch {
        setState("error");
      }
    };

    const toTop = () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    };

    return (
      <footer
        ref={ref}
        data-slot="brutalist-footer"
        className={cn(
          "@container w-full border-(--brutal-line) border-t-2 bg-background text-foreground",
          className
        )}
        style={
          {
            "--brutal-line": "var(--foreground)",
            "--brutal-ink": "oklch(0.16 0 0)",
            "--brutal-accent": accent,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {ticker?.length ? (
          <Marquee
            duration={28}
            gap="1.75rem"
            fade={false}
            pauseOnHover
            paused={tickerPaused}
            separator={<span aria-hidden="true">✦</span>}
            className="border-(--brutal-line) border-b-2 bg-(--brutal-accent) py-3 font-black text-(--brutal-ink) text-lg uppercase leading-none tracking-tight"
          >
            {ticker.map((phrase, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: phrases are static and may repeat
              <span key={index} className="whitespace-nowrap">
                {phrase}
              </span>
            ))}
          </Marquee>
        ) : null}

        {/* The gaps of the grid are the rules: one line between any two cells, never two. */}
        <div className="grid @3xl:grid-cols-[minmax(0,1.25fr)_minmax(0,2fr)] gap-0.5 bg-(--brutal-line)">
          <div className="flex flex-col items-start bg-background @2xl:p-10 p-6">
            <div
              className="font-black @2xl:text-7xl text-5xl uppercase leading-[0.85] tracking-tighter"
              style={{ textShadow: "0.05em 0.05em 0 var(--brutal-accent)" }}
            >
              {brand ?? (
                <span className="flex flex-wrap items-center gap-[0.22em]">
                  <span className="grid place-items-center border-(--brutal-line) border-2 bg-(--brutal-accent) p-[0.1em] shadow-[4px_4px_0_0_var(--brutal-line)]">
                    <AppLogo className="size-[0.8em]" />
                  </span>
                  <AppName fallback="Your app" className="min-w-0 [overflow-wrap:anywhere]" />
                </span>
              )}
            </div>
            {tagline ? (
              <p className="mt-5 max-w-sm text-pretty font-medium text-base">{tagline}</p>
            ) : null}

            {newsletter ? (
              <div className="mt-8 w-full max-w-md">
                {newsletter.title ? (
                  <label
                    htmlFor={fieldId}
                    className="mb-2 block font-black text-xs uppercase tracking-widest"
                  >
                    {newsletter.title}
                  </label>
                ) : (
                  <label htmlFor={fieldId} className="sr-only">
                    Email address
                  </label>
                )}
                {state === "done" ? (
                  <p
                    role="status"
                    className="border-(--brutal-line) border-2 bg-(--brutal-accent) px-4 py-3 font-bold text-(--brutal-ink) shadow-[4px_4px_0_0_var(--brutal-line)]"
                  >
                    {newsletter.success ?? "You're in. Check your inbox."}
                  </p>
                ) : (
                  <form onSubmit={subscribe} className="flex @md:flex-row flex-col gap-3">
                    <input
                      id={fieldId}
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder={newsletter.placeholder ?? "you@example.com"}
                      aria-invalid={state === "error" || undefined}
                      aria-describedby={state === "error" ? `${fieldId}-error` : undefined}
                      className="h-12 w-full min-w-0 @md:w-auto @md:flex-1 shrink-0 rounded-none border-(--brutal-line) border-2 bg-background px-3 font-bold outline-none transition-shadow placeholder:font-medium placeholder:text-muted-foreground focus-visible:shadow-[4px_4px_0_0_var(--brutal-accent)]"
                    />
                    <button
                      type="submit"
                      disabled={state === "pending"}
                      className={cn(
                        "inline-flex h-12 shrink-0 items-center justify-center gap-2 border-(--brutal-line) border-2 bg-(--brutal-accent) px-5 font-black text-(--brutal-ink) text-sm uppercase tracking-wide disabled:opacity-60",
                        press,
                        focusRing
                      )}
                    >
                      {state === "pending" ? "Sending" : (newsletter.button ?? "Join")}
                      <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.5} className="size-4" />
                    </button>
                  </form>
                )}
                {state === "error" ? (
                  <p id={`${fieldId}-error`} role="alert" className="mt-3 font-bold text-sm">
                    That did not go through. Try again.
                  </p>
                ) : null}
              </div>
            ) : null}

            {socials?.length ? (
              <ul className="mt-8 flex flex-wrap gap-3">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={social.label}
                      className={cn(
                        "grid size-11 place-items-center border-(--brutal-line) border-2 bg-background hover:bg-(--brutal-accent) hover:text-(--brutal-ink)",
                        press,
                        focusRing
                      )}
                    >
                      <HugeiconsIcon icon={social.icon} strokeWidth={2} className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {columns.length ? (
            <nav
              aria-label="Footer"
              className="grid @xl:grid-cols-[repeat(var(--brutal-columns),minmax(0,1fr))] grid-cols-2 gap-0.5"
              style={{ "--brutal-columns": columns.length } as React.CSSProperties}
            >
              {columns.map((column) => (
                <div
                  key={column.title}
                  // An odd last cell spans the row while the columns are two-up.
                  className="@xl:last:odd:col-span-1 bg-(--cell) @2xl:p-8 p-6 text-(--cell-ink) last:odd:col-span-2"
                  style={
                    {
                      "--cell": column.color ?? "var(--background)",
                      "--cell-ink": column.color ? "var(--brutal-ink)" : "var(--foreground)",
                    } as React.CSSProperties
                  }
                >
                  <h3 className="w-fit border-(--cell-ink) border-2 px-2 py-1 font-black text-[0.6875rem] uppercase leading-none tracking-widest">
                    {column.title}
                  </h3>
                  <ul className="mt-5 flex flex-col items-start gap-1.5">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          {...(link.external
                            ? { target: "_blank", rel: "noreferrer noopener" }
                            : null)}
                          className="-mx-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 font-bold text-lg outline-none hover:bg-(--cell-ink) hover:text-(--cell) focus-visible:bg-(--cell-ink) focus-visible:text-(--cell)"
                        >
                          {link.label}
                          {link.external ? (
                            <HugeiconsIcon
                              icon={ArrowUpRight01Icon}
                              strokeWidth={2.5}
                              className="size-4"
                            />
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-(--brutal-line) border-t-2 @2xl:px-10 px-6 py-4">
          <p className="font-bold text-xs uppercase tracking-wide">
            {legal ?? `© ${new Date().getFullYear()} · All rights reserved`}
          </p>
          {backToTop ? (
            <button
              type="button"
              onClick={toTop}
              className={cn(
                "inline-flex items-center gap-1.5 border-(--brutal-line) border-2 bg-(--brutal-accent) px-3 py-2 font-black text-(--brutal-ink) text-xs uppercase leading-none tracking-wide",
                press,
                focusRing
              )}
            >
              {typeof backToTop === "string" ? backToTop : "Back to top"}
              <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2.5} className="size-3.5" />
            </button>
          ) : null}
        </div>
      </footer>
    );
  }
);
BrutalistFooter.displayName = "BrutalistFooter";

export { BrutalistFooter };
