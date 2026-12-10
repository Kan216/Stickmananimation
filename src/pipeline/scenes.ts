// Stage 2: split the narration timeline into scenes.
// A new scene starts on a long pause, or when the current scene grows too long.
// Scenes tile the whole audio timeline (no gaps), so the picture is always
// locked to the narration.
import type { Segment } from "../types.js";

export interface RawScene {
  start: number;
  end: number;
  segments: Segment[];
}

export interface SceneSplitOptions {
  pauseSec?: number; // gap that forces a cut
  maxSceneSec?: number; // hard cap on scene length
  minSceneSec?: number; // avoid cutting very short scenes on a pause
}

export function splitScenes(
  segments: Segment[],
  durationSec: number,
  opts: SceneSplitOptions = {},
): RawScene[] {
  const pause = opts.pauseSec ?? 0.8;
  const maxLen = opts.maxSceneSec ?? 9;
  const minLen = opts.minSceneSec ?? 2.5;
  if (segments.length === 0) return [{ start: 0, end: durationSec, segments: [] }];

  const groups: Segment[][] = [[segments[0]]];
  for (let i = 1; i < segments.length; i++) {
    const cur = groups[groups.length - 1];
    const prev = cur[cur.length - 1];
    const seg = segments[i];
    const gap = seg.start - prev.end;
    const sceneLen = prev.end - cur[0].start;
    const curLen = seg.end - cur[0].start;
    const cut = (gap >= pause && sceneLen >= minLen) || curLen > maxLen;
    if (cut) groups.push([seg]);
    else cur.push(seg);
  }

  return groups.map((g, i) => ({
    start: i === 0 ? 0 : g[0].start,
    end: i === groups.length - 1 ? durationSec : groups[i + 1][0].start,
    segments: g,
  }));
}
