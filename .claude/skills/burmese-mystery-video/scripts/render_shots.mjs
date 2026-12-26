// Draws shots one by one, each to its own file, with one bundle. Called by render.py.
//   node render_shots.mjs <jobs.json>   jobs: { slug, scale, crf, shots: [{ id, from, to, file, world }], thumb }
import { existsSync, readFileSync, readdirSync, rmSync, unlinkSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(path.join(process.cwd(), "package.json"));
const { bundle } = require("@remotion/bundler");
const { renderMedia, renderStill, selectComposition } = require("@remotion/renderer");

const jobs = JSON.parse(readFileSync(process.argv[2], "utf8"));
// The headless-shell build, not full Chromium: that one drops layers and repeats tiles in about 1 frame in 15.
const root = "/opt/pw-browsers";
const local = existsSync(root) ? readdirSync(root).filter((d) => /^chromium_headless_shell-\d+$/.test(d)).map((d) => path.join(root, d, "chrome-headless-shell-linux64", "chrome-headless-shell")).find(existsSync) : undefined;
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE ?? local ?? null;
const envVariables = { REMOTION_EPISODE: jobs.slug };
// Link to public/ instead of copying it, and remove the bundle afterwards: copies of the sound and pictures
// are over half a gigabyte each and once filled the disk in the middle of a render.
const serveUrl = await bundle({ entryPoint: path.resolve("src/mystery/index.ts"), symlinkPublicDir: true });
process.on("exit", () => {
  if (!path.basename(serveUrl).startsWith("remotion-webpack-bundle-")) return;
  if (existsSync(path.join(serveUrl, "public"))) unlinkSync(path.join(serveUrl, "public")); // the link, never what it points to
  rmSync(serveUrl, { recursive: true, force: true });
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1));
const common = { serveUrl, browserExecutable, envVariables, timeoutInMilliseconds: 120000, logLevel: "error" };
// Only 3D shots need the software 3D path; flat shots draw faster without it.
const gl = (world) => ({ gl: world ? "swangle" : null });

if (jobs.shots.length) {
  const composition = await selectComposition({ ...common, id: "Episode", chromiumOptions: gl(false) });
  for (const s of jobs.shots) {
    const t0 = Date.now();
    await renderMedia({
      ...common, composition, chromiumOptions: gl(s.world), codec: "h264", muted: true, crf: jobs.crf, scale: jobs.scale,
      frameRange: [s.from, s.to], outputLocation: s.file, imageFormat: "jpeg", jpegQuality: 93, pixelFormat: "yuv420p", colorSpace: "bt709", concurrency: 4,
    });
    const sec = (Date.now() - t0) / 1000;
    console.log(`${s.id} ${s.world ? "3D " : "   "}${s.to - s.from + 1} frames in ${sec.toFixed(0)} s (${((sec * 1000) / (s.to - s.from + 1)).toFixed(0)} ms each)`);
  }
}
if (jobs.thumb) {
  const composition = await selectComposition({ ...common, id: "Thumb", chromiumOptions: gl(true) });
  await renderStill({ ...common, composition, chromiumOptions: gl(true), output: jobs.thumb, imageFormat: "png" });
  console.log(jobs.thumb);
}
