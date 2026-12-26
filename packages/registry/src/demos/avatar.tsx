"use client";

import { AppLogo } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";

import { people } from "./photos";
import { Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

const { maya, daniel, amara, sofia, noah, priya, lucas } = people;

const attendees = [
  { person: maya, note: "Hosting", variant: "success", status: "Online" },
  { person: amara, note: "Joining from Lagos", variant: "success", status: "Online" },
  { person: noah, note: "Ten minutes late", variant: "warning", status: "Away" },
] as const;

function AvatarDemo() {
  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="flex items-center justify-between gap-4 p-5">
        <div>
          <p className="font-semibold">Design review</p>
          <p className="mt-0.5 text-muted-foreground text-sm">Thursday, 14:00 to 14:45</p>
        </div>
        <AvatarGroup max={3} total={9} aria-label="9 people going">
          {[sofia, daniel, priya, lucas].map((person) => (
            <Avatar key={person.name}>
              <AvatarImage src={person.avatar} alt={person.name} />
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
      </div>
      <ul className="border-t">
        {attendees.map(({ person, note, variant, status }) => (
          <li key={person.name} className="flex items-center gap-3 px-5 py-3 not-last:border-b">
            <Avatar size="lg">
              <AvatarImage src={person.avatar} alt="" />
              <AvatarFallback>{person.initials}</AvatarFallback>
              <AvatarBadge variant={variant} aria-label={status} />
            </Avatar>
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">{person.name}</p>
              <p className="truncate text-muted-foreground">{note}</p>
            </div>
          </li>
        ))}
        {/* No picture: the initials stand in for it. */}
        <li className="flex items-center gap-3 px-5 py-3">
          <Avatar size="lg" aria-hidden="true">
            <AvatarFallback>TB</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium">Tom Becker</p>
            <p className="truncate text-muted-foreground">Has not answered yet</p>
          </div>
        </li>
      </ul>
    </div>
  );
}

function AvatarSizesDemo() {
  return (
    <Specimens>
      <Specimen name="sm" className="basis-28">
        <Avatar size="sm" role="img" aria-label={maya.name}>
          <AvatarImage src={maya.avatar} alt="" />
          <AvatarFallback>{maya.initials}</AvatarFallback>
        </Avatar>
      </Specimen>
      <Specimen name="default" className="basis-28">
        <Avatar role="img" aria-label={maya.name}>
          <AvatarImage src={maya.avatar} alt="" />
          <AvatarFallback>{maya.initials}</AvatarFallback>
        </Avatar>
      </Specimen>
      <Specimen name="lg" className="basis-28">
        <Avatar size="lg" role="img" aria-label={maya.name}>
          <AvatarImage src={maya.avatar} alt="" />
          <AvatarFallback>{maya.initials}</AvatarFallback>
        </Avatar>
      </Specimen>
      <Specimen name="size-14" className="basis-28">
        <Avatar className="size-14 text-lg" role="img" aria-label={maya.name}>
          <AvatarImage src={maya.avatar} alt="" />
          <AvatarFallback>{maya.initials}</AvatarFallback>
        </Avatar>
      </Specimen>
      <Specimen name="a workspace" className="basis-28">
        <Avatar className="size-14">
          <AppLogo variant="tile" alt="This app" className="size-full" />
        </Avatar>
      </Specimen>
    </Specimens>
  );
}

const team = [maya, daniel, amara, sofia, noah, priya];

/** Direct children, because the group counts them. */
function faces(list: typeof team) {
  return list.map((person) => (
    <Avatar key={person.name} role="img" aria-label={person.name}>
      <AvatarImage src={person.avatar} alt="" />
      <AvatarFallback>{person.initials}</AvatarFallback>
    </Avatar>
  ));
}

function AvatarGroupDemo() {
  return (
    <ul className={cn(panel, "max-w-md divide-y text-sm")}>
      <li className="flex items-center justify-between gap-4 px-5 py-4">
        <span>
          <span className="block font-medium">Maintainers</span>
          <span className="text-muted-foreground">Can merge</span>
        </span>
        <AvatarGroup aria-label="Maintainers">{faces(team.slice(0, 4))}</AvatarGroup>
      </li>
      <li className="flex items-center justify-between gap-4 px-5 py-4">
        <span>
          <span className="block font-medium">Reviewers</span>
          <span className="text-muted-foreground">Asked this week</span>
        </span>
        <AvatarGroup max={3} aria-label="Reviewers">
          {faces(team)}
        </AvatarGroup>
      </li>
      <li className="flex items-center justify-between gap-4 px-5 py-4">
        <span>
          <span className="block font-medium">Contributors</span>
          <span className="text-muted-foreground">Since version 1</span>
        </span>
        <AvatarGroup size="lg" max={4} total={128} aria-label="Contributors">
          {faces(team)}
        </AvatarGroup>
      </li>
    </ul>
  );
}

const presence = [
  { person: maya, status: "Online", variant: "success" },
  { person: daniel, status: "Away", variant: "warning" },
  { person: amara, status: "Do not disturb", variant: "destructive" },
  { person: lucas, status: "Offline", variant: "secondary" },
] as const;

function AvatarBadgeDemo() {
  return (
    <Specimens>
      {presence.map(({ person, status, variant }) => (
        <Specimen key={person.name} name={status.toLowerCase()} className="basis-28">
          {/* Not a single image: the badge has a name of its own to announce. */}
          <Avatar size="lg">
            <AvatarImage src={person.avatar} alt={person.name} />
            <AvatarFallback>
              <span aria-hidden="true">{person.initials}</span>
              <span className="sr-only">{person.name}</span>
            </AvatarFallback>
            <AvatarBadge variant={variant} aria-label={status} />
          </Avatar>
        </Specimen>
      ))}
      <Specimen name="verified" className="basis-28">
        <Avatar size="lg">
          <AvatarImage src={sofia.avatar} alt={sofia.name} />
          <AvatarFallback>{sofia.initials}</AvatarFallback>
          <AvatarBadge aria-label="Verified">
            <HugeiconsIcon icon={Tick02Icon} strokeWidth={3} aria-hidden="true" />
          </AvatarBadge>
        </Avatar>
      </Specimen>
    </Specimens>
  );
}

const demos: DemoMap = {
  avatar: AvatarDemo,
  "avatar-sizes": AvatarSizesDemo,
  "avatar-group": AvatarGroupDemo,
  "avatar-badge": AvatarBadgeDemo,
};

export default demos;
