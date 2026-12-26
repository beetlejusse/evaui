"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { DatePicker, type DateRange, DateRangePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";

import { people } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const dayName = new Intl.DateTimeFormat("en-US", { weekday: "long" });

function DatePickerDemo() {
  const [date, setDate] = React.useState<Date | null>(null);

  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="p-5">
        <Badge variant="info">In review</Badge>
        <p className="mt-3 font-semibold text-lg leading-tight">Rewrite the welcome email</p>
        <p className="mt-1.5 text-pretty text-muted-foreground text-sm">
          Half as long, one link, and it should sound like a person wrote it.
        </p>
      </div>
      <dl className="grid grid-cols-[6rem_1fr] items-center gap-y-3 border-t p-5 text-sm">
        <dt className="text-muted-foreground">Assignee</dt>
        <dd className="flex items-center gap-2 font-medium">
          <img
            src={people.sofia.avatar}
            alt=""
            width={24}
            height={24}
            className="size-6 rounded-full bg-muted object-cover"
          />
          {people.sofia.name}
        </dd>
        <dt>
          <Label
            id="date-picker-demo-due-label"
            htmlFor="date-picker-demo-due"
            className="font-normal text-muted-foreground"
          >
            Due date
          </Label>
        </dt>
        <dd>
          <DatePicker
            id="date-picker-demo-due"
            aria-labelledby="date-picker-demo-due-label date-picker-demo-due"
            aria-describedby="date-picker-demo-due-hint"
            value={date}
            onValueChange={setDate}
            placeholder="Pick a due date"
          />
        </dd>
        <dd id="date-picker-demo-due-hint" className="col-start-2 text-muted-foreground text-xs">
          {date ? `Due on a ${dayName.format(date)}. Pick it again to clear.` : "No due date yet"}
        </dd>
      </dl>
    </div>
  );
}

function nightsBetween(range: DateRange | null) {
  if (!range?.from || !range.to) return 0;
  return Math.round((range.to.getTime() - range.from.getTime()) / 86_400_000);
}

function DatePickerRangeDemo() {
  const [stay, setStay] = React.useState<DateRange | null>({
    from: new Date(2027, 1, 11),
    to: new Date(2027, 1, 16),
  });
  const nights = nightsBetween(stay);

  return (
    <div className={cn(panel, "grid gap-2 max-w-md p-6")}>
      <Label
        id="date-picker-demo-stay-label"
        htmlFor="date-picker-demo-stay"
        className="text-muted-foreground"
      >
        Stay
      </Label>
      <DateRangePicker
        id="date-picker-demo-stay"
        aria-labelledby="date-picker-demo-stay-label date-picker-demo-stay"
        value={stay}
        onValueChange={setStay}
        placeholder="Check-in – Check-out"
      />
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {nights > 0 ? `${nights} ${nights === 1 ? "night" : "nights"}` : "Choose both dates."}
      </p>
    </div>
  );
}

const weekdayDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function DatePickerConstraintsDemo() {
  return (
    <div className={cn(panel, "grid gap-4 max-w-sm p-6")}>
      <div className="grid gap-2">
        <Label id="date-picker-demo-birth-label" htmlFor="date-picker-demo-birth">
          Date of birth
        </Label>
        <DatePicker
          id="date-picker-demo-birth"
          aria-labelledby="date-picker-demo-birth-label date-picker-demo-birth"
          defaultValue={new Date(1992, 5, 23)}
          calendarProps={{
            captionLayout: "dropdown",
            startMonth: new Date(1930, 0),
            disabled: { after: new Date() },
          }}
        />
      </div>
      <div className="grid gap-2">
        <Label id="date-picker-demo-delivery-label" htmlFor="date-picker-demo-delivery">
          Delivery day
        </Label>
        <DatePicker
          id="date-picker-demo-delivery"
          aria-labelledby="date-picker-demo-delivery-label date-picker-demo-delivery"
          placeholder="Weekdays only"
          formatDate={(date) => weekdayDate.format(date)}
          calendarProps={{ disabled: [{ before: new Date() }, { dayOfWeek: [0, 6] }] }}
        />
      </div>
    </div>
  );
}

function DatePickerFormDemo() {
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className={cn(panel, "flex flex-col gap-4 max-w-md p-6")}
      onSubmit={(event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        setSubmitted(JSON.stringify(data, null, 2));
      }}
    >
      <div className="grid gap-2">
        <Label id="date-picker-demo-start-label" htmlFor="date-picker-demo-start">
          Start date
        </Label>
        <DatePicker
          id="date-picker-demo-start"
          aria-labelledby="date-picker-demo-start-label date-picker-demo-start"
          name="start"
          defaultValue={new Date(2027, 0, 4)}
        />
      </div>
      <div className="grid gap-2">
        <Label id="date-picker-demo-leave-label" htmlFor="date-picker-demo-leave">
          Time off
        </Label>
        <DateRangePicker
          id="date-picker-demo-leave"
          aria-labelledby="date-picker-demo-leave-label date-picker-demo-leave"
          name="leave"
          defaultValue={{ from: new Date(2027, 2, 22), to: new Date(2027, 2, 26) }}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="reset" variant="ghost" onClick={() => setSubmitted(null)}>
          Reset
        </Button>
      </div>
      <div aria-live="polite" className="empty:-mt-4">
        {submitted ? (
          <pre className="whitespace-pre-wrap break-words rounded-md bg-muted p-3 font-mono text-xs">
            {submitted}
          </pre>
        ) : null}
      </div>
    </form>
  );
}

const demos: DemoMap = {
  "date-picker": DatePickerDemo,
  "date-picker-range": DatePickerRangeDemo,
  "date-picker-constraints": DatePickerConstraintsDemo,
  "date-picker-form": DatePickerFormDemo,
};

export default demos;
