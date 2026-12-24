"use client";

import * as React from "react";

import { Marquee } from "@/components/ui/marquee";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { cn } from "@/lib/utils";

const testimonials = [
  {
    quote:
      "I read it on the train. By the time I sit down I know which of my three worries is real.",
    name: "Maya Lindqvist",
    role: "Head of Product, Halverson",
  },
  {
    quote: "We deleted eleven dashboards in the first month and nobody asked where they went.",
    name: "Tomás Herrera",
    role: "Data Lead, Oakline",
  },
  {
    quote:
      "It told us checkout was failing on one browser version. Support had four tickets about it and no pattern yet.",
    name: "Ines Okafor",
    role: "Engineering Manager, Kestrel",
  },
  {
    quote: "Our Monday meeting went from an hour to fifteen minutes. The brief is the agenda.",
    name: "Jonas Weil",
    role: "Founder, Foldspace",
  },
  {
    quote: "The first tool my finance team and my design team both open without being asked.",
    name: "Priya Raman",
    role: "COO, Meridian",
  },
  {
    quote: "It says when a number is noise. That one sentence has saved us a dozen wild chases.",
    name: "Sofia Marchetti",
    role: "Growth, Sundry & Co",
  },
  {
    quote: "Setup was a read-only connection and a coffee. The first brief arrived before lunch.",
    name: "Daniel Osei",
    role: "CTO, Pilcrow",
  },
  {
    quote: "I forward it to the board as is. They have started replying with better questions.",
    name: "Hana Kobayashi",
    role: "CEO, Oakline",
  },
  {
    quote:
      "Plain sentences, sources one click away. It reads like a colleague who did the homework.",
    name: "Lena Fischer",
    role: "Analyst, Halverson",
  },
];

const columns = [testimonials.slice(0, 3), testimonials.slice(3, 6), testimonials.slice(6, 9)];

/** Three slow columns of customer quotes that can be paused. */
export default function TestimonialsWall() {
  const [paused, setPaused] = React.useState(false);

  return (
    <section
      aria-labelledby="testimonials-title"
      className="bg-background py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex items-end justify-between gap-6">
          <h2
            id="testimonials-title"
            className="max-w-xl text-balance font-semibold text-4xl tracking-tight sm:text-5xl"
          >
            What people say after a month of Mondays
          </h2>
          <MotionToggle paused={paused} onPausedChange={setPaused} label="testimonials" />
        </div>

        <div className="mt-12 grid h-[34rem] gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {columns.map((column, index) => (
            <Marquee
              key={column[0]?.name}
              vertical
              paused={paused}
              pauseOnHover
              repeat={3}
              gap="1.25rem"
              duration={46 + index * 8}
              reverse={index === 1}
              className={cn(index === 1 && "hidden sm:flex", index === 2 && "hidden lg:flex")}
            >
              {column.map((item) => (
                <figure key={item.name} className="rounded-2xl border bg-card p-6">
                  <blockquote className="text-pretty leading-relaxed">{item.quote}</blockquote>
                  <figcaption className="mt-5 text-sm">
                    <span className="block font-medium">{item.name}</span>
                    <span className="block text-muted-foreground">{item.role}</span>
                  </figcaption>
                </figure>
              ))}
            </Marquee>
          ))}
        </div>
      </div>
    </section>
  );
}
