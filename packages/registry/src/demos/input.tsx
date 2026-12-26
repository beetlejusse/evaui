"use client";

import { cn } from "@/lib/utils";
import { Mail01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { people } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

const directory = [
  { person: people.maya, team: "Design" },
  { person: people.daniel, team: "Engineering" },
  { person: people.amara, team: "Research" },
  { person: people.noah, team: "Engineering" },
];

function InputDemo() {
  const [query, setQuery] = React.useState("");
  const matches = directory.filter(({ person, team }) =>
    `${person.name} ${team}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className={cn(panel, "max-w-md p-4")}>
      <Label htmlFor="input-demo-search" className="sr-only">
        Search people
      </Label>
      <Input
        id="input-demo-search"
        type="search"
        autoComplete="off"
        spellCheck={false}
        placeholder="Search by name or team, try “eng”"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className="mt-3 h-56 content-start text-sm">
        {matches.map(({ person, team }) => (
          <li key={person.name} className="flex h-14 items-center gap-3 px-1">
            <img
              src={person.avatar}
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-full bg-muted object-cover"
            />
            <span className="min-w-0 flex-1 truncate font-medium">{person.name}</span>
            <span className="text-muted-foreground">{team}</span>
          </li>
        ))}
        {matches.length === 0 ? (
          <li className="grid h-full place-items-center text-muted-foreground">
            Nobody matches “{query}”
          </li>
        ) : null}
      </ul>
    </div>
  );
}

function InputTypesDemo() {
  return (
    <div className={cn(panel, "grid gap-4 max-w-sm p-6")}>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-password">Password</Label>
        <Input
          id="input-demo-password"
          type="password"
          name="password"
          autoComplete="current-password"
          defaultValue="correct-horse"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-file">Avatar</Label>
        <Input id="input-demo-file" type="file" accept="image/*" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-date">Start date</Label>
        <Input id="input-demo-date" type="date" />
      </div>
    </div>
  );
}

function InputStatesDemo() {
  return (
    <div className={cn(panel, "grid gap-4 max-w-sm p-6")}>
      <Input placeholder="Disabled" disabled aria-label="Disabled input" />
      <Input defaultValue="Read only" readOnly aria-label="Read-only input" />
      <div className="grid gap-2">
        <Input
          id="input-demo-invalid"
          type="email"
          defaultValue="ada@evaui"
          spellCheck={false}
          aria-invalid="true"
          aria-describedby="input-demo-invalid-message"
          aria-label="Email"
        />
        <p id="input-demo-invalid-message" className="text-destructive text-sm">
          Enter a complete email address.
        </p>
      </div>
    </div>
  );
}

function InputWithIconDemo() {
  return (
    <div className={cn(panel, "grid gap-4 max-w-sm p-6")}>
      <div className="relative">
        <HugeiconsIcon
          icon={Search01Icon}
          strokeWidth={2}
          aria-hidden="true"
          className="-translate-y-1/2 pointer-events-none absolute start-3 top-1/2 size-4 text-muted-foreground"
        />
        <Input
          type="search"
          name="q"
          autoComplete="off"
          placeholder="Search components…"
          aria-label="Search components"
          className="ps-9"
        />
      </div>
      <form className="flex gap-2" onSubmit={(event) => event.preventDefault()}>
        <div className="relative min-w-0 flex-1">
          <HugeiconsIcon
            icon={Mail01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="-translate-y-1/2 pointer-events-none absolute start-3 top-1/2 size-4 text-muted-foreground"
          />
          <Input
            type="email"
            name="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="you@company.com"
            aria-label="Email"
            className="ps-9"
          />
        </div>
        <Button type="submit">Subscribe</Button>
      </form>
    </div>
  );
}

const demos: DemoMap = {
  input: InputDemo,
  "input-types": InputTypesDemo,
  "input-states": InputStatesDemo,
  "input-with-icon": InputWithIconDemo,
};

export default demos;
