"use client";

import { PencilEdit02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const history = [
  {
    label: "Today",
    chats: ["Why sign-ups jumped", "Safari checkout errors"],
  },
  {
    label: "Last week",
    chats: ["Renewals due in January", "Wording for the board", "What counts as active"],
  },
  {
    label: "November",
    chats: ["Seasonality in support", "Price test, week two", "Definitions for finance"],
  },
];

interface ChatSidebarProps {
  /** Title of the open conversation. A new one is listed first. */
  current: string | null;
  onNewChat: () => void;
  className?: string;
}

/** Saved conversations, newest first, with the account at the end. */
export function ChatSidebar({ current, onNewChat, className }: ChatSidebarProps) {
  const isNew = current !== null && !history.some((group) => group.chats.includes(current));

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="flex h-14 shrink-0 items-center gap-2 px-4">
        <AppLogo className="size-6" />
        <AppName fallback="Your app" className="truncate font-semibold tracking-tight" />
      </div>

      <div className="space-y-0.5 px-2">
        <Button variant="ghost" className="w-full justify-start gap-3 px-2" onClick={onNewChat}>
          <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={1.8} aria-hidden="true" />
          New chat
        </Button>
        <Button variant="ghost" className="w-full justify-start gap-3 px-2">
          <HugeiconsIcon icon={Search01Icon} strokeWidth={1.8} aria-hidden="true" />
          Search chats
        </Button>
      </div>

      <nav aria-label="Chats" className="mt-5 min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {history.map((group, index) => (
          <section key={group.label} className="mb-5">
            <h2 className="px-2 pb-1.5 text-muted-foreground text-xs">{group.label}</h2>
            <ul>
              {(isNew && index === 0 ? [current, ...group.chats] : group.chats).map((chat) => (
                <li key={chat}>
                  <a
                    href="#chat"
                    aria-current={chat === current ? "page" : undefined}
                    className="block truncate rounded-md px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                  >
                    {chat}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      <div className="flex items-center gap-3 border-t px-4 py-3">
        <Avatar>
          <AvatarImage
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces&q=80&auto=format"
            alt=""
          />
          <AvatarFallback className="text-xs">ML</AvatarFallback>
        </Avatar>
        <p className="min-w-0 text-sm leading-tight">
          <span className="block truncate font-medium">Maya Lindqvist</span>
          <span className="block truncate text-muted-foreground text-xs">Halverson, Team plan</span>
        </p>
      </div>
    </div>
  );
}
