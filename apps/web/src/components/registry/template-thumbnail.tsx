import { cn } from "@/lib/utils";

/**
 * A still of a template, one per theme. The files live in
 * `public/templates/` and are regenerated with `bun run thumbnails` (see
 * scripts/thumbnails.ts) while the dev server is running.
 */
export function TemplateThumbnail({
  name,
  title,
  className,
}: {
  name: string;
  title: string;
  className?: string;
}) {
  const frame =
    "aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none";
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border bg-muted/30", className)}>
      <img
        src={`/templates/${name}-light.webp`}
        alt={`${title} template, light theme`}
        width={1440}
        height={900}
        loading="lazy"
        decoding="async"
        className={cn(frame, "dark:hidden")}
      />
      <img
        src={`/templates/${name}-dark.webp`}
        alt={`${title} template, dark theme`}
        width={1440}
        height={900}
        loading="lazy"
        decoding="async"
        className={cn(frame, "hidden dark:block")}
      />
    </div>
  );
}
