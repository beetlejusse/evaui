# EvaUI

## Introduction

EvaUI is an open-source collection of more than 100 accessible, animated React components, from buttons, forms and dialogs to charts, animated backgrounds and AI chat interfaces. They are built with TypeScript and Tailwind CSS v4, and many of the interactive ones use Radix UI primitives.

EvaUI is not an npm package. It is a [shadcn registry](https://ui.shadcn.com/docs/registry): when you add a component, the shadcn CLI copies its source code into your project. You can read it, edit it and restyle it like any other file you wrote, and updates never arrive unless you ask for them.

Browse the components at [evaui.tech](https://evaui.tech) and read the documentation at [docs.evaui.tech](https://docs.evaui.tech).

## Setup

### Add EvaUI to your project

You need a React project that uses Tailwind CSS v4. The commands below use Bun. With npm, replace `bunx` with `npx`.

1. Initialize shadcn, if your project does not have a `components.json` file yet:

   ```bash
   bunx shadcn@latest init
   ```

2. Register EvaUI by adding `registries` to your `components.json`. Keep everything else in the file as it is:

   ```json
   {
     "registries": {
       "@evaui": "https://evaui.tech/r/{name}.json"
     }
   }
   ```

3. Add a component:

   ```bash
   bunx shadcn@latest add @evaui/button
   ```

4. Import it and use it:

   ```tsx
   import { Button } from "@/components/ui/button";

   export function Example() {
     return <Button>Get started</Button>;
   }
   ```

### Run EvaUI locally

You need [Git](https://git-scm.com), [Node.js](https://nodejs.org) 20 or later and [Bun](https://bun.sh) 1.1.22 or later.

1. Clone the repository and install its dependencies:

   ```bash
   git clone https://github.com/beetlejusse/EVA-ui.git
   cd EVA-ui
   bun install
   ```

2. Start the development servers:

   ```bash
   bun run dev
   ```

3. Open the sites in your browser:

   | Site | Address |
   | --- | --- |
   | Main site and component gallery | [localhost:3000](http://localhost:3000) |
   | Documentation | [localhost:3001](http://localhost:3001) |

No environment variables are required. If you want the documentation links on the main site to open your local copy, create `apps/web/.env.local` with this line and restart the servers:

```bash
NEXT_PUBLIC_DOCS_URL=http://localhost:3001
```
