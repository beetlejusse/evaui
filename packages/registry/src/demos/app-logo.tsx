"use client";

import { AppLogo, AppName } from "@/components/ui/app-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Specimen, Specimens, panel } from "./scene";
import type { DemoMap } from "./types";

function AppLogoDemo() {
  return (
    <div className="grid justify-items-center text-center">
      <div className="relative">
        <span className="-inset-10 absolute rounded-full bg-primary/25 blur-3xl" />
        <AppLogo variant="tile" className="relative size-28 shadow-2xl" />
      </div>
      <p className="mt-8 font-semibold text-4xl tracking-tight">
        <AppName fallback="Your app" />
      </p>
      <p className="mt-3 max-w-sm text-pretty text-muted-foreground">
        Read from this page: the icon in its tab and the name in its metadata. In your app, both are
        yours.
      </p>
    </div>
  );
}

function AppLogoSizesDemo() {
  return (
    <Specimens>
      {["size-6", "size-9", "size-14"].map((size) => (
        <Specimen key={size} name={size} className="basis-48">
          <div className="flex items-center gap-5">
            <AppLogo variant="tile" className={size} />
            <AppLogo className={size} />
          </div>
        </Specimen>
      ))}
    </Specimens>
  );
}

function AppLogoHeaderDemo() {
  return (
    <div className={cn(panel, "max-w-2xl overflow-hidden")}>
      <header className="flex items-center gap-2.5 border-b px-4 py-3">
        <AppLogo className="size-7" />
        <AppName fallback="Your app" className="flex-1 truncate font-semibold" />
        <Button size="sm" variant="ghost" className="max-sm:hidden">
          Sign in
        </Button>
        <Button size="sm">Get started</Button>
      </header>
      <div className="grid justify-items-center px-6 py-14 text-center">
        <p className="text-balance font-semibold text-3xl tracking-tight">
          Welcome back to <AppName fallback="your app" />
        </p>
        <p className="mt-3 text-muted-foreground text-sm">Your logo and name, without a prop.</p>
      </div>
    </div>
  );
}

/** Both surfaces ask for the icon that suits them, whatever the page's own theme is. */
function AppLogoSurfacesDemo() {
  return (
    <div className="grid w-full max-w-lg grid-cols-2 overflow-hidden rounded-2xl border">
      {[
        { name: "On light", surface: "bg-white text-neutral-900" },
        { name: "On dark", surface: "bg-neutral-950 text-white" },
      ].map(({ name, surface }) => (
        <div key={name} className={cn("grid justify-items-center gap-4 py-10 text-sm", surface)}>
          <AppLogo className="size-16" />
          {name}
        </div>
      ))}
    </div>
  );
}

const demos: DemoMap = {
  "app-logo": AppLogoDemo,
  "app-logo-header": AppLogoHeaderDemo,
  "app-logo-surfaces": AppLogoSurfacesDemo,
  "app-logo-sizes": AppLogoSizesDemo,
};

export default demos;
