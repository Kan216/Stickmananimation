#!/usr/bin/env python3
"""Check the Burmese explainer storyboard against the explainer-engine rules.

Reads src/remotion/active-storyboard.json (the file the Explainer composition renders)
and reports every rule it breaks. Exit code 1 if any error, 0 otherwise.

Run: python3 examples/burmese-covid/lint_storyboard.py
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STORYBOARD = ROOT / "src/remotion/active-storyboard.json"
AUDIO = ROOT / "public/projects/burmese-covid/audio.mp3"

AIRBORNE = {"sun", "moon", "heart", "coin", "clock", "mask", "globe", "airplane"}
GROUND = {"house", "car", "truck", "table", "chair", "lamp", "plant", "tree", "pagoda",
          "book", "phone", "flame", "hospital", "closed", "bag"}
MIN_SCENE, MAX_SCENE = 3.0, 9.0
MAX_BG_RUN, MAX_CAM_RUN = 3, 2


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

    if len(scenes) != len(sb.get("segments", [])):
        errors.append(f"scene count {len(scenes)} != caption count {len(sb.get('segments', []))}")
    shots_file = ROOT / "examples/burmese-covid/shots.json"
    if shots_file.exists():
        shots = json.loads(shots_file.read_text(encoding="utf-8"))
        if len(shots) != len(scenes):
            errors.append(f"shots.json has {len(shots)} shots for {len(scenes)} scenes")
        for i, (sc, sh) in enumerate(zip(scenes, shots)):
            if sc["background"] != sh["bg"] or sc["props"][0]["kind"] != sh["prop"]:
                errors.append(f"{sc['id']}: scene does not match shot {i} (rebuild the storyboard)")

    for sc in scenes:
        sid = sc["id"]
        length = sc["end"] - sc["start"]
        if length < MIN_SCENE:
            errors.append(f"{sid}: {length:.1f}s is shorter than {MIN_SCENE}s")
        if length > MAX_SCENE:
            warnings.append(f"{sid}: {length:.1f}s is longer than {MAX_SCENE}s (split at a comma)")
        for p in sc.get("props", []):
            kind, y = p["kind"], p["y"]
            if kind in AIRBORNE and y > 0.5:
                errors.append(f"{sid}: airborne '{kind}' at y={y} (on the floor)")
            if kind in GROUND and y <= 0.5:
                errors.append(f"{sid}: ground '{kind}' at y={y} (in the sky)")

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
          f"duration: {sb['durationSec']}s")
    for e in errors:
        print("ERROR  ", e)
    for w in warnings:
        print("WARN   ", w)
    if not errors and not warnings:
        print("OK: all checks pass")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
