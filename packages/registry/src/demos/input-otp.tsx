"use client";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { cn } from "@/lib/utils";
import { REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";

import { panel } from "./scene";
import type { DemoMap } from "./types";

function InputOTPDemo() {
  const [code, setCode] = React.useState("");

  return (
    <div className={cn(panel, "grid max-w-md justify-items-center p-6 text-center @sm:p-8")}>
      <AppLogo variant="tile" className="size-14" />
      <Label htmlFor="input-otp-demo-code" className="mt-5 font-semibold text-xl tracking-tight">
        Check your email
      </Label>
      <p className="mt-1.5 text-muted-foreground text-sm">
        <AppName fallback="We" /> sent a code to ada@evaui.tech
      </p>
      <InputOTP
        id="input-otp-demo-code"
        maxLength={6}
        value={code}
        onChange={setCode}
        containerClassName="mt-6"
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} className="size-9 text-lg @sm:size-11" />
          <InputOTPSlot index={1} className="size-9 text-lg @sm:size-11" />
          <InputOTPSlot index={2} className="size-9 text-lg @sm:size-11" />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} className="size-9 text-lg @sm:size-11" />
          <InputOTPSlot index={4} className="size-9 text-lg @sm:size-11" />
          <InputOTPSlot index={5} className="size-9 text-lg @sm:size-11" />
        </InputOTPGroup>
      </InputOTP>
      <Button className="mt-6 w-full" disabled={code.length < 6}>
        Continue
      </Button>
      <p className="mt-4 text-muted-foreground text-xs">The code works for ten minutes.</p>
    </div>
  );
}

function InputOTPPatternDemo() {
  return (
    <div className={cn(panel, "grid gap-6 max-w-sm p-6")}>
      <div className="grid justify-items-center gap-2">
        <Label htmlFor="input-otp-demo-pin">Card PIN</Label>
        <InputOTP
          id="input-otp-demo-pin"
          maxLength={4}
          pattern={REGEXP_ONLY_DIGITS}
          inputMode="numeric"
          autoComplete="off"
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        <p className="text-muted-foreground text-sm">Digits only: letters are ignored.</p>
      </div>
      <div className="grid justify-items-center gap-2">
        <Label htmlFor="input-otp-demo-invite">Invite code</Label>
        <InputOTP
          id="input-otp-demo-invite"
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
          inputMode="text"
          autoComplete="off"
          placeholder="EVA4UI"
          pasteTransformer={(pasted) => pasted.replaceAll("-", "").trim()}
        >
          <InputOTPGroup className="uppercase">
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        <p className="text-muted-foreground text-sm">
          Letters and digits. Pasted dashes are removed.
        </p>
      </div>
    </div>
  );
}

type Status = "idle" | "incomplete" | "verifying" | "verified" | "invalid";

const messages: Record<Status, string> = {
  idle: "Enter 123456 to pass verification.",
  incomplete: "Enter all 6 digits of the code.",
  verifying: "Verifying…",
  verified: "Code accepted. You are signed in.",
  invalid: "That code is not right. Try again.",
};

function InputOTPControlledDemo() {
  const [code, setCode] = React.useState("");
  const [status, setStatus] = React.useState<Status>("idle");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (status !== "verifying") return;
    const timer = window.setTimeout(() => {
      setStatus(code === "123456" ? "verified" : "invalid");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [status, code]);

  /** The field is disabled while verifying, so give it focus back when the code fails. */
  React.useEffect(() => {
    if (status === "invalid") inputRef.current?.focus();
  }, [status]);

  const reset = () => {
    setCode("");
    setStatus("idle");
    inputRef.current?.focus();
  };

  const busy = status === "verifying" || status === "verified";

  return (
    <form
      className={cn(panel, "grid justify-items-center gap-3 max-w-sm p-6")}
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === 6) {
          setStatus("verifying");
          return;
        }
        setStatus("incomplete");
        inputRef.current?.focus();
      }}
    >
      <Label htmlFor="input-otp-demo-controlled">Two-factor code</Label>
      <InputOTP
        ref={inputRef}
        id="input-otp-demo-controlled"
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={code}
        onChange={(next) => {
          setCode(next);
          setStatus("idle");
        }}
        onComplete={() => setStatus("verifying")}
        disabled={busy}
        aria-invalid={status === "invalid" || status === "incomplete"}
        aria-describedby="input-otp-demo-controlled-status"
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p
        id="input-otp-demo-controlled-status"
        aria-live="polite"
        className={
          status === "invalid" || status === "incomplete"
            ? "text-destructive text-sm"
            : status === "verified"
              ? "font-medium text-foreground text-sm"
              : "text-muted-foreground text-sm"
        }
      >
        {messages[status]}
      </p>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={busy}>
          {status === "verifying" ? "Verifying…" : "Verify"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={reset}>
          Start over
        </Button>
      </div>
    </form>
  );
}

const demos: DemoMap = {
  "input-otp": InputOTPDemo,
  "input-otp-pattern": InputOTPPatternDemo,
  "input-otp-controlled": InputOTPControlledDemo,
};

export default demos;
