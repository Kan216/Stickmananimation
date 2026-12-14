#!/usr/bin/env python3
"""Script -> narration (VoxCPM2 Gradio) -> alignment -> shot plan -> storyboard -> MP4.

One command per script, or a whole folder in batch. The render is split into frame chunks, so a
stopped render resumes from the finished chunks, and the chunks are joined with ffmpeg at the end.

Usage (from the repo root):
  python3 examples/pipeline/script_to_mp4.py --script scripts/episode.txt --url https://<id>.gradio.live/ \
      --ref examples/voices/gemini_clone_ref.mp3
  python3 examples/pipeline/script_to_mp4.py --folder scripts/ --url https://<id>.gradio.live/ \
      --control "A calm, sweet young man, storytelling"

Input: a UTF-8 text file. Paragraphs are separated by blank lines; if the file has no blank lines,
each non-empty line is one paragraph.

Per script <name> the outputs are:
  examples/<name>/script-my.txt        cleaned script (blank-line paragraphs)
  examples/<name>/shots.json           hand-written shot plan, one entry per sentence (required)
  out/<name>/narration.wav             narration (skipped if it already exists; --force-tts to redo)
  out/<name>/chunks/                   finished render chunks (c0000.mp4 ...)
  out/<name>/<name>.mp4                final joined video

Options:
  --seed N            consistency seed (default 1000; use >= 1000 for long audio)
  --audio FILE        use an existing narration WAV instead of calling the TTS server
  --shots FILE        copy this shot plan into examples/<name>/shots.json
  --chunk-frames N    frames per render chunk (default 2000)
  --concurrency N     Remotion concurrency (default: the machine's core count, via nproc)
  --title TEXT        video title (default: the script name)
Environment:
  REMOTION_BROWSER    path to a Chrome binary, if Remotion cannot download one
  REMOTION_GL         Remotion --gl value, if the default GPU path fails (for example "swangle")
"""
import argparse, glob, json, math, os, re, shutil, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PIPE = ROOT / "examples" / "pipeline"
TTS = ROOT / ".claude" / "skills" / "ttsc-voxcpm2" / "scripts" / "ttsc_voxcpm2.py"


def run(cmd, env=None, check=True):
    print("+", " ".join(str(c) for c in cmd), flush=True)
    r = subprocess.run([str(c) for c in cmd], cwd=ROOT, env=env)
    if check and r.returncode != 0:
        raise RuntimeError(f"command failed ({r.returncode}): {cmd[0]} {cmd[1] if len(cmd) > 1 else ''}")
    return r.returncode


def clean(text: str) -> str:
    t = re.sub(r"\[\d+\]", "", text)      # citation markers
    t = re.sub(r"\s*\)\s*$", "", t)       # stray trailing ')'
    return re.sub(r"\s+", " ", t).strip()


def paragraphs(raw: str):
    if re.search(r"\n\s*\n", raw):
        parts = re.split(r"\n\s*\n", raw)
    else:
        parts = raw.splitlines()
    return [c for c in (clean(p) for p in parts) if c]


def remotion_args(extra):
    args = ["npx", "remotion", "render", "src/remotion/index.ts", "Explainer"] + extra
    if os.environ.get("REMOTION_BROWSER"):
        args.append(f"--browser-executable={os.environ['REMOTION_BROWSER']}")
    if os.environ.get("REMOTION_GL"):
        args.append(f"--gl={os.environ['REMOTION_GL']}")
    return args


def process(script: Path, args) -> Path:
    name = script.stem
    proj_dir = ROOT / "examples" / name
    out_dir = ROOT / "out" / name
    chunks_dir = out_dir / "chunks"
    pub_dir = ROOT / "public" / "projects" / name
    for d in (proj_dir, out_dir, chunks_dir, pub_dir):
        d.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, PROJECT=name, TITLE=args.title or name)

    # 1. clean the script
    paras = paragraphs(script.read_text(encoding="utf-8"))
    if not paras:
        raise RuntimeError(f"{script}: no text")
    (proj_dir / "script-my.txt").write_text("\n\n".join(paras) + "\n", encoding="utf-8")
    tts_lines = out_dir / "tts_lines.txt"          # the TTS script reads one paragraph per line
    tts_lines.write_text("\n".join(paras) + "\n", encoding="utf-8")

    # 2. narration
    narration = out_dir / "narration.wav"
    if args.audio:
        if not (narration.exists() and narration.samefile(args.audio)):
            shutil.copyfile(args.audio, narration)
    elif args.force_tts or not narration.exists():
        if not args.url:
            raise RuntimeError("--url is required unless --audio is given")
        cmd = [sys.executable, TTS, "--script", tts_lines, "--out", narration, "--url", args.url,
               "--seed", args.seed, "--work", out_dir / "clips"]
        if args.ref:
            cmd += ["--ref", args.ref]
        elif args.control:
            cmd += ["--control", args.control]
        run(cmd)
    else:
        print(f"narration exists, skipping TTS: {narration}")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", narration, "-codec:a", "libmp3lame", "-q:a", "2",
         pub_dir / "audio.mp3"])

    # 3. alignment
    run([sys.executable, PIPE / "align_sentences.py", narration], env=env)
    timings = json.loads((pub_dir / "timings.json").read_text(encoding="utf-8"))
    # 3b. hand fixes where the aligner put a sentence boundary in the wrong pause:
    # examples/<name>/timing_fixes.json maps a sentence index to [start, end] in seconds
    fixes_file = proj_dir / "timing_fixes.json"
    if fixes_file.exists():
        for k, (a, b) in json.loads(fixes_file.read_text(encoding="utf-8")).items():
            timings[int(k)]["start"], timings[int(k)]["end"] = a, b
        for i in range(1, len(timings)):
            if abs(timings[i]["start"] - timings[i - 1]["end"]) > 0.01:
                raise RuntimeError(f"{fixes_file}: sentence {i} does not start where sentence {i - 1} ends")
        (pub_dir / "timings.json").write_text(json.dumps(timings, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"applied {fixes_file}")

    # 4. shot plan
    shots_file = proj_dir / "shots.json"
    if args.shots:
        shutil.copyfile(args.shots, shots_file)
    elif not shots_file.exists():
        # every episode gets a hand-written plan, one entry per sentence (see the publish skill)
        raise RuntimeError(f"{shots_file} is missing: write the hand-made shot plan for this script first")

    # 5. storyboard and lint
    run([sys.executable, PIPE / "build_storyboard.py"], env=env)
    run([sys.executable, PIPE / "lint_storyboard.py"], env=env)

    # 5b. storyboard grid gate: the grid must be shown to the user and approved before any render
    grid = out_dir / "grid_01.png"
    approved = out_dir / "grid_approved"
    if not args.skip_grid_check and not approved.exists():
        raise RuntimeError(
            f"storyboard grid not approved: show {grid.parent}/grid_*.png to the user, then create "
            f"{approved} (touch it) to render, or pass --skip-grid-check")

    # 6. render in chunks
    sb = json.loads((pub_dir / "storyboard.json").read_text(encoding="utf-8"))
    total = math.ceil(sb["durationSec"] * sb["fps"])
    n_chunks = math.ceil(total / args.chunk_frames)
    print(f"{name}: {total} frames in {n_chunks} chunks of {args.chunk_frames}")
    chunk_files = []
    for k in range(n_chunks):
        start = k * args.chunk_frames
        end = min(start + args.chunk_frames, total) - 1
        final = chunks_dir / f"c{k:04d}.mp4"
        chunk_files.append(final)
        if final.exists():
            continue
        tmp = chunks_dir / f"c{k:04d}.part.mp4"
        tmp.unlink(missing_ok=True)
        run(remotion_args([str(tmp.relative_to(ROOT)), f"--frames={start}-{end}",
                           f"--concurrency={args.concurrency}"]))
        tmp.rename(final)

    # 7. join the chunks
    listing = out_dir / "chunks.txt"
    listing.write_text("".join(f"file '{f.resolve()}'\n" for f in chunk_files), encoding="utf-8")
    final_mp4 = out_dir / f"{name}.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listing, "-c", "copy", final_mp4])
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", final_mp4],
                         capture_output=True, text=True).stdout.strip()
    print(f"done: {final_mp4} ({float(dur):.2f} s)")
    return final_mp4


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--script", type=Path)
    src.add_argument("--folder", type=Path)
    ap.add_argument("--url")
    voice = ap.add_mutually_exclusive_group()
    voice.add_argument("--ref")
    voice.add_argument("--control", default="")
    ap.add_argument("--seed", type=int, default=1000)
    ap.add_argument("--audio", type=Path)
    ap.add_argument("--shots", type=Path)
    ap.add_argument("--force-tts", action="store_true")
    ap.add_argument("--chunk-frames", type=int, default=2000)
    ap.add_argument("--concurrency", type=int, default=0)
    ap.add_argument("--title")
    ap.add_argument("--skip-grid-check", action="store_true", help="render without the approved storyboard grid")
    args = ap.parse_args()
    if args.concurrency <= 0:
        args.concurrency = int(subprocess.run(["nproc"], capture_output=True, text=True).stdout.strip() or 1)
    if args.seed < 1000:
        print("warning: seed < 1000; use >= 1000 for long-audio consistency", file=sys.stderr)
    # the steps run from the repo root, so input paths are made absolute here
    for attr in ("script", "folder", "audio", "shots"):
        value = getattr(args, attr)
        if value is not None:
            setattr(args, attr, value.resolve())
    if args.ref:
        args.ref = str(Path(args.ref).resolve())

    scripts = [args.script] if args.script else sorted(Path(p) for p in glob.glob(str(args.folder / "*.txt")))
    if not scripts:
        print("no scripts found", file=sys.stderr)
        return 1
    failed = []
    for s in scripts:
        t0 = time.time()
        try:
            process(s.resolve(), args)
        except Exception as e:  # keep going in batch mode
            print(f"FAILED {s}: {e}", file=sys.stderr)
            failed.append(str(s))
        print(f"-- {s.name}: {time.time() - t0:.0f} s")
    if failed:
        print("failed:", *failed, sep="\n  ", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
