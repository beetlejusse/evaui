"use client";

import { BalanceScale, BalanceWeight } from "@evaui/registry/ui/balance-scale";
import { DayArc } from "@evaui/registry/ui/day-arc";
import { SplitFlap } from "@evaui/registry/ui/split-flap";
import { StackingCard, StackingCards } from "@evaui/registry/ui/stacking-cards";
import { Zipper } from "@evaui/registry/ui/zipper";
import Link from "next/link";
import {
  type CSSProperties,
  type ReactNode,
  memo,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { ArrowUpRight } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * The components people have not seen before, one to a panel, each in a palette
 * of its own. The palettes are the library's theming at work: a panel sets a
 * handful of tokens on itself, and the component inside follows. The panels
 * pile up with the library's own StackingCards.
 */

const FLAPS = 8;

/** Reports once that an element is mostly in view. */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, seen] as const;
}

function Panel({
  name,
  title,
  body,
  tokens,
  children,
  className,
  ...props
}: {
  name: string;
  title: string;
  body: string;
  /** Design tokens this panel sets for itself. */
  tokens: Record<`--${string}`, string>;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const { style, ...rest } = props;
  return (
    <StackingCard
      {...rest}
      style={{ ...style, ...tokens } as CSSProperties}
      className={cn(
        "flex h-[min(82svh,46rem)] [content-visibility:auto] min-h-[31rem] flex-col justify-between overflow-hidden rounded-3xl border-0 bg-background p-6 text-foreground sm:p-9 lg:p-12",
        className
      )}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
        <h3 className="font-bold font-display text-4xl leading-[0.95] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
          {title}
        </h3>
        <p className="max-w-sm text-pretty text-base leading-relaxed lg:pt-2 lg:text-lg">{body}</p>
      </div>
      <div className="grid min-h-0 flex-1 place-items-center py-5">{children}</div>
      <Link
        href={`/components/${name}`}
        className="group/link inline-flex w-fit items-center gap-1.5 rounded-sm font-mono text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <span className="underline decoration-1 decoration-current/40 underline-offset-4 transition-[text-decoration-color] group-hover/link:decoration-current">
          ui/{name}.tsx
        </span>
        <ArrowUpRight className="size-4" />
      </Link>
    </StackingCard>
  );
}

function Board(props: { style?: CSSProperties }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [text, setText] = useState<string | null>(null);
  const id = useId();
  const shown = text ?? (seen ? "BOARDING" : "");
  return (
    <Panel
      {...props}
      name="split-flap"
      title="Split-flap"
      body="A station board for prices, gates and scores. Type, and only the letters that change turn over."
      tokens={{
        "--background": "oklch(0.85 0.17 90)",
        "--foreground": "oklch(0.2 0.03 80)",
        "--card": "oklch(0.21 0.012 80)",
        "--border": "oklch(0 0 0 / 0.5)",
      }}
    >
      <div ref={ref} className="@container w-full">
        <div className="flex justify-center">
          <SplitFlap
            value={shown}
            length={FLAPS}
            align="start"
            // Eight flaps and their gaps fill the panel, whatever its width.
            className="text-[min(11.7cqw,24svh)] text-[oklch(0.96_0.02_90)]"
          />
        </div>
        <div className="mt-7 flex justify-center">
          <label htmlFor={id} className="sr-only">
            Text for the board
          </label>
          <input
            id={id}
            type="text"
            maxLength={FLAPS}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="Type something"
            value={text ?? ""}
            onChange={(event) => setText(event.target.value.toUpperCase())}
            className="h-12 w-60 rounded-full border-2 border-foreground bg-transparent px-5 text-center font-medium text-base text-foreground outline-hidden placeholder:text-foreground/70 focus-visible:bg-foreground focus-visible:text-background focus-visible:placeholder:text-background/70"
          />
        </div>
      </div>
    </Panel>
  );
}

/** Sky behind the panel through the day: minutes since midnight, then lightness, chroma, hue. */
const SKY: readonly (readonly [at: number, l: number, c: number, h: number])[] = [
  [0, 0.2, 0.05, 275],
  [300, 0.24, 0.07, 285],
  [380, 0.74, 0.1, 45],
  // Warm and cool meet in a near grey, or the blend between them turns green.
  [455, 0.8, 0.012, 45],
  [460, 0.8, 0.012, 225],
  [540, 0.84, 0.07, 225],
  [780, 0.86, 0.08, 230],
  [940, 0.85, 0.012, 230],
  [945, 0.85, 0.012, 75],
  [1020, 0.84, 0.09, 75],
  [1110, 0.68, 0.15, 40],
  [1180, 0.36, 0.12, 320],
  [1300, 0.23, 0.07, 285],
  [1440, 0.2, 0.05, 275],
];

function sky(minutes: number) {
  const next = Math.max(
    1,
    SKY.findIndex(([at]) => at >= minutes)
  );
  const a = SKY[next - 1] ?? SKY[0]!;
  const b = SKY[next] ?? a;
  const t = b[0] === a[0] ? 0 : (minutes - a[0]) / (b[0] - a[0]);
  // Hues take the short way round the wheel.
  const turn = ((b[3] - a[3] + 540) % 360) - 180;
  const l = a[1] + (b[1] - a[1]) * t;
  const c = a[2] + (b[2] - a[2]) * t;
  return {
    color: `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${(a[3] + turn * t).toFixed(1)})`,
    light: l > 0.58,
  };
}

function Day(props: { style?: CSSProperties }) {
  const [time, setTime] = useState(17 * 60 + 30);
  const { color, light } = sky(time);
  return (
    <Panel
      {...props}
      name="day-arc"
      title="Day arc"
      body="A time picker you drag across the sky. The sun sinks into the sea, the moon comes up, and here the whole panel goes with it."
      tokens={{
        "--background": color,
        "--foreground": light ? "oklch(0.13 0.03 275)" : "oklch(0.98 0.01 275)",
      }}
    >
      <DayArc
        value={time}
        onValueChange={setTime}
        aria-label="Time of day"
        className="w-full max-w-[min(50rem,80svh)] rounded-3xl shadow-[0_2px_4px_rgb(0_0_0/0.2),0_40px_70px_-30px_rgb(0_0_0/0.65)]"
      />
    </Panel>
  );
}

const baggage = [
  { id: "schedule", label: "Their release schedule", weight: 3 },
  { id: "breaking", label: "A breaking change", weight: 3 },
  { id: "override", label: "Overriding their styles", weight: 2 },
] as const;

function Scale(props: { style?: CSSProperties }) {
  const [picked, setPicked] = useState<readonly string[]>(["schedule"]);
  const loaded = baggage.filter((item) => picked.includes(item.id));
  const total = loaded.reduce((sum, item) => sum + item.weight, 0);
  return (
    <Panel
      {...props}
      name="balance-scale"
      title="Balance scale"
      body="Two sides of a decision, weighed. Load up a package and see how one file you own compares."
      tokens={{
        "--background": "oklch(0.93 0.035 85)",
        "--foreground": "oklch(0.24 0.04 40)",
        "--muted-foreground": "oklch(0.44 0.05 45)",
        "--border": "oklch(0.24 0.04 40 / 0.25)",
        "--primary": "oklch(0.58 0.2 30)",
      }}
    >
      <div className="grid w-full max-w-5xl items-center justify-items-center gap-3 md:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] md:gap-10">
        <BalanceScale
          size="lg"
          // Gentle enough that each thing you add still shows.
          max={16}
          sensitivity={1.1}
          className="max-w-[min(30rem,max(23svh,60svh-16rem))] md:max-w-[min(38rem,60svh)]"
          left={{
            label: "Package",
            value: total,
            items: loaded.map((item) => (
              <BalanceWeight key={item.id} value={item.weight}>
                {item.weight}
              </BalanceWeight>
            )),
          }}
          right={{
            label: "Your file",
            value: 1,
            color: "oklch(0.5 0.11 160)",
            items: <BalanceWeight value={1}>1</BalanceWeight>,
          }}
        />
        <fieldset className="w-full max-w-xs min-w-0">
          <legend className="mb-2 font-medium text-sm md:mb-3">What comes with the package?</legend>
          <div className="flex flex-wrap gap-1.5 md:flex-col md:items-start md:gap-2">
            {baggage.map((item) => {
              const on = picked.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setPicked((all) =>
                      on ? all.filter((id) => id !== item.id) : [...all, item.id]
                    )
                  }
                  className={cn(
                    "h-9 rounded-full border-2 border-foreground px-3 sm:px-4 font-medium text-sm outline-hidden transition-[background-color,color,scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-96 sm:h-11 sm:text-base",
                    on ? "bg-foreground text-background" : "hover:bg-foreground/10"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </Panel>
  );
}

/** As many names as a phone, and a very narrow one, have room for around the open zipper. */
const ON_PHONE = 96;
const ON_SMALL_PHONE = 76;

/**
 * Everything in the bag. The lines wrap around the zipper, which still covers a
 * wedge on the right when it is open. Kept out of the drag, which only moves
 * the zipper.
 */
const Contents = memo(function Contents({
  names,
  inert,
}: { names: { name: string; title: string }[]; inert: boolean }) {
  return (
    <div className="h-full overflow-hidden ps-4 pt-5 sm:ps-8 lg:ps-10 lg:pt-[4%]">
      <div
        aria-hidden
        className="-mt-5 float-right h-[calc(100%+1.25rem)] w-[36%] [shape-outside:polygon(0_0,100%_0,100%_100%,0_100%,50%_50%)] lg:-mt-[4%] lg:h-[calc(100%+4%)] lg:w-[27%] lg:[shape-outside:polygon(0_0,100%_0,100%_100%,0_100%,70%_50%)]"
      />
      <ul
        aria-label="Every component"
        inert={inert}
        className="text-center font-display font-medium text-[min(0.75rem,1.6svh)] leading-[1.55] tracking-tight sm:text-sm lg:text-[min(1.3rem,2.4svh)]"
      >
        {names.map(({ name, title }, index) => (
          <li
            key={name}
            className={cn(
              "mx-1.5 inline-block sm:mx-2.5",
              index >= ON_PHONE && "max-sm:hidden",
              index >= ON_SMALL_PHONE && "max-[359px]:hidden"
            )}
          >
            <Link
              href={`/components/${name}`}
              className="rounded-sm opacity-75 outline-hidden transition-[color,opacity] duration-150 hover:text-primary hover:opacity-100 focus-visible:text-primary focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {title}
            </Link>
          </li>
        ))}
        <li className="mx-1.5 inline-block sm:hidden">
          <Link href="/components" className="rounded-sm underline underline-offset-4">
            See them all
          </Link>
        </li>
      </ul>
    </div>
  );
});

/** Past this, enough of the lining shows for its links to be usable. */
const OPEN_ENOUGH = 55;
const AJAR = 14;

function Bag({
  names,
  ...props
}: { names: { name: string; title: string }[]; style?: CSSProperties }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [zip, setZip] = useState<number | null>(null);
  // On arrival it tugs itself open a little, so there is something to pull at.
  const open = zip ?? (seen ? AJAR : 0);
  return (
    <StackingCard
      {...props}
      className="h-[min(82svh,46rem)] min-h-[31rem] overflow-hidden rounded-3xl border-0 bg-transparent [content-visibility:auto]"
    >
      <Zipper
        ref={ref}
        value={open}
        onValueChange={setZip}
        aria-label="Unzip the list of every component"
        className="h-full rounded-3xl border-0 [--zipper-scale:1.35] sm:[--zipper-scale:1.8] lg:[--zipper-scale:2.4] bg-[oklch(0.2_0.03_15)] text-[oklch(0.96_0.01_15)]"
        cover={
          <div className="flex h-full flex-col justify-between p-6 sm:p-9 lg:p-12">
            <h3 className="max-w-[12ch] self-end text-end font-bold font-display text-4xl leading-[0.95] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              The other {names.length} are in here
            </h3>
            <p className="self-end text-end font-medium text-base sm:text-lg">
              Pull the zipper all the way
            </p>
          </div>
        }
      >
        <Contents names={names} inert={open < OPEN_ENOUGH} />
      </Zipper>
    </StackingCard>
  );
}

export function OddOnes({ names }: { names: { name: string; title: string }[] }) {
  return (
    <StackingCards top={76} peek={10} scale={0.025} gap={28}>
      <Board />
      <Day />
      <Scale />
      <Bag names={names} />
    </StackingCards>
  );
}
