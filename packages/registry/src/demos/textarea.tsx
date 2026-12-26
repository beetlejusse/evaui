"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { people } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

function TextareaDemo() {
  const [draft, setDraft] = React.useState("");
  const [replies, setReplies] = React.useState<string[]>([]);

  return (
    <div className={cn(panel, "max-w-lg p-5")}>
      <ul className="grid gap-5">
        {[
          {
            person: people.daniel,
            text: "Can we ship the shorter version? I read it on the train and never had to scroll.",
          },
          ...replies.slice(-1).map((text) => ({ person: people.maya, text })),
        ].map(({ person, text }) => (
          <li key={person.name} className="flex gap-3 text-sm">
            <img
              src={person.avatar}
              alt=""
              width={36}
              height={36}
              className="size-9 shrink-0 rounded-full bg-muted object-cover"
            />
            <div className="min-w-0">
              <p className="font-medium">{person.name}</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-muted-foreground leading-relaxed">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <form
        className="mt-5 grid gap-3 border-t pt-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.trim()) return;
          setReplies((all) => [...all, draft.trim()]);
          setDraft("");
        }}
      >
        <Label htmlFor="textarea-demo-message">Reply to Daniel</Label>
        <Textarea
          id="textarea-demo-message"
          name="message"
          placeholder="It grows as you write…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button type="submit" size="sm" className="justify-self-end" disabled={!draft.trim()}>
          Reply
        </Button>
      </form>
    </div>
  );
}

function TextareaMaxHeightDemo() {
  const [comment, setComment] = React.useState("");

  return (
    <form
      className={cn(panel, "grid gap-2 max-w-md p-6")}
      onSubmit={(event) => {
        event.preventDefault();
        setComment("");
      }}
    >
      <Label htmlFor="textarea-demo-comment">Add a comment</Label>
      <Textarea
        id="textarea-demo-comment"
        name="comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        required
        placeholder="Keep typing: the field grows, then scrolls…"
        className="max-h-40"
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm">
          Comment
        </Button>
      </div>
    </form>
  );
}

const BIO_LIMIT = 160;

function TextareaCounterDemo() {
  const [bio, setBio] = React.useState(
    "Mathematician and writer. I publish notes on the Analytical Engine."
  );
  const remaining = BIO_LIMIT - bio.length;

  return (
    <div className={cn(panel, "grid gap-2 max-w-md p-6")}>
      <Label htmlFor="textarea-demo-bio">Bio</Label>
      <Textarea
        id="textarea-demo-bio"
        name="bio"
        value={bio}
        onChange={(event) => setBio(event.target.value)}
        maxLength={BIO_LIMIT}
        aria-describedby="textarea-demo-bio-count"
      />
      <p
        id="textarea-demo-bio-count"
        className="text-end text-muted-foreground text-xs tabular-nums"
      >
        {remaining} of {BIO_LIMIT} characters left
      </p>
    </div>
  );
}

function TextareaStatesDemo() {
  return (
    <div className={cn(panel, "grid gap-4 max-w-md p-6")}>
      <Textarea placeholder="Disabled" disabled aria-label="Disabled textarea" />
      <Textarea
        defaultValue="Read only: this release note has been published."
        readOnly
        aria-label="Read-only textarea"
      />
      <div className="grid gap-2">
        <Label htmlFor="textarea-demo-invalid">Reason for leaving</Label>
        <Textarea
          id="textarea-demo-invalid"
          defaultValue="Too"
          aria-invalid="true"
          aria-describedby="textarea-demo-invalid-message"
        />
        <p id="textarea-demo-invalid-message" className="text-destructive text-sm">
          Please write at least 20 characters.
        </p>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  textarea: TextareaDemo,
  "textarea-max-height": TextareaMaxHeightDemo,
  "textarea-counter": TextareaCounterDemo,
  "textarea-states": TextareaStatesDemo,
};

export default demos;
