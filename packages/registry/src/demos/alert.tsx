"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  Alert02Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  ShieldKeyIcon,
  WifiDisconnected01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

import { panel } from "./scene";
import type { DemoMap } from "./types";

function AlertDemo() {
  return (
    <div className={cn(panel, "max-w-lg p-5")}>
      <Alert role="status">
        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Your trial ends in 3 days</AlertTitle>
        <AlertDescription>
          Add a payment method before March 14 to keep your projects online.
        </AlertDescription>
      </Alert>
      <div className="mt-5 grid gap-5 px-1">
        {[
          { label: "Projects", used: 4, of: 5, text: "4 of 5" },
          { label: "Storage", used: 6.2, of: 10, text: "6.2 of 10 GB" },
        ].map(({ label, used, of, text }) => (
          <div key={label} className="grid gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="font-medium">{label}</span>
              <span className="text-muted-foreground tabular-nums">{text}</span>
            </div>
            <Progress value={used} max={of} aria-label={label} className="h-1.5" />
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-end gap-2 border-t pt-4">
        <Button variant="ghost" size="sm">
          Compare plans
        </Button>
        <Button size="sm">Add payment method</Button>
      </div>
    </div>
  );
}

function AlertVariantsDemo() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <Alert role="status">
        <HugeiconsIcon icon={ShieldKeyIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Two-factor authentication is off</AlertTitle>
        <AlertDescription>
          Turn it on in security settings to protect your account.
        </AlertDescription>
      </Alert>
      <Alert role="status" variant="info">
        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>A new version is available</AlertTitle>
        <AlertDescription>evaui 0.2 adds 40 components. Read the changelog first.</AlertDescription>
      </Alert>
      <Alert role="status" variant="success">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Domain verified</AlertTitle>
        <AlertDescription>evaui.tech now points to this project.</AlertDescription>
      </Alert>
      <Alert role="status" variant="warning">
        <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Storage is almost full</AlertTitle>
        <AlertDescription>You have used 9.1 GB of your 10 GB plan this month.</AlertDescription>
      </Alert>
      <Alert role="status" variant="destructive">
        <HugeiconsIcon icon={CancelCircleIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>
          The card ending in 4242 was declined. Update your billing details to retry.
        </AlertDescription>
      </Alert>
    </div>
  );
}

function AlertActionDemo() {
  return (
    <div className="grid w-full max-w-lg gap-3">
      <Alert role="status" variant="info">
        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>Update available</AlertTitle>
        <AlertDescription>
          Version 0.2.0 is ready. Restart to finish installing it.
        </AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Restart
          </Button>
        </AlertAction>
      </Alert>
      <Alert role="status" variant="warning">
        <HugeiconsIcon icon={WifiDisconnected01Icon} strokeWidth={2} aria-hidden="true" />
        <AlertTitle>You are offline</AlertTitle>
        <AlertAction>
          <Button size="sm" variant="outline">
            Retry
          </Button>
        </AlertAction>
      </Alert>
    </div>
  );
}

function AlertLiveDemo() {
  const [failed, setFailed] = React.useState(false);
  const saveRef = React.useRef<HTMLButtonElement>(null);

  return (
    <div className={cn(panel, "max-w-md")}>
      <div className="grid gap-5 p-5">
        {failed ? (
          <Alert variant="destructive">
            <HugeiconsIcon icon={CancelCircleIcon} strokeWidth={2} aria-hidden="true" />
            <AlertTitle>Your changes were not saved</AlertTitle>
            <AlertDescription>
              The connection dropped. Check your network and try again.
            </AlertDescription>
            <AlertAction>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setFailed(false);
                  // The button is about to unmount: send focus back to what opened the alert.
                  saveRef.current?.focus();
                }}
              >
                Dismiss
              </Button>
            </AlertAction>
          </Alert>
        ) : null}
        <div className="grid gap-2">
          <Label htmlFor="alert-demo-studio">Studio name</Label>
          <Input id="alert-demo-studio" defaultValue="Harbor Studio" autoComplete="off" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t px-5 py-3.5">
        <p className="text-pretty text-muted-foreground text-xs">Here, saving fails on purpose.</p>
        <Button ref={saveRef} size="sm" onClick={() => setFailed(true)}>
          Save changes
        </Button>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  alert: AlertDemo,
  "alert-variants": AlertVariantsDemo,
  "alert-action": AlertActionDemo,
  "alert-live": AlertLiveDemo,
};

export default demos;
