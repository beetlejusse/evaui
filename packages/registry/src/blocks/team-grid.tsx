import type { CSSProperties } from "react";

/** A portrait at the shape of its cell. These come from Unsplash; use your own. */
const portrait = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=640&h=512&fit=crop&crop=faces&q=80&auto=format`;

const team = [
  {
    name: "Maya Lindqvist",
    role: "Product",
    note: "Keeps the brief to one page",
    image: portrait("1534528741775-53994a69daeb"),
    hue: "var(--chart-1)",
  },
  {
    name: "Tomás Herrera",
    role: "Data",
    note: "Argues with averages",
    image: portrait("1527980965255-d3b416303d12"),
    hue: "var(--chart-4)",
  },
  {
    name: "Ines Okafor",
    role: "Engineering",
    note: "Owns every read-only key",
    image: portrait("1531123897727-8f129e1688ce"),
    hue: "var(--chart-2)",
  },
  {
    name: "Jonas Weil",
    role: "Founder",
    note: "Answers the Monday replies",
    image: portrait("1599566150163-29194dcaad36"),
    hue: "var(--chart-3)",
  },
  {
    name: "Priya Raman",
    role: "Operations",
    note: "Runs on lists and good coffee",
    image: portrait("1488426862026-3ee34a7d66df"),
    hue: "var(--chart-5)",
  },
  {
    name: "Daniel Osei",
    role: "Design",
    note: "Removes things for a living",
    image: portrait("1507003211169-0a1dd7228f2d"),
    hue: "var(--chart-1)",
  },
  {
    name: "Clara Novak",
    role: "Research",
    note: "Asks one more question",
    image: portrait("1580489944761-15a19d654956"),
    hue: "var(--chart-2)",
  },
];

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
                style={{ "--hue": person.hue } as CSSProperties}
                className="relative isolate aspect-[5/4] overflow-hidden rounded-xl bg-[linear-gradient(160deg,color-mix(in_oklab,var(--hue)_70%,var(--card)),color-mix(in_oklab,var(--hue)_35%,var(--card)))]"
              >
                {/* The light and dark of the photo in the color behind it, so seven photos read as one set. */}
                <img
                  src={person.image}
                  alt=""
                  width={640}
                  height={512}
                  loading="lazy"
                  className="size-full object-cover mix-blend-luminosity"
                />
                <img
                  src={person.image}
                  alt=""
                  width={640}
                  height={512}
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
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
