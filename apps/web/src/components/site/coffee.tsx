import { cn } from "@/lib/utils";

/** The cup's three wisps of steam, shortest first. */
const WISPS = [
  "M7.53971 4C7.53971 4 7 4.5 7 5.5",
  "M11.3089 2.5C10.7622 2.83861 10.0012 4 10.0012 5.5",
  "M14.0012 4C13.7279 4.1693 13.5 5 13.5 5.5",
];

/**
 * A coffee cup, for the links to Buy Me a Coffee. The shape is the icon set's
 * own cup (HugeIcons "coffee-02"), drawn here so each wisp of steam is a path
 * of its own: inside a link with the `steam-host` class they rise and fade
 * while the link is hovered (see `steam` in globals.css).
 */
export function CoffeeCup({ className }: { className?: string }) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: decorative, the link around it carries the name
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("shrink-0 [&_*]:[vector-effect:non-scaling-stroke]", className)}
    >
      <path d="M18.2505 10.5H19.6403C21.4918 10.5 22.0421 10.7655 21.9975 12.0838C21.9237 14.2674 20.939 16.8047 17 17.5" />
      <path d="M5.94627 20.6145C2.57185 18.02 2.07468 14.3401 2.00143 10.5001C1.96979 8.8413 2.45126 8.5 4.65919 8.5H15.3408C17.5487 8.5 18.0302 8.8413 17.9986 10.5001C17.9253 14.3401 17.4281 18.02 14.0537 20.6145C13.0934 21.3528 12.2831 21.5 10.9194 21.5H9.08064C7.71686 21.5 6.90658 21.3528 5.94627 20.6145Z" />
      {WISPS.map((d, index) => (
        <path key={d} d={d} className="steam-wisp" style={{ animationDelay: `${index * 0.2}s` }} />
      ))}
    </svg>
  );
}
