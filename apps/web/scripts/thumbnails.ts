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
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import { getTemplateEntries } from "@evaui/registry/registry";

const VIEWPORT = { width: 1440, height: 900 };
const OUT = fileURLToPath(new URL("../public/templates", import.meta.url));

const BROWSERS = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

const args = process.argv.slice(2);
const urlFlag = args.indexOf("--url");
const origin = (urlFlag === -1 ? "http://localhost:3000" : (args[urlFlag + 1] ?? "")).replace(
  /\/$/,
  ""
);
const only = args.filter((_, i) => urlFlag === -1 || (i !== urlFlag && i !== urlFlag + 1));
const names = getTemplateEntries()
  .map((entry) => entry.item.name)
  .filter((name) => only.length === 0 || only.includes(name));

const browser = BROWSERS.find((path) => path && existsSync(path));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH.");
if (names.length === 0) throw new Error("No matching templates.");
mkdirSync(OUT, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "evaui-thumbnails-"));
const chrome = spawn(
  browser,
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "--enable-unsafe-swiftshader",
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] }
);

/** Chrome prints its DevTools address to stderr once it is ready. */
async function debuggerUrl(): Promise<string> {
  let log = "";
  for await (const chunk of chrome.stderr) {
    log += String(chunk);
    const url = log.match(/DevTools listening on (ws:\/\/\S+)/)?.[1];
    if (url) return url;
  }
  throw new Error(`The browser did not start:\n${log}`);
}

const socket = new WebSocket(await debuggerUrl());
await new Promise((resolve, reject) => {
  socket.onopen = resolve;
  socket.onerror = reject;
});

let nextId = 0;
let session: string | undefined;
const waiting = new Map<number, (message: { result?: unknown; error?: Error }) => void>();
let onLoad = () => {};
socket.onmessage = (event) => {
  const message = JSON.parse(String(event.data));
  if (message.id) waiting.get(message.id)?.(message);
  else if (message.method === "Page.loadEventFired") onLoad();
};
function send<T>(method: string, params: object = {}): Promise<T> {
  const id = ++nextId;
  socket.send(JSON.stringify({ id, method, params, sessionId: session }));
  return new Promise((resolve, reject) => {
    waiting.set(id, ({ result, error }) => {
      waiting.delete(id);
      if (error) reject(new Error(`${method}: ${error.message}`));
      else resolve(result as T);
    });
  });
}

try {
  const { targetId } = await send<{ targetId: string }>("Target.createTarget", {
    url: "about:blank",
  });
  const attached = await send<{ sessionId: string }>("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  session = attached.sessionId;
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    ...VIEWPORT,
    deviceScaleFactor: 1,
    mobile: false,
  });

  for (const name of names) {
    for (const theme of ["dark", "light"]) {
      // next-themes reads this before the first paint.
      const { identifier } = await send<{ identifier: string }>(
        "Page.addScriptToEvaluateOnNewDocument",
        { source: `localStorage.setItem("theme", "${theme}")` }
      );
      const loaded = new Promise<void>((resolve) => {
        onLoad = resolve;
      });
      await send("Page.navigate", { url: `${origin}/view/${name}` });
      await loaded;
      // Let fonts, entrances, and the first shader frames settle.
      await sleep(4000);
      const { data } = await send<{ data: string }>("Page.captureScreenshot", {
        format: "webp",
        quality: 82,
      });
      const file = join(OUT, `${name}-${theme}.webp`);
      writeFileSync(file, Buffer.from(data, "base64"));
      console.log(`✓ ${name}-${theme}.webp (${Math.round((data.length * 0.75) / 1024)} KB)`);
      await send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
    }
  }
} finally {
  if (chrome.kill()) await once(chrome, "exit");
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(0);
