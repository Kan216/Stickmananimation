// Stage 1: audio analysis and transcription.
// - Duration comes from ffprobe.
// - Transcript comes from, in order of preference:
//     1. an explicit --transcript JSON file ({ segments: [{start,end,text,words?}] })
//     2. the openai-whisper CLI, if it is on PATH
// If neither is available the stage fails loudly rather than inventing narration.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile, mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Segment, Word } from "../types.js";

const run = promisify(execFile);

export interface AnalysisResult {
  durationSec: number;
  segments: Segment[];
  transcriptSource: "file" | "whisper";
}

export async function probeDuration(audioPath: string): Promise<number> {
  const { stdout } = await run("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    audioPath,
  ]);
  const d = Number.parseFloat(stdout.trim());
  if (!Number.isFinite(d) || d <= 0) throw new Error(`ffprobe could not read duration of ${audioPath}`);
  return d;
}

function normaliseSegments(raw: unknown): Segment[] {
  const list = (raw as { segments?: unknown[] })?.segments ?? raw;
  if (!Array.isArray(list)) throw new Error("Transcript must be an array or an object with a 'segments' array");
  return list
    .map((s: any) => ({
      start: Number(s.start),
      end: Number(s.end),
      text: String(s.text ?? "").trim(),
      words: Array.isArray(s.words)
        ? s.words.map((w: any): Word => ({
            start: Number(w.start),
            end: Number(w.end),
            word: String(w.word ?? w.text ?? "").trim(),
          }))
        : undefined,
    }))
    .filter((s) => s.text.length > 0 && Number.isFinite(s.start) && Number.isFinite(s.end) && s.end > s.start);
}

async function transcribeWithWhisper(audioPath: string): Promise<Segment[]> {
  const outDir = await mkdtemp(join(tmpdir(), "whisper-"));
  await run("whisper", [
    audioPath,
    "--model", process.env.WHISPER_MODEL ?? "base",
    "--output_format", "json",
    "--word_timestamps", "True",
    "--output_dir", outDir,
  ], { maxBuffer: 64 * 1024 * 1024 });
  const jsonFile = (await readdir(outDir)).find((f) => f.endsWith(".json"));
  if (!jsonFile) throw new Error("whisper produced no JSON output");
  return normaliseSegments(JSON.parse(await readFile(join(outDir, jsonFile), "utf8")));
}

async function whisperAvailable(): Promise<boolean> {
  try {
    await run("whisper", ["--help"]);
    return true;
  } catch {
    return false;
  }
}

export async function analyzeAudio(audioPath: string, transcriptPath?: string): Promise<AnalysisResult> {
  const durationSec = await probeDuration(audioPath);

  if (transcriptPath) {
    const segments = normaliseSegments(JSON.parse(await readFile(transcriptPath, "utf8")));
    return { durationSec, segments, transcriptSource: "file" };
  }
  if (await whisperAvailable()) {
    return { durationSec, segments: await transcribeWithWhisper(audioPath), transcriptSource: "whisper" };
  }
  throw new Error(
    "No transcript available. Pass --transcript <file.json> (segments with start/end/text), " +
      "or install openai-whisper so it is on PATH.",
  );
}
