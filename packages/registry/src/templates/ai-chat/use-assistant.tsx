"use client";

import * as React from "react";

export interface ToolRun {
  name: string;
  input: Record<string, string>;
  output?: Record<string, string | number>;
  status: "running" | "success" | "error";
  /** Seconds the call took. */
  duration?: number;
}

export interface Turn {
  id: number;
  from: "user" | "assistant";
  text: string;
  reasoning?: { text: string; streaming: boolean; seconds?: number };
  tool?: ToolRun;
}

interface Script {
  prompt: string;
  /** Name of the conversation that starts with this question. */
  title: string;
  hint: string;
  reasoning: string;
  tool: { name: string; input: ToolRun["input"]; output: NonNullable<ToolRun["output"]> };
  answer: string;
}

/**
 * Answers for the suggested questions, so the page works before a model is
 * connected. Paragraphs are separated by a blank line, list items start with a
 * dash, and two asterisks make text bold.
 */
export const scripts: Script[] = [
  {
    prompt: "Why did sign-ups jump last week?",
    title: "Why sign-ups jumped",
    hint: "Find the event behind a change",
    reasoning:
      "Sign-ups are up 12% on the week before. The step falls on one day, Tuesday, rather than building up, so a single event is more likely than a trend. I will compare the days around it and look at what shipped.",
    tool: {
      name: "compare_metric",
      input: { metric: "sign_ups", week: "2026-W50", against: "previous_week" },
      output: { sign_ups: 4810, change: "+12%", step_at: "2026-12-08" },
    },
    answer:
      "Sign-ups rose **12%** to 4,810, and almost all of it came after Tuesday.\n\nThat is the day the new pricing page went live. Visitors who saw it started a trial **1.6 times** as often as the week before, while traffic stayed flat.\n\nTwo things to check before you call it a win:\n\n- The oldest of these trials are five days old, so nobody knows yet how many will pay.\n- Safari visitors only got the page on Thursday. Expect another small step this week.",
  },
  {
    prompt: "Which customers are likely to leave?",
    title: "Customers at risk",
    hint: "Read usage and billing together",
    reasoning:
      "Leaving usually shows up as fewer active seats first and a lapsed card second. I will look for accounts where seats fell by more than a third in thirty days and the renewal is close.",
    tool: {
      name: "find_accounts",
      input: { signal: "falling_seats", renewal: "within_45_days" },
      output: { matched: 3, revenue_at_risk: "$2,140 a month" },
    },
    answer:
      "Three accounts need a call, worth **$2,140 a month** together.\n\n- **Halverson** lost 9 of 22 active seats since November and renews on January 14.\n- **Oakline** stopped opening the brief three weeks ago. Their data lead changed jobs.\n- **Kestrel** is healthy, but its card expires before the renewal.\n\nI would start with Halverson. Kestrel only needs an email.",
  },
  {
    prompt: "Sum up the week in three lines",
    title: "The week in three lines",
    hint: "For the message you owe the team",
    reasoning:
      "The brief has six items. Three of them changed what someone should do, so those are the ones to keep.",
    tool: {
      name: "read_brief",
      input: { week: "2026-W50" },
      output: { items: 6, kept: 3 },
    },
    answer:
      "- Sign-ups are up 12% because of the new pricing page.\n- Checkout errors doubled on Safari 19 and are fixed since Friday.\n- Support answered in under an hour on every weekday, for the first time.",
  },
];

const FALLBACK =
  "This page answers from a short script, so I only know the suggested questions.\n\nTo make it real, replace the body of **send** in **use-assistant.tsx** with a call to your own model and stream its words into the last turn. Everything you see here already works with that.";

function wait(milliseconds: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, milliseconds);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

/** Yields a text as it grows, one word at a time, the way a model sends it. */
async function* grow(text: string, pace: number, signal: AbortSignal) {
  let shown = "";
  for (const word of text.match(/\S+\s*/g) ?? []) {
    shown += word;
    yield shown;
    await wait(pace, signal);
  }
}

/** A finished exchange to open with. */
function exchange(script: Script): Turn[] {
  return [
    { id: 1, from: "user", text: script.prompt },
    {
      id: 2,
      from: "assistant",
      text: script.answer,
      reasoning: { text: script.reasoning, streaming: false, seconds: 4 },
      tool: { ...script.tool, status: "success", duration: 1.1 },
    },
  ];
}

/** The state of one conversation, with a stand-in for the model behind it. */
export function useAssistant() {
  const [turns, setTurns] = React.useState<Turn[]>(() => (scripts[0] ? exchange(scripts[0]) : []));
  const [status, setStatus] = React.useState<"idle" | "submitted" | "streaming">("idle");
  const request = React.useRef<AbortController | null>(null);
  const nextId = React.useRef(3);

  React.useEffect(() => () => request.current?.abort(), []);

  const stop = React.useCallback(() => request.current?.abort(), []);

  const send = React.useCallback(async (prompt: string) => {
    request.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    const id = nextId.current;
    nextId.current += 2;

    const update = (change: (turn: Turn) => Partial<Turn>) =>
      setTurns((all) =>
        all.map((turn) => (turn.id === id + 1 ? { ...turn, ...change(turn) } : turn))
      );

    setTurns((all) => [...all, { id, from: "user", text: prompt }]);
    setStatus("submitted");
    try {
      await wait(700, signal);
      setTurns((all) => [...all, { id: id + 1, from: "assistant", text: "" }]);
      setStatus("streaming");

      const script = scripts.find((entry) => entry.prompt === prompt);
      if (script) {
        for await (const text of grow(script.reasoning, 55, signal)) {
          update(() => ({ reasoning: { text, streaming: true } }));
        }
        const { name, input } = script.tool;
        update(() => ({
          reasoning: { text: script.reasoning, streaming: false },
          tool: { name, input, status: "running" },
        }));
        await wait(1100, signal);
        update(() => ({ tool: { ...script.tool, status: "success", duration: 1.1 } }));
        await wait(300, signal);
      }
      for await (const text of grow(script?.answer ?? FALLBACK, 34, signal)) {
        update(() => ({ text }));
      }
    } catch (error) {
      if (!signal.aborted) throw error;
      update(({ reasoning, tool }) => ({
        reasoning: reasoning && { ...reasoning, streaming: false },
        tool: tool?.status === "running" ? { ...tool, status: "error" } : tool,
      }));
    } finally {
      if (request.current === controller) setStatus("idle");
    }
  }, []);

  const reset = React.useCallback(() => {
    request.current?.abort();
    request.current = null;
    setTurns([]);
    setStatus("idle");
  }, []);

  const opening = turns[0]?.text;
  const title = scripts.find((script) => script.prompt === opening)?.title ?? opening ?? null;

  return { title, turns, status, send, stop, reset };
}
