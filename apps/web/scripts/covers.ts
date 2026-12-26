/**
 * `bun run covers [name…]`: take the pictures shown when a link is shared.
 *
 * Opens `/view/cover/<name>` on a running site in headless Chrome (or Edge)
 * and saves a 1200×630 JPEG to `public/covers/`; the docs cover goes to the
 * docs app. `frame` is the empty frame, which the covers of the components
 * are drawn on during the site build (src/app/covers/component), so those
 * need no pictures of their own. The words and artwork live in `src/components/covers/`. Template
 * covers use the gallery's pictures, so run `bun run thumbnails` before this
 * when a template has changed. Start the site first, and pass `--url` when it
 * is not on http://localhost:3000:
 *
 *   bun run covers
 *   bun run covers --url http://localhost:3002 blocks template-waitlist
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { FRAME, coverNames } from "../src/components/covers/covers";
import { openCamera, readArgs } from "./camera";

const OUT = fileURLToPath(new URL("../public/covers", import.meta.url));
const DOCS_COVER = fileURLToPath(new URL("../../docs/public/cover.jpg", import.meta.url));

const { origin, only } = readArgs();
const unknown = only.filter((name) => !coverNames.includes(name));
if (unknown.length > 0) {
  throw new Error(`No cover named ${unknown.join(", ")}. Choose from: ${coverNames.join(", ")}`);
}
mkdirSync(OUT, { recursive: true });

const camera = await openCamera({ width: 1200, height: 630 });
try {
  for (const name of only.length > 0 ? only : coverNames) {
    const url = `${origin}/view/cover/${name}`;
    // The frame is drawn over and saved again, so it stays lossless.
    const image = await camera.take(
      name === FRAME
        ? { url, theme: "dark", format: "png", still: true }
        : { url, theme: "dark", format: "jpeg", quality: 90, still: true }
    );
    const file =
      name === "docs" ? DOCS_COVER : join(OUT, `${name}.${name === FRAME ? "png" : "jpg"}`);
    writeFileSync(file, image);
    console.log(`✓ ${name} (${Math.round(image.length / 1024)} KB)`);
  }
} finally {
  await camera.close();
}
process.exit(0);
