import { BenchLamp } from "@/components/landing/bench-lamp";

/*
 * The cutting mat behind the hero: rulers counted out from the middle, two
 * guides for cutting at an angle, the marks of earlier cuts, and a pool of
 * light.
 */

const ACROSS = Array.from({ length: 25 }, (_, index) => index - 12);
const DOWN = Array.from({ length: 11 }, (_, index) => index + 1);

/** Where a knife has been: position, then the cut itself. */
const CUTS = [
  ["17%", "46%", "M0 0L74 19"],
  ["19%", "49%", "M0 0L58 9"],
  ["31%", "87%", "M0 0L41 -63"],
  ["69%", "74%", "M0 0L96 -21"],
  ["72%", "70%", "M0 0L33 -9"],
  ["80%", "12%", "M0 0L52 40"],
  ["8%", "57%", "M0 0L28 -46"],
  ["61%", "91%", "M0 0L64 6"],
] as const;

export function BenchMat() {
  return (
    <div aria-hidden="true" className="bench-mat absolute inset-0 select-none overflow-hidden">
      {[45, 60].map((angle) => (
        <div
          key={angle}
          className="absolute bottom-0 left-0 hidden h-px w-[200vmax] origin-bottom-left bg-(--mat-strong) lg:block"
          style={{ rotate: `${-angle}deg` }}
        >
          <span className="absolute bottom-1 left-52 font-mono text-(--mat-ink) text-[0.625rem] opacity-60">
            {angle}°
          </span>
        </div>
      ))}

      <svg className="absolute inset-0 hidden size-full lg:block" role="presentation">
        {CUTS.map(([x, y, d]) => (
          <svg key={d} x={x} y={y} className="overflow-visible" role="presentation">
            <path d={d} stroke="black" strokeOpacity="0.28" strokeWidth="1" />
            <path
              d={d}
              transform="translate(0.4 1)"
              stroke="white"
              strokeOpacity="0.3"
              strokeWidth="0.75"
            />
          </svg>
        ))}
      </svg>

      <BenchLamp />

      <div className="absolute inset-0 hidden font-mono text-(--mat-ink) text-[0.625rem] tabular-nums leading-none opacity-55 sm:block">
        <div className="mat-ruler-x absolute inset-x-0 bottom-0 h-3" />
        <div className="mat-ruler-y absolute inset-y-0 left-0 w-3" />
        <div className="mat-ruler-y -scale-x-100 absolute inset-y-0 right-0 w-3" />
        {ACROSS.map((mark) => (
          <span
            key={mark}
            className="absolute bottom-3.5 ms-1"
            style={{ left: `calc(50% + ${mark * 100}px)` }}
          >
            {Math.abs(mark)}
          </span>
        ))}
        {DOWN.map((mark) => (
          <span key={mark} className="absolute left-3.5 mt-1" style={{ top: `${mark * 100}px` }}>
            {mark}
          </span>
        ))}
        {DOWN.map((mark) => (
          <span key={mark} className="absolute right-3.5 mt-1" style={{ top: `${mark * 100}px` }}>
            {mark}
          </span>
        ))}
      </div>
    </div>
  );
}
