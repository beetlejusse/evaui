import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DotGrid } from "@/components/ui/dot-grid";
import { Terminal, TerminalCommand, TerminalOutput } from "@/components/ui/terminal";
import { TextReveal } from "@/components/ui/text-reveal";

const INSTALL = "npm i -g quayside";

const facts = ["MIT licensed", "Single binary, 9 MB", "No account to start"];

const done = "text-emerald-700 dark:text-emerald-400";

/** For tools that live in a shell: the claim, the command, and a session that plays it. */
export default function HeroTerminal() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-background text-foreground"
    >
      <DotGrid className="[mask-image:linear-gradient(115deg,transparent_38%,black_75%)]" />

      <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-14 px-6 py-24 sm:py-32 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)]">
        <div>
          <TextReveal
            as="h1"
            id="hero-title"
            trigger="mount"
            effect="rise"
            className="text-balance font-semibold text-5xl leading-[1] tracking-[-0.045em] sm:text-6xl xl:text-7xl"
          >
            Deploy from the window you already have open
          </TextReveal>
          <p className="mt-6 max-w-md text-pretty text-lg text-muted-foreground leading-relaxed">
            Quayside takes a folder and gives you an address. It builds, checks, and rolls back on
            its own, and it never asks for a config file.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <div className="flex h-11 max-w-full items-center gap-2 rounded-lg border bg-card ps-4 pe-1 font-mono text-sm">
              <span aria-hidden="true" className="select-none text-primary">
                $
              </span>
              <code className="truncate">{INSTALL}</code>
              <CopyButton value={INSTALL} label="Copy install command" />
            </div>
            <Button asChild variant="ghost" size="lg" className="group h-11">
              <a href="#docs">
                Read the docs
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180"
                />
              </a>
            </Button>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground text-sm">
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>

        <Terminal title="~/projects/harbor" className="shadow-2xl shadow-black/20">
          <TerminalCommand>quay deploy</TerminalCommand>
          <TerminalOutput delay={0.6}>Found a Next.js app, 48 routes</TerminalOutput>
          <TerminalOutput delay={0.9}>
            <span className={done}>✔</span> Built in 11.2s
          </TerminalOutput>
          <TerminalOutput delay={0.5}>
            <span className={done}>✔</span> 214 checks passed
          </TerminalOutput>
          <TerminalOutput delay={0.7}>
            <span className={done}>✔</span> Live in 3 regions
          </TerminalOutput>
          <TerminalOutput delay={0.2} className="text-foreground">
            <span className="text-primary">{"https://harbor.example.com"}</span>
          </TerminalOutput>
          <TerminalCommand>quay rollback --to yesterday</TerminalCommand>
          <TerminalOutput delay={0.8}>
            <span className={done}>✔</span> Back on version 41, nothing was dropped
          </TerminalOutput>
        </Terminal>
      </div>
    </section>
  );
}
