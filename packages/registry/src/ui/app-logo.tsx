"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------
 * Reading the brand from the page
 * ------------------------------------------------------------------------- */

const listeners = new Set<() => void>();
let stop: (() => void) | undefined;

/** One set of observers for the page, however many logos are on it. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!stop) {
    let settle: ReturnType<typeof setTimeout> | undefined;
    const notify = () => {
      for (const each of listeners) each();
    };
    const changed = () => {
      notify();
      // A page that fades between themes only has its final colors a moment later.
      clearTimeout(settle);
      settle = setTimeout(notify, 350);
    };
    const observer = new MutationObserver(changed);
    observer.observe(document.head, { childList: true, subtree: true, attributes: true });
    // The theme is an attribute of either of these, depending on the app.
    for (const root of [document.documentElement, document.body]) {
      observer.observe(root, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme", "data-mode", "data-color-scheme"],
      });
    }
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", changed);
    stop = () => {
      clearTimeout(settle);
      observer.disconnect();
      scheme.removeEventListener("change", changed);
    };
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stop?.();
      stop = undefined;
    }
  };
}

let pixel: CanvasRenderingContext2D | null | undefined;

/** Any CSS color as red, green, blue and alpha, by painting it and looking. */
function toRgba(color: string) {
  if (pixel === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    pixel = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!pixel) return [0, 0, 0, 0];
  pixel.clearRect(0, 0, 1, 1);
  // A color the canvas does not know is ignored, which leaves this one: nothing.
  pixel.fillStyle = "transparent";
  pixel.fillStyle = color;
  pixel.fillRect(0, 0, 1, 1);
  return [...pixel.getImageData(0, 0, 1, 1).data];
}

/** Whether the surface behind an element is dark, whichever way the theme is set. */
function isOnDark(element: Element) {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const [r = 0, g = 0, b = 0, a = 0] = toRgba(getComputedStyle(node).backgroundColor);
    if (a > 127) return 0.299 * r + 0.587 * g + 0.114 * b < 128;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** The page's own icons, best first: right for the theme, then sharpest. */
function findIcons(dark: boolean) {
  const links = document.querySelectorAll<HTMLLinkElement>(
    'link[rel~="icon"][href], link[rel~="apple-touch-icon"][href]'
  );
  const icons: { href: string; score: number }[] = [];
  for (const link of links) {
    const scheme = link.media.match(/prefers-color-scheme:\s*(dark|light)/)?.[1];
    if (link.media && !scheme && !window.matchMedia(link.media).matches) continue;
    const vector = link.type === "image/svg+xml" || /\.svg($|\?)/.test(link.href);
    const size =
      Number.parseInt(link.sizes.value, 10) || (link.relList.contains("icon") ? 32 : 180);
    const theme = scheme ? ((scheme === "dark") === dark ? 10_000 : -10_000) : 0;
    icons.push({ href: link.href, score: theme + (vector ? 1_000 : size) });
  }
  icons.sort((a, b) => b.score - a.score);
  // Browsers ask for this one even when no tag mentions it.
  return [
    ...new Set([...icons.map((icon) => icon.href), new URL("/favicon.ico", location.origin).href]),
  ];
}

const letters = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** The name in a title such as "Pricing | Acme" or "Acme: ship faster". */
function nameFromTitle() {
  const parts = document.title
    .split(/\s+[|·•–—-]\s+/)
    .filter((part) => part && !/^(home|home ?page|welcome)$/i.test(part));
  const host = letters(location.hostname);
  const phrases = parts.flatMap((part) => part.split(/:\s+/));
  const ownPart = phrases.find((part) => letters(part).length > 1 && host.includes(letters(part)));
  // The name closes the title of an inner page. What follows a colon is a slogan.
  return ownPart ?? (location.pathname === "/" ? parts[0] : parts.at(-1))?.split(/:\s+/)[0];
}

/** The name the app gives itself in its metadata, or the likeliest part of its title. */
function readName() {
  const declared = document.querySelector<HTMLMetaElement>(
    'meta[name="application-name"], meta[name="apple-mobile-web-app-title"], meta[property="og:site_name"]'
  )?.content;
  return (declared || nameFromTitle() || location.hostname).trim();
}

/** The app's name. Empty on the server, where there is no page to read yet. */
export function useAppName() {
  return React.useSyncExternalStore(subscribe, readName, () => "");
}

interface Artwork {
  /** Reaches its corners, like an app icon, instead of floating on nothing. */
  fills: boolean;
  /** The only color it uses, if that is black or white. */
  ink?: "black" | "white";
}

/** Looks at a small copy of a picture. */
function inspect(image: HTMLImageElement): Artwork {
  const size = 32;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) return { fills: false };
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, size, size);
    const { data } = context.getImageData(0, 0, size, size);

    let pixels = 0;
    let light = 0;
    let tint = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r = 0, g = 0, b = 0, a = 0] = data.subarray(i, i + 4);
      if (a < 64) continue;
      pixels += 1;
      light += (r + g + b) / 3;
      tint = Math.max(tint, Math.max(r, g, b) - Math.min(r, g, b));
    }
    const average = light / pixels;
    // Just inside the corners, so an icon with rounded ones still counts.
    const near = Math.round(size * 0.2);
    const corners = [near, size - 1 - near];
    return {
      fills: corners.every((x) => corners.every((y) => (data[(y * size + x) * 4 + 3] ?? 0) > 200)),
      ink: tint > 40 ? undefined : average < 80 ? "black" : average > 175 ? "white" : undefined,
    };
  } catch {
    // An image from another origin can be shown but not read.
    return { fills: false };
  }
}

/* ----------------------------------------------------------------------------
 * Components
 * ------------------------------------------------------------------------- */

export interface AppLogoProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Your own image. Leave it out to use the icon the page already declares. */
  src?: string;
  /** Read out by screen readers. Leave it empty when the name is written beside it. */
  alt?: string;
  /** `plain` is the mark alone. `tile` sets it on a raised, rounded surface. */
  variant?: "plain" | "tile";
}

/**
 * The logo of the app it is installed in, with nothing to configure.
 *
 * It uses the icon your pages already have: the one in the browser tab. It
 * prefers the sharpest file, picks the dark or light version to suit the
 * surface it stands on, and follows along when the theme changes. A mark that
 * exists in black only turns white where black would disappear. An app with no
 * icon at all gets the first letter of its name.
 */
export const AppLogo = React.forwardRef<HTMLSpanElement, AppLogoProps>(
  ({ className, src, alt = "", variant = "plain", ...props }, forwardedRef) => {
    const ref = React.useRef<HTMLSpanElement>(null);
    const imageRef = React.useRef<HTMLImageElement>(null);
    React.useImperativeHandle(forwardedRef, () => ref.current as HTMLSpanElement);

    const name = useAppName();
    const [page, setPage] = React.useState<{ icons: string[]; dark: boolean }>();
    const [failed, setFailed] = React.useState<string[]>([]);
    const [loaded, setLoaded] = React.useState<string>();
    const [artwork, setArtwork] = React.useState<Record<string, Artwork>>({});

    React.useEffect(() => {
      const read = () => {
        if (!ref.current) return;
        const dark = isOnDark(ref.current);
        const icons = findIcons(dark);
        setPage((current) =>
          current?.dark === dark && current.icons.join() === icons.join()
            ? current
            : { icons, dark }
        );
      };
      read();
      return subscribe(read);
    }, []);

    const icons = src ? [src] : page?.icons;
    const icon = icons?.find((href) => !failed.includes(href));
    const dark = page?.dark;
    const seen = icon ? artwork[icon] : undefined;

    // An image sent by the server can finish before React listens. Asking again repeats the event.
    React.useEffect(() => {
      if (src && imageRef.current?.complete) imageRef.current.src = src;
    }, [src]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: an SVG can look different on another surface.
    React.useEffect(() => {
      const image = imageRef.current;
      if (!image || !icon || loaded !== icon) return;
      // It takes the colors for its new surface on the next frame, and can be read on the one after.
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() =>
          setArtwork((current) => ({ ...current, [icon]: inspect(image) }))
        );
      });
      return () => cancelAnimationFrame(frame);
    }, [icon, loaded, dark]);

    const vanishes = !src && !seen?.fills && seen?.ink === (dark ? "black" : "white");

    return (
      <span
        ref={ref}
        data-slot="app-logo"
        data-variant={variant}
        className={cn(
          "relative inline-grid size-8 shrink-0 place-items-center overflow-hidden [container-type:size]",
          variant === "tile" &&
            "rounded-[26%] border border-foreground/10 bg-card shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.12)]",
          className
        )}
        {...props}
      >
        {icon ? (
          <img
            ref={imageRef}
            key={icon}
            src={icon}
            alt={alt}
            draggable={false}
            onLoad={() => setLoaded(icon)}
            onError={() => setFailed((current) => [...current, icon])}
            // An SVG with a dark mode of its own follows the surface, not the system.
            style={dark === undefined ? undefined : { colorScheme: dark ? "dark" : "light" }}
            className={cn(
              "size-full object-contain transition-opacity duration-200",
              variant === "tile" && !seen?.fills && "size-[72%]",
              variant === "plain" && seen?.fills && "rounded-[22%]",
              vanishes && "invert",
              !src && !seen && "opacity-0"
            )}
          />
        ) : icons ? (
          <span
            role={alt ? "img" : undefined}
            aria-label={alt || undefined}
            aria-hidden={alt ? undefined : true}
            className="font-semibold text-[length:60cqmin] text-foreground leading-none"
          >
            {[...name][0]?.toUpperCase()}
          </span>
        ) : null}
      </span>
    );
  }
);
AppLogo.displayName = "AppLogo";

export interface AppNameProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /**
   * Holds the place until the page can be read, so it is never seen for a
   * moment before the real name. Without scripts, it is what people get.
   */
  fallback?: string;
}

/** The name of the app it is installed in, from the page's own metadata. */
export function AppName({ fallback = "", ...props }: AppNameProps) {
  const name = useAppName();
  return (
    <span data-slot="app-name" {...props}>
      {name || <span className="opacity-0 [@media(scripting:none)]:opacity-100">{fallback}</span>}
    </span>
  );
}
