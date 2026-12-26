/**
 * `bun run thumbnails [name…]`: take the template gallery's pictures.
 *
 * Opens `/view/<template>` on a running site in headless Chrome (or Edge) and
 * saves one WebP per theme to `public/templates/`. Start the site first, and
 * pass `--url` when it is not on http://localhost:3000:
 *
 *   bun run thumbnails
 *   bun run thumbnails --url http://localhost:3002 saas-landing
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { getTemplateEntries } from "@evaui/registry/registry";

import { openCamera, readArgs } from "./camera";

const OUT = fileURLToPath(new URL("../public/templates", import.meta.url));

const { origin, only } = readArgs();
const names = getTemplateEntries()
  .map((entry) => entry.item.name)
  .filter((name) => only.length === 0 || only.includes(name));
if (names.length === 0) throw new Error("No matching templates.");
mkdirSync(OUT, { recursive: true });

const camera = await openCamera({ width: 1440, height: 900 });
try {
  for (const name of names) {
    for (const theme of ["dark", "light"] as const) {
      const image = await camera.take({
        url: `${origin}/view/${name}`,
        theme,
        format: "webp",
        quality: 82,
      });
      writeFileSync(join(OUT, `${name}-${theme}.webp`), image);
      console.log(`✓ ${name}-${theme}.webp (${Math.round(image.length / 1024)} KB)`);
    }
  }
} finally {
  await camera.close();
}
process.exit(0);
