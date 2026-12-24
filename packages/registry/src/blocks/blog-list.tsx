import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const featured = {
  title: "The average customer does not exist",
  summary:
    "Why we stopped putting means in the first paragraph, and the three questions we ask a number before it earns a sentence.",
  author: "Tomás Herrera",
  date: "Dec 9, 2026",
  iso: "2026-12-09",
  minutes: 8,
};

const posts = [
  {
    title: "Writing for people who skim",
    tag: "Craft",
    date: "Dec 2, 2026",
    iso: "2026-12-02",
    minutes: 5,
  },
  {
    title: "How we tell a trend from a Tuesday",
    tag: "Data",
    date: "Nov 18, 2026",
    iso: "2026-11-18",
    minutes: 11,
  },
  {
    title: "Read-only by default",
    tag: "Security",
    date: "Nov 4, 2026",
    iso: "2026-11-04",
    minutes: 4,
  },
  {
    title: "A year without a dashboard",
    tag: "Company",
    date: "Oct 21, 2026",
    iso: "2026-10-21",
    minutes: 6,
  },
];

const link =
  "outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50";

/** One featured article beside a ruled list of recent ones. */
export default function BlogList() {
  return (
    <section
      aria-labelledby="journal-title"
      className="bg-background py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-baseline justify-between gap-6 border-b pb-6">
          <h2 id="journal-title" className="font-semibold text-4xl tracking-tight sm:text-5xl">
            Journal
          </h2>
          <a
            href="#journal"
            className="rounded-sm text-muted-foreground text-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            All 42 articles
          </a>
        </div>

        <div className="mt-10 grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
          <article className="group relative">
            <svg
              viewBox="0 0 640 400"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              className="aspect-[16/10] w-full rounded-2xl border bg-card text-primary"
            >
              {Array.from({ length: 19 }, (_, i) => {
                const x = 50 + i * 30;
                const height = 250 * Math.exp(-(((i - 9) / 4.6) ** 2)) + 10;
                return (
                  <rect
                    key={x}
                    x={x - 9}
                    y={330 - height}
                    width="18"
                    height={height}
                    rx="3"
                    fill="currentColor"
                    opacity={i === 9 ? 0.12 : 0.28 + Math.abs(i - 9) * 0.07}
                  />
                );
              })}
              <path
                d="M320 46v284"
                stroke="var(--foreground)"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
              <path d="M40 330.5h560" stroke="var(--foreground)" strokeOpacity="0.3" />
            </svg>
            <h3 className="mt-6 text-balance font-semibold text-2xl tracking-tight sm:text-3xl">
              <a href="#featured" className={link}>
                {featured.title}
              </a>
            </h3>
            <p className="mt-3 max-w-prose text-pretty text-muted-foreground leading-relaxed">
              {featured.summary}
            </p>
            <p className="mt-4 text-muted-foreground text-sm">
              <span className="text-foreground">{featured.author}</span>
              {" · "}
              <time dateTime={featured.iso}>{featured.date}</time>
              {" · "}
              {featured.minutes} min
            </p>
          </article>

          <ul className="divide-y border-y lg:border-y-0">
            {posts.map((post) => (
              <li key={post.title} className="group relative py-7 lg:first:pt-0">
                <p className="text-muted-foreground text-sm">
                  {post.tag}
                  {" · "}
                  <time dateTime={post.iso}>{post.date}</time>
                  {" · "}
                  {post.minutes} min
                </p>
                <div className="mt-2 flex items-start justify-between gap-6">
                  <h3 className="text-balance font-medium text-xl tracking-tight">
                    <a href="#post" className={link}>
                      {post.title}
                    </a>
                  </h3>
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="mt-1 size-5 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-foreground rtl:rotate-180"
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
