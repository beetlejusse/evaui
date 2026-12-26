# Contributing to EvaUI

Thank you for helping to improve EvaUI. This guide takes you from finding something to work on to opening a pull request.

- [Ways to contribute](#ways-to-contribute)
- [Set up your copy](#set-up-your-copy)
- [Find your way around](#find-your-way-around)
- [Change a component](#change-a-component)
- [Add a component](#add-a-component)
- [Add a block](#add-a-block)
- [Add a template](#add-a-template)
- [Code guidelines](#code-guidelines)
- [Check your work](#check-your-work)
- [Commit your changes](#commit-your-changes)
- [Open a pull request](#open-a-pull-request)

## Ways to contribute

- **Report a bug.** [Open an issue](https://github.com/beetlejusse/evaui/issues) with the name of the component, block or template, the steps to reproduce the problem, what you expected and what happened instead. Include your browser, and a screenshot or recording if the problem is visual.
- **Suggest an addition.** Propose a component, block, template or feature. Open an issue that describes the problem it solves and how you would use it.
- **Improve the documentation.** Typos, unclear explanations and missing examples are all worth fixing.
- **Send code.** Small fixes can go straight to a pull request. For a new component, block or template, or any larger change, open an issue first so we can agree on the approach before you spend time on it.

## Set up your copy

You need [Git](https://git-scm.com), [Node.js](https://nodejs.org) 20 or later and [Bun](https://bun.sh) 1.1.22 or later.

1. [Fork the repository](https://github.com/beetlejusse/evaui/fork) on GitHub.

2. Clone your fork, replacing `YOUR-USERNAME` with your GitHub username:

   ```bash
   git clone -c core.autocrlf=false https://github.com/YOUR-USERNAME/evaui.git
   cd evaui
   ```

   The `core.autocrlf=false` option keeps line endings as LF. Without it, Git for Windows may convert them to CRLF, and the lint check then reports almost every file.

3. Add the original repository as `upstream`, so you can pull in new changes later:

   ```bash
   git remote add upstream https://github.com/beetlejusse/evaui.git
   ```

4. Install the dependencies and start the development servers:

   ```bash
   bun install
   bun run dev
   ```

   The main site runs at [localhost:3000](http://localhost:3000) and the documentation at [localhost:3001](http://localhost:3001).

5. Create a branch for your work:

   ```bash
   git switch -c fix/dialog-focus
   ```

## Find your way around

EvaUI is a monorepo managed with Bun workspaces and Turborepo.

| Path | What it contains |
| --- | --- |
| `apps/web` | The main site: landing page, components, blocks, templates and themes |
| `apps/docs` | The documentation site, written in MDX |
| `packages/registry` | The components, blocks and templates, with their demos and manifest entries |
| `packages/registry-build` | The scripts that build and check the registry |
| `packages/schema` | The schemas that registry items are validated against |

Most contributions happen in `packages/registry/src`:

| Path | What it contains |
| --- | --- |
| `ui/` | Components, one file each |
| `demos/` | Live previews shown on each component's page |
| `blocks/` | Blocks: page sections built from components, one file each |
| `templates/` | Templates: whole pages, one folder each |
| `manifest/` | The title, description and dependencies of every item, plus props and examples for components |
| `registry.ts` | The complete list of items, including a few components that are defined directly in this file |

Two outputs are generated, so do not edit them by hand:

- `packages/registry/src/styles.gen.css` is built from the manifest. Commit it when it changes.
- `public/r/` inside each app holds the registry files that get served. Git ignores it.

## Change a component

1. Edit the component in `packages/registry/src/ui`.
2. If you changed its props, behavior or dependencies, update its manifest entry to match.
3. If you changed how it is used, update its demos and the example code in the manifest.
4. Look at the component's page on your local site in both light and dark themes.

Blocks and templates work the same way, without props or demos. Edit the source in `blocks` or `templates`, then update its entry in `manifest/blocks.ts` or `manifest/templates.ts` if its dependencies changed.

## Add a component

This example adds a component called `status-dot`. Use lowercase words joined by hyphens for the name, and use the same name in every step.

1. **Write the component** in `packages/registry/src/ui/status-dot.tsx`:

   ```tsx
   import * as React from "react";

   import { cn } from "@/lib/utils";

   export type StatusDotProps = React.ComponentPropsWithoutRef<"span">;

   /** A small dot with a label that shows the state of something. */
   const StatusDot = React.forwardRef<HTMLSpanElement, StatusDotProps>(
     ({ className, children, ...props }, ref) => (
       <span
         ref={ref}
         data-slot="status-dot"
         className={cn("inline-flex items-center gap-2 text-sm", className)}
         {...props}
       >
         <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
         {children}
       </span>
     )
   );
   StatusDot.displayName = "StatusDot";

   export { StatusDot };
   ```

2. **Write its demos** in `packages/registry/src/demos/status-dot.tsx`. The demo named after the component is the main preview. Every other demo needs an example with the same name in the manifest.

   ```tsx
   "use client";

   import { StatusDot } from "@/components/ui/status-dot";

   import type { DemoMap } from "./types";

   function StatusDotDemo() {
     return <StatusDot>Online</StatusDot>;
   }

   function StatusDotMutedDemo() {
     return <StatusDot className="text-muted-foreground">Away</StatusDot>;
   }

   const demos: DemoMap = {
     "status-dot": StatusDotDemo,
     "status-dot-muted": StatusDotMutedDemo,
   };

   export default demos;
   ```

3. **Register the demos** in `packages/registry/src/demos/index.ts`, in alphabetical order:

   ```ts
   "status-dot": () => import("./status-dot"),
   ```

4. **Describe the component** by adding an entry to the file in `packages/registry/src/manifest` that fits it best, such as `display.ts`:

   ```ts
   {
     category: "feedback",
     item: uiItem({
       name: "status-dot",
       title: "Status Dot",
       description: "A small dot with a label that shows the state of something.",
       registryDependencies: ["@evaui/utils"],
     }),
     props: [
       {
         name: "children",
         type: "ReactNode",
         description: "The label shown beside the dot.",
       },
     ],
     examples: [
       {
         name: "status-dot-muted",
         title: "Muted",
         description: "Quieter text for a less important state.",
         code: `<StatusDot className="text-muted-foreground">Away</StatusDot>`,
       },
     ],
   },
   ```

   List every npm package the component imports in `dependencies`, except `react` and `react-dom`. List every EvaUI item it imports in `registryDependencies`; `cn` comes from `@evaui/utils`.

5. **Check the component** on its own:

   ```bash
   bun run --filter=@evaui/registry-build check status-dot
   ```

6. **Look at the result** at `localhost:3000/components/status-dot`.

   The preview people see when the page is shared is drawn for you, from the first sentence of the description and one of the examples. It is at `localhost:3000/covers/component/status-dot`.

## Add a block

A block is one page section in one file, such as a hero or a pricing table. This example adds a block called `quote-panel`.

1. **Write the block** in `packages/registry/src/blocks/quote-panel.tsx`. It must be the default export and work without any props:

   ```tsx
   import { Button } from "@/components/ui/button";

   /** One customer quote with a link to the full story. */
   export default function QuotePanel() {
     return (
       <section aria-labelledby="quote-title" className="bg-background py-16 text-foreground">
         <div className="mx-auto max-w-3xl px-6">
           <h2 id="quote-title" className="font-semibold text-2xl">
             We ship twice as often as we did last year.
           </h2>
           <Button asChild className="mt-6">
             <a href="/customers">Read the story</a>
           </Button>
         </div>
       </section>
     );
   }
   ```

2. **Register it** in `packages/registry/src/blocks/index.ts`, next to similar blocks:

   ```ts
   "quote-panel": () => import("./quote-panel"),
   ```

3. **Describe it** in `packages/registry/src/manifest/blocks.ts`. The first value is the category it is listed under:

   ```ts
   block("testimonials", {
     name: "quote-panel",
     title: "Quote panel",
     description: "One customer quote with a link to the full story.",
     registryDependencies: ["@evaui/button"],
   }),
   ```

4. **Check it** with `bun run --filter=@evaui/registry-build check quote-panel`, then look at it at `localhost:3000/blocks#quote-panel`.

## Add a template

A template is a whole page in its own folder. It has a short `page.tsx` and one or more parts that hold the content. This example adds a template called `press-kit`.

1. **Write the parts** in `packages/registry/src/templates/press-kit`. This example has one, `press-kit-screen.tsx`, which exports `PressKitScreen`.

2. **Write the page** in `packages/registry/src/templates/press-kit/page.tsx`. Import parts by their installed path, `@/components/<template>/<part>`:

   ```tsx
   import { PressKitScreen } from "@/components/press-kit/press-kit-screen";

   export default function PressKitPage() {
     return <PressKitScreen />;
   }
   ```

3. **Register it** in `packages/registry/src/templates/index.ts`:

   ```ts
   "press-kit": () => import("./press-kit/page"),
   ```

4. **Describe it** in `packages/registry/src/manifest/templates.ts`. `route` is the address the page gets in the user's project, and `parts` lists every file in the folder except `page.tsx`:

   ```ts
   template("marketing", {
     name: "press-kit",
     title: "Press kit",
     description: "Logos, screenshots and company facts for journalists.",
     route: "press",
     parts: ["press-kit-screen"],
     registryDependencies: ["@evaui/button"],
   }),
   ```

5. **Check it** with `bun run --filter=@evaui/registry-build check press-kit`, then look at it at `localhost:3000/templates/press-kit`.

6. **Take its pictures** while `bun run dev` is running. You need Chrome or Edge installed. The first command makes the gallery images, and the second makes the preview people see when the page is shared:

   ```bash
   cd apps/web
   bun run thumbnails press-kit
   bun run covers template-press-kit
   ```

   Commit the images it creates in `apps/web/public`.

A template can also use blocks. Import them from `@/components/<block>` and list them in `registryDependencies`.

## Code guidelines

People copy these files straight into their own projects, so each one has to work outside this repository.

- **Imports.** Import only `react`, `react-dom`, npm packages listed in the manifest, `@/lib/utils` and other EvaUI items through their `@/components` path. Relative imports break after installation.
- **Accessibility.** Everything must work with a keyboard, show a visible focus state and have accessible names. Use a Radix UI primitive when one fits the pattern.
- **Motion.** Respect `prefers-reduced-motion`. Define custom keyframes in the `css` field of the manifest entry and use them through an `animate-[name_…]` class, because keyframes used any other way are lost on installation.
- **Styling.** Use theme tokens such as `bg-primary` and `text-muted-foreground` so everything follows the user's theme. Components should accept a `className` and merge it with `cn`.
- **Client components.** Add `"use client"` at the top of a file that uses state, effects, event handlers or browser APIs.

## Check your work

Run these from the root of the repository before you open a pull request:

| Command | What it checks |
| --- | --- |
| `bun run lint` | Formatting and code quality, using Biome |
| `bun run typecheck` | TypeScript types |
| `bun run test` | The registry build, its dependencies, and that every demo, block and template renders |
| `bun run registry:validate` | That every item matches the shadcn registry format |

To fix formatting in the files you changed, pass their paths to Biome:

```bash
bunx biome check --write packages/registry/src/ui/status-dot.tsx
```

If you added or changed `css` or `cssVars` in the manifest, regenerate the stylesheet and commit the result:

```bash
bun run registry:build
```

Your change should not introduce new errors. If a check already fails on `main` for an unrelated reason, mention that in your pull request instead of fixing it there.

## Commit your changes

Commit messages follow the [Conventional Commits](https://www.conventionalcommits.org) format: a type, the part of the project in parentheses, and a short summary.

```text
feat(registry): add status dot
fix(web): keep the search dialog open while typing
fix(docs): correct the install command
```

Use `feat` for something new, `fix` for a correction and `chore` for maintenance. The usual scopes are `registry`, `registry-build`, `web` and `docs`. Keep each commit to one change.

## Open a pull request

1. Bring your branch up to date with `main`:

   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. Push the branch to your fork:

   ```bash
   git push -u origin fix/dialog-focus
   ```

3. Open a pull request against `main` in `beetlejusse/evaui`. In the description, include:

   - what changed and why
   - a link to the related issue, if there is one
   - screenshots or a recording for anything visual, in light and dark themes
   - how you tested it

Keep a pull request to one topic so it is easier to review. If a reviewer asks for changes, push new commits to the same branch and the pull request updates itself.
