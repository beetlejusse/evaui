"use client";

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
import type { DemoMap } from "./types";

const { maya, daniel, amara, sofia, noah, priya, lucas } = people;

function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Avatar>
        <AvatarImage src={maya.avatar} alt={maya.name} />
        <AvatarFallback>{maya.initials}</AvatarFallback>
      </Avatar>
      {/* No picture: the initials stand in for it. */}
      <Avatar role="img" aria-label={daniel.name}>
        <AvatarFallback>{daniel.initials}</AvatarFallback>
      </Avatar>
      <div className="flex items-center gap-3">
        <Avatar size="lg" aria-hidden="true">
          <AvatarImage src={amara.avatar} alt="" />
          <AvatarFallback>{amara.initials}</AvatarFallback>
        </Avatar>
        <div className="text-sm">
          <p className="font-medium leading-tight">{amara.name}</p>
          <p className="text-muted-foreground">{amara.email}</p>
        </div>
      </div>
    </div>
  );
}

function AvatarSizesDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      <Avatar size="sm" role="img" aria-label={maya.name}>
        <AvatarImage src={maya.avatar} alt="" />
        <AvatarFallback>{maya.initials}</AvatarFallback>
      </Avatar>
      <Avatar role="img" aria-label={maya.name}>
        <AvatarImage src={maya.avatar} alt="" />
        <AvatarFallback>{maya.initials}</AvatarFallback>
      </Avatar>
      <Avatar size="lg" role="img" aria-label={maya.name}>
        <AvatarImage src={maya.avatar} alt="" />
        <AvatarFallback>{maya.initials}</AvatarFallback>
      </Avatar>
      <Avatar className="size-14 text-lg" role="img" aria-label={maya.name}>
        <AvatarImage src={maya.avatar} alt="" />
        <AvatarFallback>{maya.initials}</AvatarFallback>
      </Avatar>
      <Avatar size="lg" className="rounded-lg" role="img" aria-label="evaui">
        <AvatarFallback className="rounded-lg bg-primary text-primary-foreground">
          ev
        </AvatarFallback>
      </Avatar>
    </div>
  );
}

const team = [maya, daniel, amara, sofia, noah, priya];

function AvatarGroupDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <AvatarGroup aria-label="Maintainers">
        {team.slice(0, 4).map((person) => (
          <Avatar key={person.name} role="img" aria-label={person.name}>
            <AvatarImage src={person.avatar} alt="" />
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
      <AvatarGroup max={3} aria-label="Reviewers">
        {team.map((person) => (
          <Avatar key={person.name} role="img" aria-label={person.name}>
            <AvatarImage src={person.avatar} alt="" />
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
      <AvatarGroup size="lg" max={4} total={128} aria-label="Contributors">
        {team.map((person) => (
          <Avatar key={person.name} role="img" aria-label={person.name}>
            <AvatarImage src={person.avatar} alt="" />
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
    </div>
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
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-5">
        {presence.map(({ person, status, variant }) => (
          // Not a single image: the badge has a name of its own to announce.
          <Avatar key={person.name} size="lg">
            <AvatarImage src={person.avatar} alt={person.name} />
            <AvatarFallback>
              <span aria-hidden="true">{person.initials}</span>
              <span className="sr-only">{person.name}</span>
            </AvatarFallback>
            <AvatarBadge variant={variant} aria-label={status} />
          </Avatar>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Avatar size="lg" aria-hidden="true">
          <AvatarImage src={maya.avatar} alt="" />
          <AvatarFallback>{maya.initials}</AvatarFallback>
          <AvatarBadge>
            <HugeiconsIcon icon={Tick02Icon} strokeWidth={3} aria-hidden="true" />
          </AvatarBadge>
        </Avatar>
        <div className="text-sm">
          <p className="font-medium leading-tight">{maya.name}</p>
          <p className="text-muted-foreground">Verified maintainer</p>
        </div>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  avatar: AvatarDemo,
  "avatar-sizes": AvatarSizesDemo,
  "avatar-group": AvatarGroupDemo,
  "avatar-badge": AvatarBadgeDemo,
};

export default demos;
