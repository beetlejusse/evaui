"use client";

import { RefreshIcon, ThumbsDownIcon, ThumbsUpIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import type { Turn } from "@/components/ai-chat/use-assistant";
import { Button } from "@/components/ui/button";
import {
  ChatMessage,
  ChatMessageActions,
  ChatMessageAvatar,
  ChatMessageContent,
} from "@/components/ui/chat-message";
import { CopyButton } from "@/components/ui/copy-button";
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning";
import { ToolCall } from "@/components/ui/tool-call";

/** Text between double asterisks is bold: every odd piece of the split. */
function inline(text: string) {
  return text
    .split(/\*\*([^*]+)\*\*/)
    .map((part, index) => (index % 2 === 1 ? <strong key={part}>{part}</strong> : part));
}

/** Paragraphs and lists. Use a Markdown renderer once real answers come in. */
function Answer({ text }: { text: string }) {
  return text.split("\n\n").map((block, index) => {
    const key = `${index}-${block.slice(0, 12)}`;
    if (!block.startsWith("- ")) return <p key={key}>{inline(block)}</p>;
    return (
      <ul key={key}>
        {block.split("\n").map((line) => (
          <li key={line.slice(0, 16)}>{inline(line.replace(/^- /, ""))}</li>
        ))}
      </ul>
    );
  });
}

interface AssistantTurnProps {
  turn: Turn;
  /** The words are still arriving. */
  streaming: boolean;
  /** Ask the same question again. */
  onRetry: () => void;
}

/** One answer: how it was reached, what was looked up, and what it says. */
export function AssistantTurn({ turn, streaming, onRetry }: AssistantTurnProps) {
  const [rating, setRating] = React.useState<"up" | "down" | null>(null);
  const { reasoning, tool, text } = turn;

  return (
    <ChatMessage from="assistant" streaming={streaming} label="Tideline said:">
      <ChatMessageAvatar className="border-transparent bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            d="M4 9c3-4 5-4 8 0s5 4 8 0M4 16c3-4 5-4 8 0s5 4 8 0"
          />
        </svg>
      </ChatMessageAvatar>

      {reasoning ? (
        <Reasoning streaming={reasoning.streaming} duration={reasoning.seconds}>
          <ReasoningTrigger />
          <ReasoningContent>{reasoning.text}</ReasoningContent>
        </Reasoning>
      ) : null}

      {tool ? (
        <ToolCall
          name={tool.name}
          status={tool.status}
          input={tool.input}
          output={tool.output}
          duration={tool.duration}
          error={tool.status === "error" ? "Stopped before it finished." : undefined}
          className="mt-2 mb-3"
        />
      ) : null}

      {text ? (
        <ChatMessageContent>
          <Answer text={text} />
        </ChatMessageContent>
      ) : null}

      <ChatMessageActions reveal="always" className="-ms-1.5">
        <CopyButton
          value={text}
          label="Copy answer"
          size="sm"
          className="size-7 [&_svg]:size-3.5"
        />
        {(["up", "down"] as const).map((value) => (
          <Button
            key={value}
            variant="ghost"
            size="icon"
            aria-label={value === "up" ? "Good answer" : "Bad answer"}
            aria-pressed={rating === value}
            onClick={() => setRating(rating === value ? null : value)}
            className="size-7 aria-pressed:bg-primary/10 aria-pressed:text-primary"
          >
            <HugeiconsIcon
              icon={value === "up" ? ThumbsUpIcon : ThumbsDownIcon}
              strokeWidth={2}
              className="size-3.5"
            />
          </Button>
        ))}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Try again"
          onClick={onRetry}
          className="size-7"
        >
          <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} className="size-3.5" />
        </Button>
      </ChatMessageActions>
    </ChatMessage>
  );
}
