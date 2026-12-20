import { cn } from "@/lib/utils";

/**
 * Pure typographic wordmark — `Eva` in the display face with `UI` in the brand
 * accent. The navbar pairs it with `LogoMark`.
 */
/**
 * The EVA figure from the site icon, for the navbar beside the wordmark. It is
 * sized in em, so it follows the text it stands next to. The dark artwork
 * shows on light themes and the light artwork on dark ones.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <>
      <img
        src="/icon-light.png"
        alt=""
        width={192}
        height={192}
        className={cn("size-[1.5em] shrink-0 dark:hidden", className)}
      />
      <img
        src="/icon-dark.png"
        alt=""
        width={192}
        height={192}
        className={cn("hidden size-[1.5em] shrink-0 dark:block", className)}
      />
    </>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-display text-lg font-extrabold tracking-tight text-foreground",
        className
      )}
    >
      Eva<span className="text-brand-text">UI</span>
    </span>
  );
}
