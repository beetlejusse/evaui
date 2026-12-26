import { CoverChip, CoverFrame } from "@/components/covers/cover-frame";
import { installCommand } from "@/lib/install";

/**
 * A template under its name. The picture is the gallery's own thumbnail, and
 * the EvaUI frame around it says whose template it is: each one is dressed as
 * an invented product and would otherwise pass for that product's site.
 */
export function TemplateCover({ name, title }: { name: string; title: string }) {
  return (
    <CoverFrame>
      <div className="absolute inset-x-12 top-[4.75rem] flex items-center justify-between gap-6">
        <h1 className="whitespace-nowrap font-bold font-display text-[2.875rem] leading-none tracking-[-0.02em]">
          {title} <span className="text-brand-text">template</span>
        </h1>
        <CoverChip className="text-[0.9375rem]">{installCommand(name)}</CoverChip>
      </div>
      <img
        src={`/templates/${name}-dark.webp`}
        alt=""
        width={1440}
        height={900}
        className="absolute inset-x-12 top-[9.75rem] w-[calc(100%-6rem)] rounded-2xl shadow-[0_24px_64px_-16px_rgb(0_0_0/0.7)] outline-1 outline-white/10 -outline-offset-1"
      />
    </CoverFrame>
  );
}
