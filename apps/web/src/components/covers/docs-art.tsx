import { Terminal, TerminalCommand, TerminalOutput } from "@evaui/registry/ui/terminal";

import { CodeBlock } from "@/components/registry/code-block";
import { highlight } from "@/lib/highlight";
import { installCommand } from "@/lib/install";

const config = `{
  "registries": {
    "@evaui": "https://evaui.tech/r/{name}.json"
  }
}`;

/** The whole setup guide in two pictures: one line of config, one command. */
export async function DocsArt() {
  return (
    <div className="absolute inset-y-0 end-10 grid w-[36rem] content-center gap-4 pt-10">
      <CodeBlock
        code={config}
        html={await highlight(config, "json")}
        filename="components.json"
        className="my-0 rounded-2xl text-lg"
      />
      <Terminal title="terminal" className="rounded-2xl text-lg">
        <TerminalCommand>{installCommand("button")}</TerminalCommand>
        <TerminalOutput delay={0.3}>
          <span className="text-brand-text">✔</span> Created 1 file
        </TerminalOutput>
        <TerminalOutput delay={0.1}>{"  components/ui/button.tsx"}</TerminalOutput>
      </Terminal>
    </div>
  );
}
