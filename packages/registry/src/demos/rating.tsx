"use client";

import { cn } from "@/lib/utils";
import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Rating } from "@/components/ui/rating";
import { Textarea } from "@/components/ui/textarea";

import { people, photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const captions = ["Not rated yet", "Poor", "Fair", "Good", "Very good", "Excellent"];

function RatingDemo() {
  const [value, setValue] = React.useState(4);

  return (
    <div className={cn(panel, "max-w-sm overflow-hidden")}>
      <img
        src={photo(scenes.balloons, 384, 176)}
        alt="Hot air balloons over a valley at sunrise"
        width={384}
        height={176}
        className="h-44 w-full bg-muted object-cover"
      />
      <div className="grid justify-items-center p-6 text-center">
        <p id="rating-demo-label" className="font-semibold text-lg tracking-tight">
          How was the sunrise flight?
        </p>
        <Rating
          value={value}
          onValueChange={setValue}
          aria-labelledby="rating-demo-label"
          className="mt-4 [&_svg]:size-8"
        />
        <p className="mt-3 text-muted-foreground text-sm" aria-live="polite">
          {captions[value]}
        </p>
      </div>
    </div>
  );
}

function RatingHalfDemo() {
  const [value, setValue] = React.useState(3.5);

  return (
    <div className={cn(panel, "flex flex-col items-center gap-2 max-w-xs p-6")}>
      <p className="mb-1 font-semibold">Was this page clear?</p>
      <Rating
        value={value}
        onValueChange={setValue}
        allowHalf
        allowClear
        size="lg"
        aria-label="Documentation quality"
      />
      <p className="text-muted-foreground text-sm tabular-nums" aria-live="polite">
        {value > 0 ? `${value} out of 5` : "No rating. Pick a star to rate."}
      </p>
    </div>
  );
}

const reviews = [
  {
    person: people.jonas,
    rating: 5,
    text: "Slept above the clouds. Bring earplugs for the dormitory.",
  },
  {
    person: people.elena,
    rating: 4,
    text: "The soup was better than the view, and the view was good.",
  },
];

function RatingReadOnlyDemo() {
  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="flex items-center gap-4 border-b p-5">
        <span className="font-semibold text-4xl tabular-nums tracking-tight">4.3</span>
        <div className="grid gap-1">
          <Rating value={4.3} readOnly size="lg" />
          <span className="text-muted-foreground text-sm">Storlia Hut, 128 nights rated</span>
        </div>
      </div>
      <ul className="divide-y">
        {reviews.map(({ person, rating, text }) => (
          <li key={person.name} className="flex gap-3 p-5">
            <img
              src={person.avatar}
              alt=""
              width={36}
              height={36}
              className="size-9 shrink-0 rounded-full bg-muted object-cover"
            />
            <div className="min-w-0 flex-1 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-medium">{person.name}</span>
                <Rating value={rating} readOnly size="sm" />
              </div>
              <p className="mt-1 text-pretty text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RatingFormDemo() {
  const [result, setResult] = React.useState<{ ok: boolean; text: string } | null>(null);
  const ratingRef = React.useRef<HTMLDivElement>(null);

  return (
    <form
      className={cn(panel, "flex flex-col gap-4 max-w-md p-6")}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const score = Number(data.get("score"));
        if (score > 0) {
          setResult({ ok: true, text: `Thanks. You sent ${score} of 5 hearts.` });
          return;
        }
        setResult({ ok: false, text: "Pick at least one heart before sending." });
        ratingRef.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus();
      }}
      onReset={() => setResult(null)}
    >
      <div className="grid gap-2">
        <span id="rating-demo-form-label" className="font-medium text-sm">
          How much did you enjoy the workshop?
        </span>
        <Rating
          ref={ratingRef}
          name="score"
          allowClear
          icon={<HugeiconsIcon icon={FavouriteIcon} strokeWidth={1.5} />}
          aria-labelledby="rating-demo-form-label"
          aria-invalid={result?.ok === false ? true : undefined}
          aria-describedby="rating-demo-form-message"
          getItemLabel={(value) => (value === 1 ? "1 heart" : `${value} hearts`)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="rating-demo-form-comment">
          Anything we should change?
          <span className="font-normal text-muted-foreground">Optional</span>
        </Label>
        <Textarea
          id="rating-demo-form-comment"
          name="comment"
          placeholder="More hands-on exercises, a longer break…"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          Send feedback
        </Button>
        <Button type="reset" size="sm" variant="ghost">
          Reset
        </Button>
      </div>
      <p
        id="rating-demo-form-message"
        aria-live="polite"
        className={cn(
          "text-sm empty:-mt-4",
          result?.ok === false ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {result?.text}
      </p>
    </form>
  );
}

const demos: DemoMap = {
  rating: RatingDemo,
  "rating-half": RatingHalfDemo,
  "rating-read-only": RatingReadOnlyDemo,
  "rating-form": RatingFormDemo,
};

export default demos;
