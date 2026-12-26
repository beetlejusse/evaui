"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import * as React from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { Toaster, toast } from "@/components/ui/sonner";

import { people } from "./photos";
import { SettingRow, Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

/**
 * Several demos share a page, but an app has one toast viewport. Every demo
 * asks for the toaster; only the first one mounted renders it, and every toast
 * is addressed to it by id, so a toast shows exactly once (and never in a
 * second, unrelated `<Toaster />` the host page may have).
 */
const TOASTER_ID = "sonner-demo";
const scoped = { toasterId: TOASTER_ID };

const claims: object[] = [];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify() {
  for (const listener of listeners) listener();
}

/** The docs site switches themes with a `.dark` class on `<html>`, not with the OS setting. */
function useDocumentTheme() {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");

  React.useEffect(() => {
    const root = document.documentElement;
    const sync = () => setTheme(root.classList.contains("dark") ? "dark" : "light");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

function DemoToaster() {
  const [claim] = React.useState(() => ({}));
  const theme = useDocumentTheme();
  const isOwner = React.useSyncExternalStore(
    subscribe,
    () => claims[0] === claim,
    () => false
  );

  React.useEffect(() => {
    claims.push(claim);
    notify();
    return () => {
      claims.splice(claims.indexOf(claim), 1);
      notify();
    };
  }, [claim]);

  if (!isOwner) return null;
  // Toasts belong to the viewport, so they take the page's theme, not a preview frame's.
  return createPortal(<Toaster id={TOASTER_ID} theme={theme} />, document.body);
}

function SonnerDemo() {
  const [email, setEmail] = React.useState("grace@evaui.tech");

  return (
    <>
      <DemoToaster />
      <div className={cn(panel, "max-w-md p-5")}>
        <Label htmlFor="sonner-demo-email" className="font-semibold text-base">
          Invite someone
        </Label>
        <p className="mt-1 text-muted-foreground text-sm">They can comment as soon as they join.</p>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            toast.success("Invite sent", { ...scoped, description: `${email} will get a link.` });
          }}
        >
          <Input
            id="sonner-demo-email"
            type="email"
            required
            autoComplete="off"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit">Send invite</Button>
        </form>
        <ul className="mt-5 grid gap-3 border-t pt-4 text-sm">
          {[people.maya, people.daniel].map((person, index) => (
            <li key={person.name} className="flex items-center gap-3">
              <img
                src={person.avatar}
                alt=""
                width={32}
                height={32}
                className="size-8 rounded-full bg-muted object-cover"
              />
              <span className="flex-1 truncate font-medium">{person.name}</span>
              <span className="text-muted-foreground">{index ? "Can comment" : "Owner"}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function SonnerTypesDemo() {
  return (
    <>
      <DemoToaster />
      <Specimens>
        <Specimen name="toast.success">
          <Button variant="outline" onClick={() => toast.success("Changes saved", scoped)}>
            Success
          </Button>
        </Specimen>
        <Specimen name="toast.error">
          <Button
            variant="outline"
            onClick={() =>
              // An error stays until it is dismissed, so it cannot vanish before it is read.
              toast.error("Could not save changes", {
                ...scoped,
                description: "The connection dropped. Try again.",
                duration: Number.POSITIVE_INFINITY,
                closeButton: true,
              })
            }
          >
            Error
          </Button>
        </Specimen>
        <Specimen name="toast.warning">
          <Button
            variant="outline"
            onClick={() => toast.warning("Your session expires in 5 minutes", scoped)}
          >
            Warning
          </Button>
        </Specimen>
        <Specimen name="toast.info">
          <Button
            variant="outline"
            onClick={() => toast.info("Version 0.2.0 is ready to install", scoped)}
          >
            Info
          </Button>
        </Specimen>
      </Specimens>
    </>
  );
}

function SonnerActionDemo() {
  return (
    <>
      <DemoToaster />
      <SettingRow title="evaui-docs" detail="Nobody has opened it since August.">
        <Button
          variant="outline"
          onClick={() =>
            // A toast with an action stays until it is used or closed, so there is time to reach it.
            toast("Project archived", {
              ...scoped,
              description: "evaui-docs moved to the archive. It is deleted after 30 days.",
              duration: Number.POSITIVE_INFINITY,
              closeButton: true,
              action: {
                label: "Undo",
                onClick: () => toast.success("Project restored", scoped),
              },
            })
          }
        >
          Archive project
        </Button>
      </SettingRow>
    </>
  );
}

/** A stand-in for a request: resolves after two seconds. */
function deploy() {
  return new Promise<{ url: string }>((resolve) => {
    setTimeout(() => resolve({ url: "evaui.tech" }), 2000);
  });
}

function SonnerPromiseDemo() {
  return (
    <>
      <DemoToaster />
      <SettingRow title="Production" detail="3 commits behind main">
        <Button
          onClick={() =>
            toast.promise(deploy, {
              ...scoped,
              loading: "Deploying to production…",
              success: (deployment) => `Deployed to ${deployment.url}`,
              error: "Deployment failed",
            })
          }
        >
          Deploy
        </Button>
      </SettingRow>
    </>
  );
}

const demos: DemoMap = {
  sonner: SonnerDemo,
  "sonner-types": SonnerTypesDemo,
  "sonner-action": SonnerActionDemo,
  "sonner-promise": SonnerPromiseDemo,
};

export default demos;
