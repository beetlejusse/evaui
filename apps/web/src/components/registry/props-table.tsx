import type { PropDef } from "@evaui/registry";

export function PropsTable({ props }: { props: PropDef[] }) {
  const hasRequired = props.some((prop) => prop.required);

  return (
    <div>
      {/* Focusable so keyboard users can scroll the table sideways on narrow screens. */}
      <div
        role="region"
        aria-label="Props"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must take focus to be scrolled by keyboard (WCAG 2.1.1)
        tabIndex={0}
        className="w-full overflow-x-auto rounded-xl border border-border focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">Component props</caption>
          <thead>
            <tr className="bg-muted/50 text-start">
              <th scope="col" className="px-4 py-2.5 text-start font-medium text-foreground">
                Prop
              </th>
              <th scope="col" className="px-4 py-2.5 text-start font-medium text-foreground">
                Type
              </th>
              <th scope="col" className="px-4 py-2.5 text-start font-medium text-foreground">
                Default
              </th>
              <th scope="col" className="px-4 py-2.5 text-start font-medium text-foreground">
                Description
              </th>
            </tr>
          </thead>
          <tbody>
            {props.map((prop) => (
              <tr key={prop.name} className="border-border border-t align-top">
                <td className="whitespace-nowrap px-4 py-3 font-medium font-mono text-foreground text-xs">
                  {prop.name}
                  {prop.required ? (
                    <>
                      <span aria-hidden className="ms-1 text-destructive">
                        *
                      </span>
                      <span className="sr-only"> (required)</span>
                    </>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  {/* `anywhere` lets long types break, so the column cannot force a wide table. */}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-muted-foreground text-xs [overflow-wrap:anywhere]">
                    {prop.type}
                  </code>
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-muted-foreground text-xs">
                  {prop.default ?? "—"}
                </td>
                <td className="min-w-56 px-4 py-3 text-pretty text-muted-foreground">
                  {prop.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasRequired ? (
        <p className="mt-2 text-muted-foreground text-xs">
          <span aria-hidden className="text-destructive">
            *
          </span>{" "}
          Required
        </p>
      ) : null}
    </div>
  );
}
