// Renders the frames listed in <out>/jobs.json with one bundle and one browser.
import { existsSync, readFileSync, readdirSync, rmSync, unlinkSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(path.join(process.cwd(), "package.json"));
const { bundle } = require("@remotion/bundler");
const { openBrowser, renderStill, selectComposition } = require("@remotion/renderer");

const out = process.argv[2];
const jobs = JSON.parse(readFileSync(path.join(out, "jobs.json"), "utf8"));
// The headless-shell build, not full Chromium: that one drops layers and repeats tiles in about 1 frame in 15.
const root = "/opt/pw-browsers";
const local = existsSync(root) ? readdirSync(root).filter((d) => /^chromium_headless_shell-\d+$/.test(d)).map((d) => path.join(root, d, "chrome-headless-shell-linux64", "chrome-headless-shell")).find(existsSync) : undefined;
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE ?? local ?? null;
const chromiumOptions = { gl: "swangle" };
const envVariables = { REMOTION_EPISODE: process.env.REMOTION_EPISODE };
// Link to public/ instead of copying it, and remove the bundle afterwards: copies of the sound and pictures
// are over half a gigabyte each and once filled the disk in the middle of a render.
const serveUrl = await bundle({ entryPoint: path.resolve("src/mystery/index.ts"), symlinkPublicDir: true });
process.on("exit", () => {
  if (!path.basename(serveUrl).startsWith("remotion-webpack-bundle-")) return;
  if (existsSync(path.join(serveUrl, "public"))) unlinkSync(path.join(serveUrl, "public")); // the link, never what it points to
  rmSync(serveUrl, { recursive: true, force: true });
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1));
const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions });
const composition = await selectComposition({ serveUrl, id: "Episode", puppeteerInstance: browser, browserExecutable, chromiumOptions, envVariables });
const queue = [...jobs];
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let j = queue.shift(); j; j = queue.shift()) {
    const t0 = Date.now();
    await renderStill({ serveUrl, composition, frame: j.frame, output: path.resolve(out, `${j.name}.jpg`), imageFormat: "jpeg", jpegQuality: 90, puppeteerInstance: browser, browserExecutable, chromiumOptions, envVariables });
    console.log(`${j.name} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
}));
await browser.close({ silent: true });
