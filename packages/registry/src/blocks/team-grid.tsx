import type { CSSProperties } from "react";

const team = [
  {
    name: "Maya Lindqvist",
    role: "Product",
    note: "Keeps the brief to one page",
    hue: "var(--chart-1)",
  },
  { name: "Tomás Herrera", role: "Data", note: "Argues with averages", hue: "var(--chart-4)" },
  {
    name: "Ines Okafor",
    role: "Engineering",
    note: "Owns every read-only key",
    hue: "var(--chart-2)",
  },
  {
    name: "Jonas Weil",
    role: "Founder",
    note: "Answers the Monday replies",
    hue: "var(--chart-3)",
  },
  {
    name: "Priya Raman",
    role: "Operations",
    note: "Runs on lists and good coffee",
    hue: "var(--chart-5)",
  },
  {
    name: "Daniel Osei",
    role: "Design",
    note: "Removes things for a living",
    hue: "var(--chart-1)",
  },
  {
    name: "Hana Kobayashi",
    role: "Research",
    note: "Asks one more question",
    hue: "var(--chart-2)",
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

/** The team on one ruled grid, with an open seat at the end. */
export default function TeamGrid() {
  return (
    <section aria-labelledby="team-title" className="bg-background py-20 text-foreground sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2
            id="team-title"
            className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl"
          >
            Seven people who read before they write
          </h2>
          <p className="max-w-md text-muted-foreground leading-relaxed lg:justify-self-end">
            We are small on purpose. Everyone here answers customers, and everyone has shipped
            something you can use today.
          </p>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {team.map((person) => (
            <li key={person.name} className="group bg-background p-3">
              <div
                aria-hidden="true"
                style={{ "--hue": person.hue } as CSSProperties}
                className="relative aspect-[5/4] overflow-hidden rounded-xl bg-[linear-gradient(160deg,color-mix(in_oklab,var(--hue)_55%,var(--card)),color-mix(in_oklab,var(--hue)_14%,var(--card))_75%)]"
              >
                <span className="-bottom-[0.16em] absolute start-2 select-none font-semibold text-[color-mix(in_oklab,var(--hue)_35%,var(--foreground))] text-[8.5rem] leading-none tracking-[-0.09em] opacity-25 transition-opacity duration-300 group-hover:opacity-60">
                  {initials(person.name)}
                </span>
              </div>
              <div className="px-2 pt-4 pb-2">
                <h3 className="font-medium">{person.name}</h3>
                <p className="text-muted-foreground text-sm">{person.role}</p>
                <p className="mt-3 text-sm">{person.note}</p>
              </div>
            </li>
          ))}
          <li className="flex flex-col justify-between bg-background p-5">
            <p className="text-balance font-medium text-lg leading-snug tracking-tight">
              This seat is for an engineer who likes writing.
            </p>
            <a
              href="#careers"
              className="mt-8 w-fit rounded-sm font-medium text-sm underline decoration-primary decoration-2 underline-offset-[6px] outline-none transition-[text-decoration-color] hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              See the role
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
