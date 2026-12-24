"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const details = [
  { label: "Email", value: "hello@example.com", href: "mailto:hello@example.com" },
  { label: "Phone", value: "+351 210 000 000", href: "tel:+351210000000" },
  { label: "Studio", value: "Rua da Boavista 84, Lisbon" },
  { label: "Hours", value: "Weekdays, 9:00 to 18:00 WET" },
];

const topics = ["A new project", "Support", "Press", "Something else"];
const MESSAGE_LIMIT = 600;

/** Contact details beside a short form that confirms in place. */
export default function ContactForm() {
  const [message, setMessage] = React.useState("");
  const [sentTo, setSentTo] = React.useState<string | null>(null);
  const doneRef = React.useRef<HTMLHeadingElement>(null);

  // The form is replaced by the confirmation, so focus moves there with it.
  React.useEffect(() => {
    if (sentTo) doneRef.current?.focus();
  }, [sentTo]);

  return (
    <section
      aria-labelledby="contact-title"
      className="bg-background py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto grid max-w-6xl gap-x-20 gap-y-14 px-6 lg:grid-cols-2">
        <div>
          <h2
            id="contact-title"
            className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl"
          >
            Tell us what you are working on
          </h2>
          <p className="mt-5 max-w-md text-lg text-muted-foreground leading-relaxed">
            A few lines are plenty. The person who answers is the person who would do the work.
          </p>
          <dl className="mt-12 border-t text-sm">
            {details.map((item) => (
              <div key={item.label} className="grid grid-cols-[6rem_1fr] border-b py-4">
                <dt className="text-muted-foreground">{item.label}</dt>
                <dd>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {item.value}
                    </a>
                  ) : (
                    item.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-2xl border bg-card p-6 sm:p-8">
          {sentTo ? (
            <div className="flex h-full min-h-80 flex-col items-center justify-center text-center">
              <span className="grid size-12 place-items-center rounded-full bg-primary/15 text-primary">
                <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} className="size-6" />
              </span>
              <h3
                ref={doneRef}
                tabIndex={-1}
                className="mt-5 font-semibold text-xl tracking-tight outline-none"
              >
                Thank you, it arrived
              </h3>
              <p className="mt-2 max-w-xs text-muted-foreground text-sm leading-relaxed">
                We will write back to {sentTo} within one working day.
              </p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setSentTo(null);
                  setMessage("");
                }}
              >
                Send another
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setSentTo(String(new FormData(event.currentTarget).get("email")));
              }}
            >
              <FieldGroup>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="contact-name">Name</FieldLabel>
                    <Input id="contact-name" name="name" autoComplete="name" required />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="contact-email">Email</FieldLabel>
                    <Input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="contact-topic">What is it about?</FieldLabel>
                  <Select name="topic" defaultValue={topics[0]}>
                    <SelectTrigger id="contact-topic" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {topics.map((topic) => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <div className="flex items-baseline justify-between">
                    <FieldLabel htmlFor="contact-message">Message</FieldLabel>
                    <span id="contact-count" className="text-muted-foreground text-xs tabular-nums">
                      {message.length} / {MESSAGE_LIMIT}
                    </span>
                  </div>
                  <Textarea
                    id="contact-message"
                    name="message"
                    required
                    className="min-h-40"
                    maxLength={MESSAGE_LIMIT}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    aria-describedby="contact-count"
                    placeholder="We are three people building…"
                  />
                </Field>
                <Button type="submit" size="lg">
                  Send message
                </Button>
              </FieldGroup>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
