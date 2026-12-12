---
name: burmese-explainer-publish
description: End-to-end pipeline for the Burmese explainer videos - narration audio to aligned timings, shot plan, storyboard, lint, thumbnail, full MP4 render, and a YouTube upload scheduled to go public at a set time with the thumbnail. Use when making or re-making an episode from its narration WAV and script, rebuilding the render, or uploading/scheduling a finished video.
---

# Burmese explainer: audio to scheduled YouTube video

Paths are from the repo root. The episode lives in `examples/burmese-internet/`
(script `script-my.txt`, shot plan `shots_spec.py`). Generated files go to `out/` or
`public/projects/burmese-internet/` and are not committed.

## What is automatic and what is not
- Automatic: scene assets from the narration (`examples/pipeline/plan_shots.py`), timings,
  storyboard, lint, render, chunk join. The shot plan is generated from each sentence's own
  words: props cued to the word that brings them in, a word card per scene quoting a phrase of
  that sentence, a setting and pose from its meaning, and a camera move that never repeats
  more than twice. Each new scene is checked against the other episodes' shots so no scene is
  a copy of an earlier one.
- Not automatic: checking the picture against the meaning. Read `examples/<name>/plan_report.txt`
  and the stills, and edit `examples/<name>/shots.json` where a prop or setting does not
  match its sentence. Concepts the prop library lacks need a new prop kind in
  `src/remotion/shapes/Props.tsx` (draw it, add it to the lint's GROUNDED list if it stands on
  the floor). A hand-written `shots_spec.py` plan still works and replaces the generated one.
- Human gates: the title, description, publish time and thumbnail must be approved in
  chat before any upload. Never upload or set a thumbnail on an approval you only inferred.

## Narration to MP4 in one command (no TTS)
When the narration WAV is already recorded, pass it in with `--audio`. Without `--audio` the
pipeline calls the VoxCPM2 TTS server, which must not happen for an episode that already has
its narration.
```
python3 examples/pipeline/script_to_mp4.py --script scripts/queue/<name>.txt --audio <narration>.wav
```
- `<name>` is the file stem; outputs go to `examples/<name>/` (script, shots, report) and
  `out/<name>/` (chunks, final MP4). Paragraphs are separated by blank lines.
- Render is split into chunks of 2000 frames and joined at the end. A stopped render resumes
  from the finished chunks when the command is run again.
- A hand-written `examples/<name>/shots.json` is kept as it is; delete it to regenerate.
- The steps below are the same ones the command runs; use them to inspect or re-run one part.
- Human gates: the title, description, publish time and thumbnail must be approved in
  chat before any upload. Never upload or set a thumbnail on an approval you only inferred.

## Inputs
- Narration WAV (for example `script-clone.wav`), from the voice clone or TTS.
- `examples/burmese-internet/script-my.txt`, paragraphs separated by blank lines.
- Background music `public/projects/burmese-internet/bgm.mp3` (already present; the
  storyboard's `musicSrc` points to it).
- Channel logo (optional) for the thumbnail.

## 1. Narration audio
```
ffmpeg -y -i <narration>.wav -codec:a libmp3lame -b:a 192k public/projects/burmese-internet/audio.mp3
```
Check the length with `ffprobe -show_entries format=duration`.

## 2. Align sentences to the audio
```
python3 examples/burmese-internet/align_sentences.py <narration>.wav
```
Writes `public/projects/burmese-internet/timings.json` (one start/end per sentence).

## 3. Shot plan
For a new script with no hand-written plan, generate it from the narration:
```
python3 examples/pipeline/plan_shots.py examples/<name>/script-my.txt --out examples/<name>/shots.json
```
It writes one entry per sentence and `examples/<name>/plan_report.txt` (settings, props used,
sentences with no cued prop). Then check it:
1. Read the report. A setting used on almost every scene, or a prop kind that appears where
   its word does not, means the word tables in `plan_shots.py` need a fix.
2. Render stills of scenes that carry a prop, and compare each picture with its sentence.
3. Edit the entries that do not match in `shots.json`. Props take `kind`, `x`, `y`, `scale`
   and an optional `cue` (an exact word of that sentence; it pops in when the word is spoken).

For the burmese-internet episode the hand-written plan is still used:
```
python3 examples/burmese-internet/shots_spec.py
```
It asserts the group count (95 for the current script) and writes `examples/burmese-internet/shots.json`.

## 4. Storyboard and lint
```
python3 examples/burmese-internet/build_storyboard.py
python3 examples/burmese-internet/lint_storyboard.py
npx tsc --noEmit -p .
```
- `build_storyboard.py` writes `public/projects/burmese-internet/storyboard.json` and
  `src/remotion/active-storyboard.json`, which the Explainer composition reads.
- The lint must print `OK: all checks pass`. Do not render if it fails.
- Optional review: `npx remotion still src/remotion/index.ts Explainer out/storyboard/gNN.png --frame=<N> --scale=0.5`
  for a few groups, then `python3 examples/burmese-internet/contact_sheet.py` for sheets.

## 5. Thumbnail
1. Render the expression figure as a transparent PNG still, one per expression
   (`shock`, `smug`, `angry`, `worried`, `happy`) from the `ThumbFig-<expr>` composition in
   `src/remotion/Root.tsx`, into `out/figs/<expr>.png`.
2. Build it with the Burmese hook text:
   ```
   THUMB_EXPR=shock python3 examples/burmese-internet/build_thumbnail.py [logo.png]
   ```
   Output: `out/thumbnail-internet-1yr.png` (1280x720, under 2 MB). The hook text is
   Noto Sans Myanmar Black, drawn with PIL + Raqm.
3. View it at full size and at phone size (about 320 px wide), and in greyscale.
   Get the user's approval of the image before setting it on YouTube.

## 6. Render the full MP4
```
mkdir -p out && nohup npx remotion render src/remotion/index.ts Explainer out/burmese-internet-full.mp4 --concurrency=1 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome > out/render.log 2>&1 &
```
A 626 s video takes about 75 minutes at concurrency 1 (18,784 frames). Watch the log for
`Rendered N/18784` and for an error line. Remotion writes the MP4 only at the end.
Check the result before any upload:
```
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height -of default=nw=1 out/burmese-internet-full.mp4
```
Expect 1920x1080 H.264 with AAC, and a duration within a frame of `durationSec` in
`storyboard.json`.

## 7. Publish (needs approval)
Ask in chat and wait for a yes. Give the user: the title, the description, the publish
time in UTC and in their time zone, and the thumbnail image. Example question:
"Upload out/burmese-internet-full.mp4 with this title and description, private until 13:00 UTC, then public, with the thumbnail out/thumbnail-internet-1yr.png?"

Peak hour in Thailand (20:00 ICT) is 13:00 UTC on the same date.

Then run:
```
python3 examples/burmese-internet/youtube_upload.py upload \
  --client-secret <client_secret.json> --token <token.json> \
  --video out/burmese-internet-full.mp4 \
  --title "<title>" --description "<description>" \
  --publish-at 2026-12-11T13:00:00Z \
  --thumbnail out/thumbnail-internet-1yr.png
```
- The script uploads the video as private with `publishAt`. YouTube makes it public at that
  time; the schedule is kept on YouTube's side, so the machine doesn't need to be running.
- `--thumbnail` sets the image after upload. An unverified channel can be refused custom
  thumbnails; the error message says so. The video is still uploaded.
- To set a thumbnail later, use `youtube_upload.py thumbnail --client-secret ... --video-id <id> --image <png>`.
- Report the video link. Check the privacy status in YouTube Studio: unverified API projects
  may stay private.

## Credentials
- The client secret JSON and the token file are never committed or printed. The default
  token path is `~/.config/burmese-youtube/token.json`.
- Sign-in needs `http://localhost:8765/oauth2callback` as an authorized redirect URI, and
  the channel's Google account as a test user while the OAuth consent screen is in Testing.
  Refresh tokens in Testing mode expire after 7 days; sign in again with
  `youtube_upload.py login` if uploads start failing with `invalid_grant`.

## Checklist before reporting done
- Lint passes, `tsc` exits 0, and the MP4 duration matches `durationSec`.
- The thumbnail was approved by the user before it was set.
- The upload was approved by the user, and its link was reported.
- No generated media, tokens or secrets are staged in git.
