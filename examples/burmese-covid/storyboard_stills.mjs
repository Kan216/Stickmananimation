// Renders one still per scene (at the scene's midpoint) from the Explainer composition, so the
// storyboard shows what each shot actually looks like. Bundles once and reuses the browser.
// Run from the repo root: node examples/burmese-covid/storyboard_stills.mjs
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out/storyboard");
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";

const storyboard = JSON.parse(fs.readFileSync(path.join(root, "src/remotion/active-storyboard.json"), "utf8"));
const fps = storyboard.fps;

const serveUrl = await bundle({ entryPoint: path.join(root, "src/remotion/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Explainer", inputProps: {}, browserExecutable });

for (let i = 0; i < storyboard.scenes.length; i++) {
  const sc = storyboard.scenes[i];
  const frame = Math.floor(((sc.start + sc.end) / 2) * fps);
  const output = path.join(outDir, `scene-${String(i + 1).padStart(3, "0")}.png`);
  await renderStill({ composition, serveUrl, output, frame, imageFormat: "png", browserExecutable });
  console.log(`scene ${i + 1}/${storyboard.scenes.length} frame ${frame} -> ${output}`);
}
console.log("STILLS DONE");
