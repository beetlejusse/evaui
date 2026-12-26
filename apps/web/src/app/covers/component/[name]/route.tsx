import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { type RegistryEntry, getEntryByName, getPublicEntries } from "@evaui/registry/registry";
import { ImageResponse } from "next/og";
import type { ThemedToken } from "shiki";

import { firstSentence } from "@/lib/first-sentence";
import { highlightTokens } from "@/lib/highlight";
import { installCommand } from "@/lib/install";

/*
 * The share cover of every component, drawn from its registry entry while the
 * site builds: name, first sentence, install command, and one of its usage
 * examples. A new component gets one by being in the registry.
 *
 * The background is a picture of the frame the other covers use, taken by
 * `bun run covers frame`. Everything on top goes through ImageResponse, which
 * knows a subset of CSS (flexbox only, no variables, no oklch), so the dark
 * theme's tokens are repeated here as hex.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getPublicEntries().map((entry) => ({ name: entry.item.name }));
}

const color = {
  foreground: "#f8f8f9",
  brand: "#ff5f78",
  muted: "#a5a2ae",
  card: "#151419",
  border: "rgba(255, 255, 255, 0.1)",
};

/** What fits in the code card. A longer line fades out; a longer snippet runs off the bottom. */
const MAX_LINES = 17;
const MAX_COLUMNS = 53;

/** Shared by every cover in this process: the files never change during a build. */
const assets = Promise.all([
  readFile(join(process.cwd(), "public/covers/frame.png")),
  readFile(join(process.cwd(), "src/assets/fonts/bricolage-grotesque-96pt-bold.ttf")),
  readFile(join(process.cwd(), "src/assets/fonts/geist-regular.ttf")),
  readFile(join(process.cwd(), "src/assets/fonts/jetbrains-mono-regular.ttf")),
]);

/**
 * Text the code font can draw. For anything else, such as the Arabic in an RTL
 * example, ImageResponse downloads a font during the build and may fail on it.
 */
const DRAWABLE = /^[\n -ſ–—‘’“”•…←↑→↓⌘⌥]*$/;

const isCut = (line: string) => line.length > MAX_COLUMNS;

/** The example that shows the most with the least cut off; the first one on a tie. */
function pickExample({ examples = [] }: RegistryEntry) {
  const score = (code: string) => {
    const lines = code.split("\n");
    const below = Math.max(0, lines.length - MAX_LINES);
    const shown = lines.length - below;
    return shown - 2 * below - 3 * lines.filter(isCut).length;
  };
  const drawable = examples.filter(({ title, code }) => DRAWABLE.test(title + code));
  return drawable.reduce<(typeof examples)[number] | undefined>(
    (best, example) => (best && score(best.code) >= score(example.code) ? best : example),
    undefined
  );
}

/**
 * Only the part of the code that shows. Clipping it with `overflow: hidden`
 * looks the same, but masks every token and takes seconds per cover.
 */
function visible(lines: ThemedToken[][], isTall: boolean): ThemedToken[][] {
  // One more line and two more columns than fit, to fill the card to its edge.
  return lines.slice(0, isTall ? MAX_LINES + 1 : MAX_LINES).map((tokens) => {
    let left = MAX_COLUMNS + 2;
    return tokens.flatMap((token) => {
      const content = token.content.slice(0, left);
      left -= content.length;
      return content ? [{ ...token, content }] : [];
    });
  });
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const entry = getEntryByName((await params).name);
  if (!entry || entry.hidden) return new Response(null, { status: 404 });

  const { item } = entry;
  const [frame, bricolage, geist, jetbrains] = await assets;
  const example = pickExample(entry);
  const source = example?.code.split("\n") ?? [];
  const isTall = source.length > MAX_LINES;
  const lines = example ? visible(await highlightTokens(example.code), isTall) : [];

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", color: color.foreground }}>
      <img
        src={`data:image/png;base64,${frame.toString("base64")}`}
        alt=""
        width={1200}
        height={630}
        style={{ position: "absolute", inset: 0 }}
      />

      <div
        style={{
          position: "absolute",
          left: 62,
          top: 64,
          width: 500,
          height: 550,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Bricolage",
            fontSize: 76,
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
          }}
        >
          <span>{item.title}</span>
          <span style={{ color: color.brand }}>component.</span>
        </div>
        <div style={{ marginTop: 24, fontSize: 24, lineHeight: 1.4, color: color.muted }}>
          {firstSentence(item.description)}
        </div>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            alignItems: "center",
            height: 48,
            marginTop: 30,
            padding: "0 16px",
            border: `1px solid ${color.border}`,
            borderRadius: 18,
            backgroundColor: color.card,
            fontFamily: "JetBrains",
            fontSize: 15,
          }}
        >
          {installCommand(item.name)}
        </div>
      </div>

      {example ? (
        <div
          style={{
            position: "absolute",
            left: 592,
            top: 84,
            width: 562,
            height: 530,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              height: isTall ? "100%" : "auto",
              border: `1px solid ${color.border}`,
              borderBottomWidth: isTall ? 0 : 1,
              borderRadius: isTall ? "25px 25px 0 0" : 25,
              backgroundColor: color.card,
              fontFamily: "JetBrains",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                height: 44,
                padding: "0 24px",
                borderBottom: `1px solid ${color.border}`,
                fontSize: 14,
                color: color.muted,
              }}
            >
              {example.title}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                padding: "18px 24px",
                fontSize: 16,
              }}
            >
              {lines.map((tokens, line) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a static snippet, drawn once
                <div key={line} style={{ display: "flex", height: 25, whiteSpace: "pre" }}>
                  {tokens.map((token) => (
                    <span
                      key={token.offset}
                      // Without this a long line squeezes its tokens onto each other.
                      style={{ flexShrink: 0, color: token.color, whiteSpace: "pre" }}
                    >
                      {token.content}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            {source.some(isCut) ? (
              <div
                style={{
                  position: "absolute",
                  top: 45,
                  right: 0,
                  // Clear of the rounded corner, where there is no code either.
                  bottom: isTall ? 0 : 18,
                  width: 56,
                  backgroundImage: `linear-gradient(to right, rgba(21, 20, 25, 0), ${color.card})`,
                }}
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </div>,
    {
      width: 1200,
      height: 630,
      // The default is a year, which would outlive a change to the design.
      headers: { "Cache-Control": "public, max-age=86400" },
      fonts: [
        { name: "Geist", data: geist, weight: 400 },
        { name: "Bricolage", data: bricolage, weight: 700 },
        { name: "JetBrains", data: jetbrains, weight: 400 },
      ],
    }
  );
}
