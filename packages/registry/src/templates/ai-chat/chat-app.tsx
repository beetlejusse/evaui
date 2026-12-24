"use client";

import {
  Analytics01Icon,
  Menu01Icon,
  PencilEdit02Icon,
  PlusSignIcon,
  Share08Icon,
  TextAlignLeftIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AssistantTurn } from "@/components/ai-chat/assistant-turn";
import { ChatSidebar } from "@/components/ai-chat/chat-sidebar";
import { scripts, useAssistant } from "@/components/ai-chat/use-assistant";
import { Button } from "@/components/ui/button";
import {
  ChatContainer,
  ChatContainerContent,
  ChatContainerScrollButton,
} from "@/components/ui/chat-container";
import { ChatMessage, ChatMessageContent } from "@/components/ui/chat-message";
import {
  PromptInput,
  PromptInputActions,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ui/prompt-input";
import { PromptSuggestion, PromptSuggestions } from "@/components/ui/prompt-suggestions";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { TextReveal } from "@/components/ui/text-reveal";
import { Toggle } from "@/components/ui/toggle";

const icons = [Analytics01Icon, UserMultiple02Icon, TextAlignLeftIcon];

/** A whole chat: saved conversations, the open one, and the composer. */
export function ChatApp() {
  const { title, turns, status, send, stop, reset } = useAssistant();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const busy = status !== "idle";
  const last = turns[turns.length - 1];

  const newChat = () => {
    reset();
    setMenuOpen(false);
  };

  const composer = (
    <PromptInput status={status} onSubmit={send} onStop={stop}>
      <PromptInputTextarea placeholder="Ask about a number, a week, or a customer" />
      <PromptInputActions side="start">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Attach a file"
          className="size-8 rounded-full text-muted-foreground"
        >
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
        </Button>
        <Toggle
          size="sm"
          defaultPressed
          className="gap-1.5 rounded-full px-3 text-muted-foreground"
        >
          <HugeiconsIcon icon={Analytics01Icon} strokeWidth={2} />
          Use live data
        </Toggle>
      </PromptInputActions>
      <PromptInputActions side="end">
        <PromptInputSubmit />
      </PromptInputActions>
    </PromptInput>
  );

  return (
    <div className="flex h-svh bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 border-e bg-muted/30 lg:block">
        <ChatSidebar current={title} onNewChat={newChat} />
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 px-3 sm:px-4">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open chats" className="lg:hidden">
                <HugeiconsIcon icon={Menu01Icon} strokeWidth={2} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="sr-only">Chats</SheetTitle>
              <SheetDescription className="sr-only">Saved conversations</SheetDescription>
              <ChatSidebar current={title} onNewChat={newChat} />
            </SheetContent>
          </Sheet>
          <h1 className="min-w-0 flex-1 truncate font-medium text-sm">{title ?? "New chat"}</h1>
          {title ? (
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <HugeiconsIcon icon={Share08Icon} strokeWidth={2} aria-hidden="true" />
              Share
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon"
            aria-label="New chat"
            onClick={newChat}
            className="text-muted-foreground lg:hidden"
          >
            <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} />
          </Button>
        </header>

        {turns.length === 0 ? (
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 pb-[12vh]">
            <TextReveal
              as="h2"
              trigger="mount"
              effect="blur"
              className="mb-8 text-balance text-center font-semibold text-3xl tracking-tight sm:text-4xl"
            >
              What would you like to know?
            </TextReveal>
            {composer}
            <PromptSuggestions
              layout="list"
              aria-label="Suggested questions"
              onSelect={send}
              delay={0.25}
              className="mt-5"
            >
              {scripts.map((script, index) => (
                <PromptSuggestion
                  key={script.prompt}
                  value={script.prompt}
                  hint={script.hint}
                  icon={<HugeiconsIcon icon={icons[index] ?? Analytics01Icon} strokeWidth={1.8} />}
                >
                  {script.prompt}
                </PromptSuggestion>
              ))}
            </PromptSuggestions>
          </div>
        ) : (
          <>
            <ChatContainer streaming={busy} className="min-h-0 flex-1">
              <ChatContainerContent className="mx-auto w-full max-w-2xl gap-8 px-4 py-6">
                {turns.map((turn, index) =>
                  turn.from === "user" ? (
                    <ChatMessage key={turn.id} from="user">
                      <ChatMessageContent>{turn.text}</ChatMessageContent>
                    </ChatMessage>
                  ) : (
                    <AssistantTurn
                      key={turn.id}
                      turn={turn}
                      streaming={turn === last && status === "streaming"}
                      onRetry={() => send(turns[index - 1]?.text ?? "")}
                    />
                  )
                )}
              </ChatContainerContent>
              <ChatContainerScrollButton />
            </ChatContainer>
            <div className="mx-auto w-full max-w-2xl px-4 pb-3">
              {composer}
              <p className="mt-2 text-center text-muted-foreground text-xs">
                Answers link to the rows they came from. Check the ones that matter.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
