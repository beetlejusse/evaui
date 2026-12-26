"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { TagsInput, type TagsInputInvalidReason } from "@/components/ui/tags-input";

import { photo, scenes } from "./photos";
import { panel } from "./scene";
import type { DemoMap } from "./types";

function TagsInputDemo() {
  const [topics, setTopics] = React.useState(["travel", "coast", "film"]);

  return (
    <div className={cn(panel, "max-w-md overflow-hidden")}>
      <div className="flex items-center gap-4 border-b p-4">
        <img
          src={photo(scenes.surf, 88, 64)}
          alt=""
          width={88}
          height={64}
          className="h-16 w-22 rounded-lg bg-muted object-cover outline-1 outline-black/10 -outline-offset-1 dark:outline-white/10"
        />
        <div className="min-w-0">
          <p className="truncate font-semibold">A week without a map</p>
          <p className="mt-0.5 text-muted-foreground text-sm">Draft, 1,240 words</p>
        </div>
      </div>
      <div className="grid gap-2 p-4">
        <Label htmlFor="tags-input-demo-topics">Topics</Label>
        <TagsInput
          id="tags-input-demo-topics"
          value={topics}
          onValueChange={setTopics}
          placeholder="Add a topic…"
          aria-describedby="tags-input-demo-topics-hint"
        />
        <p id="tags-input-demo-topics-hint" className="text-muted-foreground text-sm">
          Press Enter or comma to add. Backspace removes the last one.
        </p>
      </div>
    </div>
  );
}

const isEmail = (value: string) => {
  const [local, domain, ...rest] = value.split("@");
  return Boolean(local && domain?.includes(".") && !domain.endsWith(".") && rest.length === 0);
};

const reasons: Record<TagsInputInvalidReason, (tag: string) => string> = {
  invalid: (tag) => `“${tag}” is not an email address.`,
  duplicate: (tag) => `${tag} is already invited.`,
  max: () => "You can invite up to 5 people at a time.",
};

function TagsInputValidationDemo() {
  const [emails, setEmails] = React.useState(["ada@evaui.tech"]);
  const [error, setError] = React.useState<string | null>(null);

  return (
    <div className={cn(panel, "grid gap-2 max-w-md p-6")}>
      <Label htmlFor="tags-input-demo-invite">Invite teammates</Label>
      <TagsInput
        id="tags-input-demo-invite"
        inputMode="email"
        spellCheck={false}
        value={emails}
        onValueChange={(next) => {
          setEmails(next);
          setError(null);
        }}
        max={5}
        delimiters={["Enter", ",", " "]}
        addOnBlur
        validate={isEmail}
        onInvalid={(tag, reason) => setError(reasons[reason](tag))}
        placeholder="grace@evaui.tech"
        aria-invalid={error ? "true" : undefined}
        aria-describedby="tags-input-demo-invite-message"
      />
      <p
        id="tags-input-demo-invite-message"
        className={error ? "text-destructive text-sm" : "text-muted-foreground text-sm"}
      >
        {error ?? "Separate addresses with a space or comma, or paste a list."}
      </p>
    </div>
  );
}

function TagsInputFormDemo() {
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className={cn(panel, "flex flex-col gap-4 max-w-md p-6")}
      onSubmit={(event) => {
        event.preventDefault();
        const labels = new FormData(event.currentTarget).getAll("labels");
        setSubmitted(JSON.stringify({ labels }, null, 2));
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="tags-input-demo-labels">Issue labels</Label>
        <TagsInput
          id="tags-input-demo-labels"
          name="labels"
          defaultValue={["bug", "needs triage"]}
          max={4}
          placeholder="Add a label…"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="tags-input-demo-readonly">Reviewers</Label>
        <TagsInput
          id="tags-input-demo-readonly"
          defaultValue={["Ada Lovelace", "Grace Hopper"]}
          readOnly
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit">Create issue</Button>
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
  "tags-input": TagsInputDemo,
  "tags-input-validation": TagsInputValidationDemo,
  "tags-input-form": TagsInputFormDemo,
};

export default demos;
