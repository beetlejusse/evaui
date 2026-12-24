import type { ReactNode } from "react";

/**
 * Cover art drawn from the theme's own colors, so it needs no image files and
 * follows light and dark. Replace any of them with a picture of the project.
 */
function Cover({ background, children }: { background: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="size-full"
      style={{ background }}
    >
      {children}
    </svg>
  );
}

const ink = "var(--foreground)";
const paper = "var(--background)";
const accent = "var(--primary)";

/** Outline of one 100 unit cell: four ways to turn a quarter circle, or a dot. */
function tile(kind: string, x: number, y: number) {
  const right = x + 100;
  const bottom = y + 100;
  if (kind === "a") return `M${x} ${y}H${right}A100 100 0 0 1 ${x} ${bottom}Z`;
  if (kind === "b") return `M${right} ${y}V${bottom}A100 100 0 0 1 ${x} ${y}Z`;
  if (kind === "c") return `M${right} ${bottom}H${x}A100 100 0 0 1 ${right} ${y}Z`;
  if (kind === "d") return `M${x} ${bottom}V${y}A100 100 0 0 1 ${right} ${bottom}Z`;
  return `M${x + 50} ${y + 14}a36 36 0 1 0 .1 0Z`;
}

/** Four columns by five rows, one letter per cell. */
const tiles = ["abcd", "cxab", "daxc", "bcda", "xabc"].flatMap((row, r) =>
  Array.from(row, (kind, c) => ({
    shape: tile(kind, c * 100, r * 100),
    dot: kind === "x",
    opacity: kind === "x" ? 1 : [1, 0.55, 0.28][(r * 2 + c) % 3],
  }))
);

export function ModulesCover() {
  return (
    <Cover background="color-mix(in oklab, var(--primary) 22%, var(--background))">
      {tiles.map(({ shape, dot, opacity }) => (
        <path key={shape} d={shape} fill={dot ? ink : accent} fillOpacity={opacity} />
      ))}
    </Cover>
  );
}

const rings = Array.from({ length: 9 }, (_, i) => ({ radius: 40 + i * 52, width: 30 - i * 2.8 }));

export function LedgerCover() {
  return (
    <Cover background={accent}>
      {rings.map(({ radius, width }) => (
        <circle
          key={radius}
          cx="400"
          cy="500"
          r={radius}
          fill="none"
          stroke={paper}
          strokeWidth={width}
        />
      ))}
    </Cover>
  );
}

export function RouteCover() {
  return (
    <Cover background={ink}>
      <g fill="none" stroke={paper} strokeOpacity="0.38">
        {[26, 70, 108, 138, 154].map((rx) => (
          <ellipse key={rx} cx="200" cy="270" rx={rx} ry="160" />
        ))}
        {[-120, -80, -40, 0, 40, 80, 120].map((dy) => {
          const half = Math.round(Math.sqrt(160 ** 2 - dy ** 2));
          return <path key={dy} d={`M${200 - half} ${270 + dy}H${200 + half}`} />;
        })}
        <circle cx="200" cy="270" r="160" strokeOpacity="0.9" />
      </g>
      <path
        d="M88 352Q130 130 318 208"
        fill="none"
        stroke={accent}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="88" cy="352" r="9" fill={accent} />
      <circle cx="318" cy="208" r="9" fill={accent} />
    </Cover>
  );
}

/** Vertical bands gathered at the waist, like a curtain tied in the middle. */
const bands = Array.from({ length: 13 }, (_, i) => {
  const gather = (x: number) => Math.round(200 + (x - 200) * 0.24);
  const [left, right] = [i * 32, i * 32 + 16];
  const edge = (x: number, from: number, to: number) =>
    `C${x} ${from < to ? 180 : 320} ${gather(x)} ${from < to ? 170 : 330} ${gather(x)} 250S${x} ${from < to ? 320 : 180} ${x} ${to}`;
  return {
    shape: `M${left} 0${edge(left, 0, 500)}H${right}${edge(right, 500, 0)}Z`,
    color: i === 4 ? accent : ink,
  };
});

export function SignalCover() {
  return (
    <Cover background="color-mix(in oklab, var(--foreground) 7%, var(--background))">
      {bands.map(({ shape, color }) => (
        <path key={shape} d={shape} fill={color} />
      ))}
    </Cover>
  );
}

const layers = [400, 354, 308, 262, 216, 170, 124];

export function StackCover() {
  return (
    <Cover background="color-mix(in oklab, var(--primary) 75%, black)">
      {layers.map((y, i) => (
        <path
          key={y}
          d={`M200 ${y - 80}L348 ${y}L200 ${y + 80}L52 ${y}Z`}
          fill={i === layers.length - 1 ? "white" : accent}
          fillOpacity={i === layers.length - 1 ? 1 : 0.35 + i * 0.1}
          stroke="white"
          strokeOpacity="0.55"
        />
      ))}
    </Cover>
  );
}
