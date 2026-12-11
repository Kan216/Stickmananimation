---
name: ttsc-voxcpm2
description: Turn a Burmese (or any) script into narration audio with the VoxCPM2 Gradio server running in a Kaggle notebook - one clip per line, optional voice cloning from a reference clip or a voice-profile control prompt, consistency seed >= 1000 for long audio, then joined with 0.45 s gaps. Invoke as /ttsc-voxcpm2.
---

# /ttsc-voxcpm2: script to voice-cloned audio

Runs `scripts/ttsc_voxcpm2.py` against a live VoxCPM2 Gradio URL (the public link printed
by the notebook, e.g. `https://<id>.gradio.live/`).

## Inputs to collect first

1. **Script**: a UTF-8 text file, one paragraph per line. Citation markers (`[1]`) and a
   stray trailing `)` are stripped automatically.
2. **Gradio URL**: the current public link. These links change when the notebook restarts,
   and the sandbox must allow that exact host (see `read_documentation` on network access).
3. **Voice source**, one of:
   - `--ref <file>`: clone from a reference clip. Only use a voice the user owns or has
     permission to clone. `--control` must stay empty.
   - `--control "<prompt>"`: a voice-profile description, e.g.
     "A sweet, calm young man in his early 20s, soft warm voice with a gentle smile, slow
     relaxed storytelling style: tender, caring, steady pacing, long natural pauses".

## Rules

- **Seed**: use `--seed 1000` or higher for any long audio, so the voice stays consistent
  across paragraphs. The script warns below 1000.
- **Gaps**: 0.45 s of silence between paragraphs (the repo's TTS convention).
- **Failures**: each paragraph retries up to 3 times. If one still fails, the run stops and
  reports which paragraph, so nothing is silently dropped.
- **Long runs**: about 55 s per paragraph. A 26-paragraph script takes about 25 minutes.
  Run it in the background (`nohup ... &`) and poll the log, not with long sleeps.

## Procedure

1. Confirm the Gradio URL responds (`GET <url>/config` returns 200).
2. Run a one-paragraph sample first to check the voice, then the full script.
3. Run the full script in the background, logging to a file:

```bash
python3 .claude/skills/ttsc-voxcpm2/scripts/ttsc_voxcpm2.py \
  --script path/to/script.txt \
  --out path/to/narration.wav \
  --url https://<id>.gradio.live/ \
  --ref path/to/reference.mp3 \
  --seed 1000
```

4. Report the output length and any retries, and attach the WAV.

## Notes

- Output is a mono WAV at the server's sample rate (48 kHz in tests). Per-paragraph clips
  are kept in `<out>_clips/` next to the output.
- The reference clip is sent to the notebook's server; keep it out of the repo unless the
  user asks for it to be committed.
