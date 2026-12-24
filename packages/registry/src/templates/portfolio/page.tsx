import { LocalTime } from "@/components/portfolio/local-time";
import { WorkIndex } from "@/components/portfolio/work-index";
import { CopyButton } from "@/components/ui/copy-button";
import { Reveal } from "@/components/ui/reveal";
import { TextReveal } from "@/components/ui/text-reveal";

const EMAIL = "noa@example.com";

const sections = [
  { title: "Work", href: "#work" },
  { title: "About", href: "#about" },
  { title: "Contact", href: "#contact" },
];

const facts = [
  { label: "Now", value: "Lead designer on the Halverson design system" },
  { label: "Next", value: "Open for one project from February 2027" },
  { label: "Where", value: "Lisbon, working with teams anywhere" },
];

const history = [
  { years: "2022 to now", role: "Independent", place: "Lisbon" },
  { years: "2018 to 2022", role: "Principal designer", place: "Oakline" },
  { years: "2015 to 2018", role: "Interface designer", place: "Studio Ampersand" },
  { years: "2011 to 2015", role: "Type and print", place: "Werkplaats Noord" },
];

const textLink =
  "rounded-sm outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50";

export default function PortfolioPage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <a href="#top" className={`font-semibold tracking-tight ${textLink}`}>
            Noa Brandt
          </a>
          <nav aria-label="Main">
            <ul className="flex gap-6 text-muted-foreground text-sm">
              {sections.map((section) => (
                <li key={section.href}>
                  <a href={section.href} className={textLink}>
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl px-6">
        <section aria-labelledby="intro" className="pt-24 pb-20 sm:pt-36 sm:pb-28">
          <TextReveal
            as="h1"
            id="intro"
            trigger="mount"
            effect="mask"
            duration={1}
            stagger={0.08}
            className="max-w-6xl text-balance font-semibold text-[clamp(3.25rem,9.5vw,8.5rem)] leading-[0.92] tracking-[-0.055em]"
          >
            Quiet interfaces for loud problems
          </TextReveal>
          <dl className="mt-16 grid gap-6 border-t pt-6 sm:mt-24 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-muted-foreground text-sm">{fact.label}</dt>
                <dd className="mt-1 max-w-64 text-pretty">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="work" aria-labelledby="work-title" className="scroll-mt-24">
          <h2 id="work-title" className="sr-only">
            Selected work
          </h2>
          <WorkIndex />
        </section>

        <section
          id="about"
          aria-labelledby="about-title"
          className="grid scroll-mt-24 gap-x-16 gap-y-14 py-28 sm:py-40 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
        >
          <Reveal>
            <h2 id="about-title" className="text-muted-foreground text-sm">
              About
            </h2>
            <p className="mt-5 text-pretty font-medium text-2xl leading-snug tracking-tight sm:text-4xl sm:leading-[1.2]">
              I came to software from typesetting, and I still start with the words. Most products
              need fewer screens, clearer sentences, and one good table.
            </p>
            <p className="mt-6 max-w-xl text-muted-foreground leading-relaxed">
              I work with one team at a time, usually for three to six months, from the first sketch
              to the shipped component. I write the specifications myself, in code when that is
              shorter.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="border-t text-sm lg:mt-10">
              {history.map((item) => (
                <li key={item.years} className="grid grid-cols-[8rem_1fr] gap-4 border-b py-4">
                  <span className="text-muted-foreground tabular-nums">{item.years}</span>
                  <span>
                    {item.role}
                    <span className="block text-muted-foreground">{item.place}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="border-t py-20 sm:py-28">
          <h2 id="contact-title" className="text-muted-foreground text-sm">
            Contact
          </h2>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={`mailto:${EMAIL}`}
              className="rounded-sm bg-[linear-gradient(var(--primary),var(--primary))] bg-[length:0%_0.07em] bg-[position:0_96%] bg-no-repeat font-semibold text-[clamp(2rem,6.6vw,6rem)] leading-tight tracking-[-0.05em] outline-none transition-[background-size] duration-500 ease-out hover:bg-[length:100%_0.07em] focus-visible:bg-[length:100%_0.07em] focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {EMAIL}
            </a>
            <CopyButton value={EMAIL} label="Copy email address" variant="outline" size="lg" />
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-8 gap-y-2 px-6 pb-8 text-muted-foreground text-sm">
        <p>Noa Brandt, 2026</p>
        <p>
          <LocalTime zone="Europe/Lisbon" city="Lisbon" />
        </p>
      </footer>
    </div>
  );
}
