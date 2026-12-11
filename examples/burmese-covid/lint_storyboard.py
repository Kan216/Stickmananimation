#!/usr/bin/env python3
"""Check the Burmese explainer storyboard against the explainer-engine rules.

Reads src/remotion/active-storyboard.json (the file the Explainer composition renders)
and reports every rule it breaks. Exit code 1 if any error, 0 otherwise.

The prop library (which kinds exist, and which stand on the floor) is read from
src/remotion/shapes/Props.tsx, so the lint and the renderer cannot disagree.

Run: python3 examples/burmese-covid/lint_storyboard.py
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STORYBOARD = ROOT / "src/remotion/active-storyboard.json"
SHOTS = ROOT / "examples/burmese-covid/shots.json"
PROPS_TSX = ROOT / "src/remotion/shapes/Props.tsx"
AUDIO = ROOT / "public/projects/burmese-covid/audio.mp3"

MIN_SCENE, MAX_SCENE = 3.0, 9.0
MAX_BG_RUN, MAX_CAM_RUN = 3, 2
SPECIAL = {"waves", "crowd"}  # drawn by SceneView, not from the shape library
FLOAT_MAX_Y = 0.6              # a floating prop whose anchor is lower than this is on the floor


def library():
    """Prop kinds the renderer draws, and the subset that stands on the floor (GROUNDED)."""
    src = PROPS_TSX.read_text(encoding="utf-8")
    kinds = set(re.findall(r"^  ([a-z]+): \(", src, re.M))
    block = re.search(r"export const GROUNDED[^{]*\{(.*?)\n\};", src, re.S).group(1)
    grounded = set(re.findall(r"([a-z]+): \d+", block))
    return kinds, grounded


def audio_duration():
    if not AUDIO.exists():
        return None
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(AUDIO)], capture_output=True, text=True)
    try:
        return float(out.stdout.strip())
    except ValueError:
        return None


def run_length(items):
    """Longest run of equal consecutive items, as (length, value)."""
    best, cur, prev = (0, None), 0, object()
    for x in items:
        cur = cur + 1 if x == prev else 1
        prev = x
        if cur > best[0]:
            best = (cur, x)
    return best


def main():
    sb = json.loads(STORYBOARD.read_text(encoding="utf-8"))
    scenes = sb["scenes"]
    errors, warnings = [], []
    kinds, grounded = library()
    known = kinds | SPECIAL
    floating = kinds - grounded

    if len(scenes) != len(sb.get("segments", [])):
        errors.append(f"scene count {len(scenes)} != caption count {len(sb.get('segments', []))}")
    if SHOTS.exists():
        shots = json.loads(SHOTS.read_text(encoding="utf-8"))
        if len(shots) != len(scenes):
            errors.append(f"shots.json has {len(shots)} shots for {len(scenes)} scenes")
        for i, (sc, sh) in enumerate(zip(scenes, shots)):
            want = [p["kind"] for p in sh["props"]] if "props" in sh else [sh["prop"]]
            got = [p["kind"] for p in sc["props"]]
            if sc["background"] != sh["bg"] or got != want:
                errors.append(f"{sc['id']}: scene does not match shot {i + 1} (rebuild the storyboard)")

    cued = total = 0
    for sc in scenes:
        sid = sc["id"]
        length = sc["end"] - sc["start"]
        if length < MIN_SCENE:
            errors.append(f"{sid}: {length:.1f}s is shorter than {MIN_SCENE}s")
        if length > MAX_SCENE:
            warnings.append(f"{sid}: {length:.1f}s is longer than {MAX_SCENE}s (split at a comma)")
        if not sc["props"] and not sc["characters"]:
            warnings.append(f"{sid}: nothing to look at (no props and no character)")
        for p in sc["props"]:
            total += 1
            kind = p["kind"]
            if kind not in known:
                errors.append(f"{sid}: unknown prop '{kind}' (not in Props.tsx, it would draw nothing)")
                continue
            if kind in floating and p["y"] > FLOAT_MAX_Y:
                errors.append(f"{sid}: floating '{kind}' at y={p['y']} (it would sit on the floor)")
            if "at" in p:
                cued += 1
                if not 0 <= p["at"] <= length:
                    errors.append(f"{sid}: '{kind}' pops in at {p['at']}s, outside the {length:.1f}s scene")
                cue = p.get("cue")
                if cue is not None and cue not in sc["narration"]:
                    errors.append(f"{sid}: cue '{cue}' is not in the narration")

    bg_run = run_length([sc["background"] for sc in scenes])
    if bg_run[0] > MAX_BG_RUN:
        warnings.append(f"background '{bg_run[1]}' repeats {bg_run[0]} scenes in a row "
                        f"(max {MAX_BG_RUN})")
    cam_run = run_length([sc["camera"]["move"] for sc in scenes])
    if cam_run[0] > MAX_CAM_RUN:
        warnings.append(f"camera '{cam_run[1]}' repeats {cam_run[0]} scenes in a row "
                        f"(max {MAX_CAM_RUN})")

    dur = audio_duration()
    if dur is None:
        warnings.append("audio file missing or unreadable; duration not checked")
    elif abs(dur - sb["durationSec"]) > 0.5:
        errors.append(f"durationSec {sb['durationSec']} differs from audio {dur:.2f}s")

    print(f"scenes: {len(scenes)}  captions: {len(sb.get('segments', []))}  "
          f"duration: {sb['durationSec']}s  props: {total} ({cued} cued to a word)")
    for e in errors:
        print("ERROR  ", e)
    for w in warnings:
        print("WARN   ", w)
    if not errors and not warnings:
        print("OK: all checks pass")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
