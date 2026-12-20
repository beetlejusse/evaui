import { Logo } from "@/components/site/logo";
import { siteConfig, siteUrl } from "@/config/site";

const linkClass =
  "rounded-sm transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function DocsFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 text-muted-foreground text-sm sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <a href={siteUrl("/")} aria-label="EvaUI home" className={linkClass}>
            <Logo />
          </a>
          <span>· Docs</span>
        </div>
        <nav aria-label="Footer" className="flex items-center gap-5">
          <a href={siteUrl("/")} className={linkClass}>
            Home
          </a>
          <a href={siteUrl("/components")} className={linkClass}>
            Components
          </a>
          <a href={siteConfig.links.github} target="_blank" rel="noreferrer" className={linkClass}>
            GitHub
          </a>
        </nav>
        <p>© {new Date().getFullYear()} EvaUI · MIT</p>
      </div>
    </footer>
  );
}
