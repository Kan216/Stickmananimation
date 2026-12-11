// Renders one still per scene from the Explainer composition, so the storyboard shows what each
// shot actually looks like. The still is taken 85% of the way through the scene, so assets cued
// to a late word have already popped in. Bundles once and reuses the browser.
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
  // 85% through the scene, but never before the last cued asset has landed (its drop takes ~1 s)
  const dur = sc.end - sc.start;
  const lastCue = Math.max(0, ...(sc.props || []).map((p) => p.at ?? 0));
  const t = Math.min(dur - 0.1, Math.max(0.85 * dur, lastCue + 1.2));
  const frame = Math.floor((sc.start + t) * fps);
  const output = path.join(outDir, `scene-${String(i + 1).padStart(3, "0")}.png`);
  await renderStill({ composition, serveUrl, output, frame, imageFormat: "png", browserExecutable });
  console.log(`scene ${i + 1}/${storyboard.scenes.length} frame ${frame} -> ${output}`);
}
console.log("STILLS DONE");
