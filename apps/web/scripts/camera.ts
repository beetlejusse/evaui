/**
 * Headless Chrome (or Edge) as a camera, for the scripts that photograph the
 * running site: thumbnails.ts and covers.ts.
 */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const BROWSERS = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

export interface Shot {
  url: string;
  theme: "dark" | "light";
  format: "webp" | "jpeg" | "png";
  /** 0 to 100. PNG has none. */
  quality?: number;
  /**
   * Ask the page for reduced motion, which puts every animation in its final
   * state, so the same page always gives the same picture.
   */
  still?: boolean;
}

export interface Camera {
  take(shot: Shot): Promise<Buffer>;
  close(): Promise<void>;
}

/** Reads `[name…] [--url <origin>]`. The site is expected on port 3000 by default. */
export function readArgs(args = process.argv.slice(2)): { origin: string; only: string[] } {
  const flag = args.indexOf("--url");
  const origin = flag === -1 ? "http://localhost:3000" : (args[flag + 1] ?? "");
  return {
    origin: origin.replace(/\/$/, ""),
    only: args.filter((_, i) => flag === -1 || (i !== flag && i !== flag + 1)),
  };
}

/**
 * Runs in the page: resolves to true once React has taken over the page and
 * every frame in it, or to false after 30 seconds. Until then a page shows
 * its server-rendered state, with nothing typed, drawn, or measured yet.
 */
async function untilInteractive(): Promise<boolean> {
  const started = (node: Element) =>
    Object.keys(node).some((key) => key.startsWith("__reactFiber$"));
  // React starts a page in pieces, and a template is often the last of them:
  // one live element is not enough, every control has to be.
  const ready = (page: Document | null) =>
    [...(page?.querySelectorAll("body *") ?? [])].some(started) &&
    [...(page?.querySelectorAll("a, button, input") ?? [])].every(started);
  for (let i = 0; i < 300; i++) {
    const frames = [...document.querySelectorAll("iframe")].map((frame) => frame.contentDocument);
    if ([document, ...frames].every(ready)) return true;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return false;
}

export async function openCamera(viewport: { width: number; height: number }): Promise<Camera> {
  const browser = BROWSERS.find((path) => path && existsSync(path));
  if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH.");

  const profile = mkdtempSync(join(tmpdir(), "evaui-camera-"));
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

  async function close() {
    if (chrome.kill()) await once(chrome, "exit");
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      // Windows can hold on to the files a little longer. They are in the
      // system's temporary folder, and the pictures are already taken.
    }
  }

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

  try {
    const socket = new WebSocket(await debuggerUrl());
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = reject;
    });

    let nextId = 0;
    // Set once the tab is attached; the first two calls go to the browser itself.
    // biome-ignore lint/style/useConst: read by send() before it is assigned
    let session: string | undefined;
    let onLoad = () => {};
    /** Pages and frames that answered with an error since the last navigation. */
    let failed: string[] = [];
    const waiting = new Map<number, (message: { result?: unknown; error?: Error }) => void>();
    socket.onmessage = (event) => {
      const message = JSON.parse(String(event.data));
      if (message.id) waiting.get(message.id)?.(message);
      else if (message.method === "Page.loadEventFired") onLoad();
      else if (
        message.method === "Network.responseReceived" &&
        message.params.type === "Document"
      ) {
        const { status, url } = message.params.response;
        if (status >= 400) failed.push(`${url} answered ${status}`);
      }
    };
    const send = <T>(method: string, params: object = {}): Promise<T> => {
      const id = ++nextId;
      socket.send(JSON.stringify({ id, method, params, sessionId: session }));
      return new Promise((resolve, reject) => {
        waiting.set(id, ({ result, error }) => {
          waiting.delete(id);
          if (error) reject(new Error(`${method}: ${error.message}`));
          else resolve(result as T);
        });
      });
    };

    const { targetId } = await send<{ targetId: string }>("Target.createTarget", {
      url: "about:blank",
    });
    const attached = await send<{ sessionId: string }>("Target.attachToTarget", {
      targetId,
      flatten: true,
    });
    session = attached.sessionId;
    await send("Page.enable");
    await send("Network.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      ...viewport,
      deviceScaleFactor: 1,
      mobile: false,
    });

    async function open(url: string) {
      const loaded = new Promise<void>((resolve) => {
        onLoad = resolve;
      });
      failed = [];
      const { errorText } = await send<{ errorText?: string }>("Page.navigate", { url });
      if (errorText) throw new Error(`${url} did not open (${errorText}). Is the site running?`);
      await loaded;
    }

    return {
      close,
      async take({ url, theme, format, quality, still = false }) {
        await send("Emulation.setEmulatedMedia", {
          features: [{ name: "prefers-reduced-motion", value: still ? "reduce" : "no-preference" }],
        });
        // next-themes reads the theme before the first paint. The sheet hides
        // the badge `next dev` puts in the corner of every page and frame.
        const { identifier } = await send<{ identifier: string }>(
          "Page.addScriptToEvaluateOnNewDocument",
          {
            source: `localStorage.setItem("theme", "${theme}");
              addEventListener("DOMContentLoaded", () => {
                const style = document.createElement("style");
                style.textContent = "nextjs-portal { display: none }";
                document.head.append(style);
              });`,
          }
        );
        await open(url);
        // A dev server can stumble while it compiles a page for the first time.
        if (failed.length > 0) await open(url);
        if (failed.length > 0) throw new Error(failed.join("\n"));

        const { result, exceptionDetails } = await send<{
          result: { value?: boolean; description?: string };
          exceptionDetails?: { text: string };
        }>("Runtime.evaluate", {
          expression: `(${untilInteractive})()`,
          awaitPromise: true,
          returnByValue: true,
        });
        if (exceptionDetails) {
          throw new Error(`${url}: ${result.description ?? exceptionDetails.text}`);
        }
        if (!result.value) throw new Error(`${url} loaded, but its scripts never started.`);
        // Let fonts, entrances, and the first shader frames settle.
        await sleep(still ? 1500 : 4000);
        // With nothing moving, a background tab stops drawing and the picture
        // would show an old frame. In front, it draws the current one.
        await send("Page.bringToFront");
        await send("Runtime.evaluate", {
          expression:
            "new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))",
          awaitPromise: true,
        });
        const { data } = await send<{ data: string }>("Page.captureScreenshot", {
          format,
          quality,
        });
        await send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
        return Buffer.from(data, "base64");
      },
    };
  } catch (error) {
    await close();
    throw error;
  }
}
