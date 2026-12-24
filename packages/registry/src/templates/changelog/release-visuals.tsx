import type { ReactNode } from "react";

/** A titled frame around a drawing. The title is all a screen reader needs. */
function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-2xl border bg-card">
      {children}
      <figcaption className="border-t px-5 py-3 text-muted-foreground text-sm">
        {caption}
      </figcaption>
    </figure>
  );
}

const before = [38, 41, 36, 40, 39, 42, 37, 41];
const after = [58, 66, 71, 69, 76, 78];

/** Daily sign-ups, with a flag on the day that explains the change. */
export function CauseVisual() {
  const points = [...before, ...after].map((value, i) => ({
    x: 40 + i * 40,
    y: 240 - value * 2.2,
  }));
  const line = points.map(({ x, y }) => `${x} ${y}`).join("L");
  const change = 40 + (before.length - 1) * 40 + 20;
  return (
    <Figure caption="The step in sign-ups, matched to the day the new pricing page went live.">
      <svg viewBox="0 0 600 240" aria-hidden="true" className="w-full text-foreground">
        <rect
          x={change}
          y="0"
          width={600 - change}
          height="240"
          fill="var(--primary)"
          fillOpacity="0.07"
        />
        <path
          d={`M${change} 0V240`}
          stroke="var(--primary)"
          strokeDasharray="3 5"
          strokeWidth="1.5"
        />
        <path
          d={`M${line}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {points.map(({ x, y }) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r="4"
            fill={x > change ? "var(--primary)" : "currentColor"}
          />
        ))}
        <g transform={`translate(${change + 12} 34)`}>
          <text fill="currentColor" fontSize="15" fontWeight="600">
            New pricing page
          </text>
          <text y="21" fill="var(--muted-foreground)" fontSize="13">
            Likely cause, 94% sure
          </text>
        </g>
      </svg>
    </Figure>
  );
}

const cities = [
  { name: "Osaka", hour: 23 },
  { name: "Lisbon", hour: 8 },
  { name: "New York", hour: 13 },
];

/** One day in UTC, with the moment it is eight in the morning in each city. */
export function ScheduleVisual() {
  return (
    <Figure caption="Eight in the morning, three times a day.">
      <div aria-hidden="true" className="space-y-4 px-5 py-8 sm:px-8">
        {cities.map((city) => (
          <div key={city.name} className="grid grid-cols-[5rem_1fr] items-center gap-4">
            <span className="text-sm">{city.name}</span>
            <span className="relative flex h-9 items-center justify-between rounded-lg bg-muted px-2">
              {Array.from({ length: 24 }, (_, hour) => `${city.name}-${hour}`).map((tick) => (
                <span key={tick} className="h-2 w-px bg-foreground/20" />
              ))}
              <span
                style={{ insetInlineStart: `calc((100% - 3.5rem) * ${city.hour / 24})` }}
                className="absolute inset-y-1 grid w-14 place-items-center rounded-md bg-primary font-medium text-primary-foreground text-xs tabular-nums"
              >
                08:00
              </span>
            </span>
          </div>
        ))}
      </div>
    </Figure>
  );
}

const noise = [0, 9, -6, 12, -10, 5, 14, -8, 3, -13, 8, -4, 11, -7, 62, 6, -9, 10, -3, 7];

/** A metric inside its usual range, and the one day that left it. */
export function ThresholdVisual() {
  const points = noise.map((value, i) => ({ x: 20 + i * 29.5, y: 150 - value * 1.5 }));
  const outlier = points[noise.indexOf(62)] ?? { x: 0, y: 0 };
  return (
    <Figure caption="Nineteen days of noise stay out of the brief. One day makes it in.">
      <svg viewBox="0 0 600 220" aria-hidden="true" className="w-full text-foreground">
        <rect y="118" width="600" height="64" fill="currentColor" fillOpacity="0.06" />
        <path
          d="M0 118.5H600M0 181.5H600"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeDasharray="3 5"
        />
        <path
          d={`M${points.map(({ x, y }) => `${x} ${y}`).join("L")}`}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx={outlier.x} cy={outlier.y} r="12" fill="var(--primary)" fillOpacity="0.2" />
        <circle cx={outlier.x} cy={outlier.y} r="5" fill="var(--primary)" />
        <text x="14" y="110" fill="var(--muted-foreground)" fontSize="13">
          Usual range
        </text>
      </svg>
    </Figure>
  );
}
