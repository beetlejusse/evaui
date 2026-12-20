import { RevealGroup } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";

const principles = [
  {
    title: "You own the code",
    body: "Components are copied into your repository as plain source files. Edit a class, change a variant, delete what you do not need.",
  },
  {
    title: "Accessible by default",
    body: "Interactive parts are built on Radix primitives and follow the WAI-ARIA patterns: keyboard support, focus management, and the right roles.",
  },
  {
    title: "Themed by tokens",
    body: "Every color and radius reads from CSS variables. Change a token once and the whole set follows, in light and dark mode.",
  },
  {
    title: "A CLI you already know",
    body: "Installs go through the shadcn CLI. Register the @evaui namespace once and dependencies resolve on their own.",
  },
  {
    title: "No runtime, no lock-in",
    body: "Nothing from EvaUI is added to your package.json on our behalf or shipped to your users. Updates are opt-in copies.",
  },
  {
    title: "Motion where it helps",
    body: "Enter and exit animations come built in, stay out of the way, and stand still for people who prefer reduced motion.",
  },
];

/**
 * Why the library is built the way it is: six principles in a ruled grid, the
 * same hairline-and-mono language as the navigation bar.
 */
export function PrinciplesSection() {
  return (
    <section id="principles" className="relative w-full px-2 sm:px-3">
      <div className="mx-auto max-w-7xl px-3 py-16 sm:px-5 md:py-24">
        <div className="mb-12 max-w-2xl">
          <span className="mb-4 inline-flex items-center gap-3 font-medium text-brand-text text-xs uppercase tracking-[0.3em]">
            <span className="h-px w-8 bg-brand" />
            Principles / 01
          </span>
          <SplitHeading
            as="h2"
            className="font-semibold text-4xl leading-[1.02] tracking-[-0.015em] sm:text-5xl md:text-6xl"
            segments={[
              { text: "It behaves like your own code." },
              { break: true },
              { text: "Because it is.", accent: true },
            ]}
          />
        </div>

        <RevealGroup
          stagger={0.06}
          className="grid overflow-hidden rounded-2xl border border-border sm:grid-cols-2 lg:grid-cols-3"
        >
          {principles.map((principle, index) => (
            <div
              key={principle.title}
              // Not interactive, so no hover treatment: a hover cue would suggest a link.
              className="-mb-px -me-px relative border-border border-e border-b p-7 sm:p-8"
            >
              <span
                aria-hidden
                className="font-mono text-muted-foreground/60 text-xs tabular-nums tracking-[0.14em]"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 font-display font-semibold text-xl tracking-tight">
                {principle.title}
              </h3>
              <p className="mt-3 text-pretty text-muted-foreground text-sm leading-relaxed">
                {principle.body}
              </p>
            </div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
