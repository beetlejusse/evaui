"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";

import { panel } from "./scene";
import type { DemoMap } from "./types";

const frameworks: ComboboxOption[] = [
  { value: "next", label: "Next.js", keywords: ["react", "vercel"] },
  { value: "remix", label: "Remix", keywords: ["react", "react router"] },
  { value: "astro", label: "Astro", keywords: ["islands", "content"] },
  { value: "nuxt", label: "Nuxt", keywords: ["vue"] },
  { value: "sveltekit", label: "SvelteKit", keywords: ["svelte"] },
  { value: "solidstart", label: "SolidStart", keywords: ["solid"] },
];

function ComboboxDemo() {
  const [framework, setFramework] = React.useState("next");
  const label = frameworks.find((option) => option.value === framework)?.label;

  return (
    <div className={cn(panel, "max-w-md overflow-hidden")}>
      <div className="grid gap-2 p-5">
        <Label htmlFor="combobox-demo-framework" className="font-semibold text-base">
          What are you building with?
        </Label>
        <p className="mb-2 text-muted-foreground text-sm">
          Search by name, or by what it is made of. Try “vue”.
        </p>
        <Combobox
          id="combobox-demo-framework"
          options={frameworks}
          value={framework}
          onValueChange={setFramework}
          placeholder="Select a framework"
          searchPlaceholder="Search frameworks…"
        />
      </div>
      <div className="border-t bg-muted/30 px-5 py-4 font-mono text-[13px]">
        <p className="truncate">
          <span className="text-muted-foreground">$ </span>
          bunx create-app --with {framework || "…"}
        </p>
        <p className="mt-1.5 truncate text-muted-foreground">
          {label ? `Sets up ${label} with your theme` : "Pick a framework to go on"}
        </p>
      </div>
    </div>
  );
}

const reviewers: ComboboxOption[] = [
  { value: "ada", label: "Ada Lovelace", keywords: ["analytics"] },
  { value: "grace", label: "Grace Hopper", keywords: ["compilers"] },
  { value: "alan", label: "Alan Turing", keywords: ["security"] },
  { value: "katherine", label: "Katherine Johnson", keywords: ["data"] },
  { value: "linus", label: "Linus Torvalds", keywords: ["kernel"], disabled: true },
  { value: "margaret", label: "Margaret Hamilton", keywords: ["reliability"] },
];

function ComboboxMultipleDemo() {
  const [selected, setSelected] = React.useState<string[]>(["ada", "grace"]);

  return (
    <div className={cn(panel, "grid gap-2 max-w-sm p-6")}>
      <Label htmlFor="combobox-demo-reviewers">Reviewers</Label>
      <Combobox
        id="combobox-demo-reviewers"
        multiple
        clearable
        options={reviewers}
        value={selected}
        onValueChange={setSelected}
        placeholder="Assign reviewers"
        searchPlaceholder="Search people…"
        emptyMessage="Nobody by that name."
      />
      <p className="text-muted-foreground text-sm">
        {selected.length === 0
          ? "No reviewers assigned."
          : `${selected.length} of ${reviewers.length} people will be notified.`}
      </p>
    </div>
  );
}

const timezones: ComboboxOption[] = [
  { value: "America/Los_Angeles", label: "Pacific Time", group: "Americas", keywords: ["pst"] },
  { value: "America/New_York", label: "Eastern Time", group: "Americas", keywords: ["est"] },
  { value: "America/Sao_Paulo", label: "Brasília Time", group: "Americas", keywords: ["brt"] },
  { value: "Europe/London", label: "Greenwich Mean Time", group: "Europe", keywords: ["gmt"] },
  { value: "Europe/Berlin", label: "Central European Time", group: "Europe", keywords: ["cet"] },
  { value: "Asia/Kolkata", label: "India Standard Time", group: "Asia", keywords: ["ist"] },
  { value: "Asia/Tokyo", label: "Japan Standard Time", group: "Asia", keywords: ["jst"] },
  { value: "Asia/Shanghai", label: "China Standard Time", group: "Asia", keywords: ["cst"] },
];

function ComboboxGroupsDemo() {
  return (
    <div className={cn(panel, "grid gap-2 max-w-sm p-6")}>
      <Label htmlFor="combobox-demo-timezone">Time zone</Label>
      <Combobox
        id="combobox-demo-timezone"
        clearable
        options={timezones}
        defaultValue="Europe/London"
        placeholder="Select a time zone"
        searchPlaceholder="Search by name or abbreviation…"
      />
    </div>
  );
}

const plans: ComboboxOption[] = [
  { value: "hobby", label: "Hobby" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
  { value: "enterprise", label: "Enterprise", disabled: true },
];

function ComboboxFormDemo() {
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className={cn(panel, "flex flex-col gap-4 max-w-sm p-6")}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(
          JSON.stringify({ plan: data.get("plan"), regions: data.getAll("regions") }, null, 2)
        );
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="combobox-demo-plan">Plan</Label>
        <Combobox id="combobox-demo-plan" name="plan" options={plans} defaultValue="pro" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="combobox-demo-regions">Regions</Label>
        <Combobox
          id="combobox-demo-regions"
          name="regions"
          multiple
          options={[
            { value: "iad1", label: "Washington, D.C." },
            { value: "fra1", label: "Frankfurt" },
            { value: "bom1", label: "Mumbai" },
            { value: "syd1", label: "Sydney" },
          ]}
          defaultValue={["fra1"]}
          placeholder="Select regions"
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit">Deploy</Button>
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
  combobox: ComboboxDemo,
  "combobox-multiple": ComboboxMultipleDemo,
  "combobox-groups": ComboboxGroupsDemo,
  "combobox-form": ComboboxFormDemo,
};

export default demos;
