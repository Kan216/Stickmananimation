// Entry point: audio in -> storyboard JSON -> (optional) MP4.
//
//   npm run pipeline -- <audio> --name my-video [--transcript t.json]
//       [--title "..."] [--music bg.mp3] [--render]
//
// Writes everything for one video under public/projects/<name>/ so Remotion
// (studio or render) can load it. Re-running with edited storyboard.json and
// no --transcript keeps the audio and re-renders, which is the preview/edit loop.
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { analyzeAudio, probeDuration } from "./analyze.js";
import { splitScenes } from "./scenes.js";
import { buildStoryboard } from "./storyboard.js";
import type { Storyboard } from "../types.js";

const run = promisify(execFile);

interface Args {
  audio: string;
  name: string;
  transcript?: string;
  title?: string;
  music?: string;
  render: boolean;
}

function parseArgs(argv: string[]): Args {
  const audio = argv[0];
  if (!audio || audio.startsWith("--")) throw new Error("Usage: pipeline <audio-file> --name <project> [options]");
  const get = (flag: string) => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const name = get("--name") ?? basename(audio, extname(audio)).replace(/[^a-z0-9-_]+/gi, "-");
  return {
    audio: resolve(audio),
    name,
    transcript: get("--transcript") && resolve(get("--transcript")!),
    title: get("--title"),
    music: get("--music") && resolve(get("--music")!),
    render: argv.includes("--render"),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const projectRel = `projects/${args.name}`;
  const projectDir = resolve("public", projectRel);
  await mkdir(projectDir, { recursive: true });

  // Stage 1: audio + transcript
  console.log(`[1/4] analyzing ${basename(args.audio)}`);
  const audioExt = extname(args.audio) || ".mp3";
  const audioSrc = `${projectRel}/audio${audioExt}`;
  await copyFile(args.audio, resolve("public", audioSrc));
  const sbPath = join(projectDir, "storyboard.json");
  const reuseStoryboard = !args.transcript && existsSync(sbPath);
  // An existing storyboard lets you re-render after hand edits without a transcript.
  const analysis = reuseStoryboard
    ? { durationSec: await probeDuration(args.audio), segments: [], transcriptSource: "file" as const }
    : await analyzeAudio(args.audio, args.transcript);
  console.log(`      ${analysis.durationSec.toFixed(2)}s, ${analysis.segments.length} segments (${analysis.transcriptSource})`);

  // Stage 2: scenes
  const rawScenes = reuseStoryboard ? [] : splitScenes(analysis.segments, analysis.durationSec);
  console.log(reuseStoryboard ? "[2/4] scenes: reusing storyboard" : `[2/4] splitting scenes: ${rawScenes.length} found`);

  // Stage 3: storyboard (keep any hand edits from a previous run unless a fresh transcript was given)
  console.log("[3/4] building storyboard");
  let storyboard: Storyboard;
  if (reuseStoryboard) {
    storyboard = JSON.parse(await readFile(sbPath, "utf8"));
    console.log("      reusing existing storyboard.json (hand edits preserved)");
  } else {
    let musicSrc: string | undefined;
    if (args.music) {
      const ext = extname(args.music) || ".mp3";
      musicSrc = `${projectRel}/music${ext}`;
      await copyFile(args.music, resolve("public", musicSrc));
    }
    storyboard = buildStoryboard({
      title: args.title ?? args.name,
      fps: 30,
      width: 1920,
      height: 1080,
      durationSec: analysis.durationSec,
      audioSrc,
      musicSrc,
      letterbox: 0,
      segments: analysis.segments,
      rawScenes,
    });
  }
  await writeFile(sbPath, JSON.stringify(storyboard, null, 2));
  // The composition imports this file (see src/remotion/Root.tsx), so the
  // storyboard being rendered is always the one you built.
  await writeFile(resolve("src/remotion/active-storyboard.json"), JSON.stringify(storyboard, null, 2));
  console.log(`      wrote ${sbPath} and src/remotion/active-storyboard.json`);

  // Stage 4: render (optional)
  if (args.render) {
    console.log("[4/4] rendering MP4 with Remotion");
    await mkdir("out", { recursive: true });
    const out = resolve("out", `${args.name}.mp4`);
    await run(
      "npx",
      ["remotion", "render", "src/remotion/index.ts", "Explainer", out],
      { maxBuffer: 64 * 1024 * 1024 },
    );
    console.log(`      rendered ${out}`);
  } else {
    console.log("[4/4] skipped render (pass --render, or open `npm run studio` to preview)");
  }
}

main().catch((err) => {
  console.error(`pipeline failed: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
