"use client";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { ArrowDown01Icon, ArrowUp01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { people } from "./photos";
import type { DemoMap } from "./types";

function CardDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <AppLogo variant="tile" className="mb-3 size-11" />
        <CardTitle asChild>
          <h2>
            Sign in to <AppName fallback="your app" />
          </h2>
        </CardTitle>
        <CardDescription>Enter your email and password to open your workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="card-demo-form"
          className="grid gap-4"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="grid gap-2">
            <Label htmlFor="card-demo-email">Email</Label>
            <Input
              id="card-demo-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="maya@evaui.tech"
              required
            />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="card-demo-password">Password</Label>
              <a
                href="#reset-password"
                className="text-muted-foreground text-sm underline-offset-4 hover:text-foreground hover:underline"
              >
                Forgot password?
              </a>
            </div>
            <Input
              id="card-demo-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button type="submit" form="card-demo-form" className="w-full">
          Sign in
        </Button>
        <Button variant="outline" className="w-full">
          Continue with SSO
        </Button>
      </CardFooter>
    </Card>
  );
}

const stats = [
  { label: "Weekly installs", value: "48,120", change: "12.4%", trend: "up" },
  { label: "Open issues", value: "37", change: "8.1%", trend: "down" },
  { label: "Median build", value: "1.8s", change: "0.3s", trend: "down" },
] as const;

function CardStatsDemo() {
  return (
    <div className="@container w-full max-w-2xl">
      <div className="grid @xl:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="gap-3">
            <CardHeader>
              <CardDescription>{stat.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{stat.value}</CardTitle>
            </CardHeader>
            <CardFooter className="flex-wrap gap-2 text-muted-foreground text-xs">
              <Badge variant={stat.trend === "up" ? "success" : "info"}>
                <HugeiconsIcon
                  icon={stat.trend === "up" ? ArrowUp01Icon : ArrowDown01Icon}
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
                <span className="sr-only">{stat.trend === "up" ? "Up" : "Down"}</span>
                {stat.change}
              </Badge>
              vs. last week
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

const members = [
  { ...people.maya, role: "Owner" },
  { ...people.daniel, role: "Maintainer" },
  { ...people.amara, role: "Reviewer" },
];

function CardActionDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="border-b">
        <CardTitle>Team members</CardTitle>
        <CardDescription>People with access to this workspace.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} aria-hidden="true" />
            Invite
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-4">
          {members.map((member) => (
            <li key={member.email} className="flex items-center gap-3">
              <Avatar aria-hidden="true">
                <AvatarImage src={member.avatar} alt="" />
                <AvatarFallback>{member.initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-sm leading-tight">{member.name}</p>
                <p className="truncate text-muted-foreground text-sm">{member.email}</p>
              </div>
              <Badge variant="secondary">{member.role}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="justify-between gap-2 border-t">
        <p className="text-muted-foreground text-sm">3 of 5 seats used</p>
        <Button variant="ghost" size="sm">
          Manage seats
        </Button>
      </CardFooter>
    </Card>
  );
}

const demos: DemoMap = {
  card: CardDemo,
  "card-stats": CardStatsDemo,
  "card-action": CardActionDemo,
};

export default demos;
