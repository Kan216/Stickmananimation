#!/usr/bin/env python3
"""Script -> cloned/voiced audio via a VoxCPM2 Gradio server.

Splits a text file into lines (paragraphs), cleans each line, sends it to the
server's /generate endpoint, then joins the clips with 0.45 s of silence.

Usage:
  python3 ttsc_voxcpm2.py --script script.txt --out narration.wav \
      --url https://<id>.gradio.live/ \
      [--ref reference.mp3 | --control "A calm young man ..."] \
      [--seed 1000] [--work DIR]

Rules:
  - Use --ref to clone a voice from a reference clip (control must be empty then).
  - Use --control for a voice-profile prompt when no reference is given.
  - Seed must be >= 1000 for long audio, for consistency across paragraphs.
"""
import argparse, os, re, shutil, sys, time, wave

GAP_SECONDS = 0.45


def clean(line: str) -> str:
    t = re.sub(r"\[\d+\]", "", line)      # citation markers like [1][2]
    t = re.sub(r"\s*\)\s*$", "", t)       # stray trailing ')' from pasted prompts
    return re.sub(r"\s+", " ", t).strip()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--url", required=True)
    ap.add_argument("--ref", default=None, help="reference audio file for cloning")
    ap.add_argument("--control", default="", help="voice-profile control prompt")
    ap.add_argument("--seed", type=int, default=1000)
    ap.add_argument("--cfg", type=float, default=2.0)
    ap.add_argument("--steps", type=int, default=10)
    ap.add_argument("--work", default=None, help="directory for per-paragraph clips")
    args = ap.parse_args()

    if args.ref and args.control:
        sys.exit("Use either --ref or --control, not both (control must be empty when cloning).")
    if args.seed < 1000:
        print("warning: seed < 1000; use >= 1000 for long-audio consistency", file=sys.stderr)

    from gradio_client import Client, handle_file

    work = args.work or os.path.splitext(args.out)[0] + "_clips"
    os.makedirs(work, exist_ok=True)
    lines = [l.strip() for l in open(args.script, encoding="utf-8") if l.strip()]
    client = Client(args.url, verbose=False)

    clips = []
    for i, line in enumerate(lines):
        text = clean(line)
        dest = os.path.join(work, f"p{i:03d}.wav")
        for attempt in range(3):
            try:
                result = client.predict(
                    text=text,
                    control="" if args.ref else args.control,
                    audio=handle_file(args.ref) if args.ref else None,
                    use_prompt_text=False,
                    prompt_text="",
                    cfg_value=args.cfg,
                    normalize=True,
                    denoise=False,
                    inference_timesteps=args.steps,
                    retry_badcase=True,
                    consistency_seed=args.seed,
                    api_name="/generate",
                )
                shutil.copy(result, dest)
                break
            except Exception as e:  # network or server hiccup
                print(f"retry {i} attempt {attempt}: {e!r}"[:200], flush=True)
                time.sleep(5)
        else:
            sys.exit(f"failed on paragraph {i + 1}")
        clips.append(dest)
        print(f"done {i + 1} / {len(lines)}", flush=True)

    params, frames, gap = None, [], None
    for path in clips:
        w = wave.open(path)
        fmt = (w.getnchannels(), w.getsampwidth(), w.getframerate())
        if params is None:
            params = fmt
            gap = b"\x00" * int(GAP_SECONDS * fmt[2]) * fmt[0] * fmt[1]
        elif fmt != params:
            sys.exit(f"clip format mismatch: {path}")
        if frames:
            frames.append(gap)
        frames.append(w.readframes(w.getnframes()))
    with wave.open(args.out, "wb") as o:
        o.setnchannels(params[0]); o.setsampwidth(params[1]); o.setframerate(params[2])
        o.writeframes(b"".join(frames))
    print(f"JOINED {len(clips)} clips -> {args.out}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
