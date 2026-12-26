"use client";

import { cn } from "@/lib/utils";
import {
  AirplaneModeIcon,
  BluetoothIcon,
  Moon02Icon,
  Wifi01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import { SettingRow, Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

const radios = [
  { id: "wifi", label: "Wi-Fi", on: "Harbor Studio", icon: Wifi01Icon },
  { id: "bluetooth", label: "Bluetooth", on: "2 devices connected", icon: BluetoothIcon },
  { id: "airplane", label: "Airplane mode", on: "All radios are off", icon: AirplaneModeIcon },
  { id: "quiet", label: "Do not disturb", on: "Until 08:00 tomorrow", icon: Moon02Icon },
] as const;

function SwitchDemo() {
  const [state, setState] = React.useState<Record<string, boolean>>({ wifi: true, quiet: true });

  const toggle = (id: string, on: boolean) =>
    setState((current) => {
      // Airplane mode takes the radios down with it, and any radio brings it back.
      if (id === "airplane" && on)
        return { ...current, airplane: true, wifi: false, bluetooth: false };
      if (id !== "quiet" && on) return { ...current, [id]: true, airplane: false };
      return { ...current, [id]: on };
    });

  return (
    <ul className={cn(panel, "max-w-sm overflow-hidden")}>
      {radios.map(({ id, label, on, icon }) => (
        <li key={id} className="flex items-center gap-4 px-4 py-3.5 not-last:border-b">
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-xl transition-colors duration-150",
              state[id] ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            )}
          >
            <HugeiconsIcon icon={icon} strokeWidth={2} aria-hidden="true" className="size-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <Label htmlFor={`switch-demo-${id}`}>{label}</Label>
            <p className="mt-1 truncate text-muted-foreground text-xs">{state[id] ? on : "Off"}</p>
          </div>
          <Switch
            id={`switch-demo-${id}`}
            checked={Boolean(state[id])}
            onCheckedChange={(next) => toggle(id, next)}
          />
        </li>
      ))}
    </ul>
  );
}

function SwitchSizesDemo() {
  return (
    <Specimens className="max-w-md">
      <Specimen name="sm" className="basis-40">
        <Switch size="sm" defaultChecked aria-label="Small" />
      </Specimen>
      <Specimen name="default" className="basis-40">
        <Switch defaultChecked aria-label="Default" />
      </Specimen>
    </Specimens>
  );
}

const settings = [
  {
    id: "mentions",
    title: "Mentions",
    description: "Notify me when someone mentions me in a comment.",
    defaultChecked: true,
    disabled: false,
  },
  {
    id: "digest",
    title: "Weekly digest",
    description: "A summary of activity in your workspaces, every Monday.",
    defaultChecked: false,
    disabled: false,
  },
  {
    id: "security",
    title: "Security alerts",
    description: "Sign-ins from new devices. Required for workspace owners.",
    defaultChecked: true,
    disabled: true,
  },
];

function SwitchSettingsDemo() {
  return (
    <div className="w-full max-w-md divide-y rounded-lg border">
      {settings.map((setting) => {
        const id = `switch-demo-setting-${setting.id}`;
        return (
          <div key={setting.id} className="flex items-center justify-between gap-6 p-4">
            <div className="grid gap-1.5">
              <Label htmlFor={id}>{setting.title}</Label>
              <p id={`${id}-description`} className="text-muted-foreground text-sm">
                {setting.description}
              </p>
            </div>
            <Switch
              id={id}
              name={setting.id}
              defaultChecked={setting.defaultChecked}
              disabled={setting.disabled}
              aria-describedby={`${id}-description`}
            />
          </div>
        );
      })}
    </div>
  );
}

function SwitchControlledDemo() {
  const [enabled, setEnabled] = React.useState(false);

  return (
    <SettingRow
      title={<Label htmlFor="switch-demo-two-factor">Two-factor authentication</Label>}
      detail={
        <span aria-live="polite">
          {enabled
            ? "On. Signing in also asks for a code."
            : "Off. Only your password protects your account."}
        </span>
      }
    >
      <Switch id="switch-demo-two-factor" checked={enabled} onCheckedChange={setEnabled} />
    </SettingRow>
  );
}

const demos: DemoMap = {
  switch: SwitchDemo,
  "switch-sizes": SwitchSizesDemo,
  "switch-settings": SwitchSettingsDemo,
  "switch-controlled": SwitchControlledDemo,
};

export default demos;
