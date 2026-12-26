"use client";

import { type Person, people, photo, scenes } from "@evaui/registry/demos/photos";
import { Marquee } from "@evaui/registry/ui/marquee";
import { MotionToggle } from "@evaui/registry/ui/motion-toggle";
import { type ReactNode, useState } from "react";

import { Star } from "@/components/icons";

/*
 * Marquee demos. A marquee's intrinsic width is its whole (very long) track,
 * so each demo pins itself to the stage with `w-full min-w-0` instead of
 * letting the centered flex stage size it from that content.
 */

const principles = [
  "Copy, don’t depend",
  "Yours to edit",
  "Accessible by default",
  "Themeable to the token",
  "Motion-native",
  "Zero lock-in",
  "Radix under the hood",
  "Tailwind v4",
  "MIT licensed",
];

const words = principles.map((label) => <span key={label}>{label}</span>);

const star = <Star className="size-4 shrink-0 fill-primary text-primary" />;

/** Everything that moves for more than five seconds needs a way to stop it. */
function Frame({ children }: { children: (paused: boolean) => ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-7">
      {children(paused)}
      <MotionToggle paused={paused} onPausedChange={setPaused} label="marquee" />
    </div>
  );
}

const shots = [
  { id: scenes.surfAerial, width: 280 },
  { id: scenes.tealPeak, width: 168 },
  { id: scenes.canyonRoad, width: 320 },
  { id: scenes.poppies, width: 208 },
  { id: scenes.goldenGate, width: 296 },
  { id: scenes.fogForest, width: 168 },
  { id: scenes.balloons, width: 280 },
  { id: scenes.stoneware, width: 208 },
];

export function MarqueeDemo() {
  return (
    <Frame>
      {(paused) => (
        <>
          <Marquee paused={paused} duration={70} gap="1rem" className="w-full">
            {shots.map(({ id, width }) => (
              <img
                key={id}
                src={photo(id, width, 208)}
                alt=""
                width={width}
                height={208}
                className="h-52 w-auto rounded-xl object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
              />
            ))}
          </Marquee>
          <Marquee
            reverse
            paused={paused}
            duration={65}
            separator={star}
            className="w-full font-display font-semibold text-2xl text-foreground/80 tracking-tight"
          >
            {words}
          </Marquee>
        </>
      )}
    </Frame>
  );
}

export function MarqueeRowsDemo() {
  return (
    <Frame>
      {(paused) => (
        <div className="w-full min-w-0 space-y-4 font-display font-semibold text-2xl text-foreground/80 tracking-tight">
          <Marquee paused={paused} separator={star}>
            {words}
          </Marquee>
          <Marquee reverse paused={paused} duration={65} separator={star}>
            {words}
          </Marquee>
        </div>
      )}
    </Frame>
  );
}

const updates = [
  { person: people.maya, text: "Moved the ferry times to the top of the page.", day: "Monday" },
  { person: people.daniel, text: "Cut the first load from 2.1 to 0.9 seconds.", day: "Tuesday" },
  { person: people.sofia, text: "Rewrote every error to say what to do next.", day: "Tuesday" },
  { person: people.noah, text: "Drew forty icons and threw away thirty-one.", day: "Wednesday" },
  { person: people.priya, text: "Made the calendar work without a mouse.", day: "Thursday" },
  { person: people.jonas, text: "Deleted 4,000 lines that nobody will miss.", day: "Friday" },
];

function UpdateCard({ person, text, day }: { person: Person; text: string; day: string }) {
  return (
    <article className="flex w-72 flex-col justify-between gap-5 rounded-xl border bg-card p-5 text-left text-card-foreground">
      <p className="text-pretty font-medium leading-snug">{text}</p>
      <div className="flex items-center gap-2.5 text-sm">
        <img
          src={person.avatar}
          alt=""
          width={28}
          height={28}
          className="size-7 rounded-full bg-muted object-cover"
        />
        <span>{person.name}</span>
        <span className="ms-auto text-muted-foreground">{day}</span>
      </div>
    </article>
  );
}

export function MarqueeCardsDemo() {
  return (
    <Frame>
      {(paused) => (
        <Marquee pauseOnHover paused={paused} duration={45} gap="1rem" className="w-full">
          {updates.map((update) => (
            <UpdateCard key={update.text} {...update} />
          ))}
        </Marquee>
      )}
    </Frame>
  );
}

export function MarqueeVerticalDemo() {
  const cards = updates.map((update) => <UpdateCard key={update.text} {...update} />);

  return (
    <Frame>
      {(paused) => (
        <div className="flex justify-center gap-4">
          <Marquee vertical paused={paused} duration={36} gap="1rem" className="h-80">
            {cards}
          </Marquee>
          <Marquee
            vertical
            reverse
            paused={paused}
            duration={36}
            gap="1rem"
            className="hidden h-80 @2xl:flex"
          >
            {cards}
          </Marquee>
        </div>
      )}
    </Frame>
  );
}
