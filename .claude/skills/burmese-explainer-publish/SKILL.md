---
name: burmese-explainer-publish
description: End-to-end pipeline for the Burmese explainer videos - narration audio to aligned timings, shot plan, storyboard, lint, thumbnail, full MP4 render, and a YouTube upload scheduled to go public at a set time with the thumbnail. Use when making or re-making an episode from its narration WAV and script, rebuilding the render, or uploading/scheduling a finished video.
---

# Burmese explainer: audio to scheduled YouTube video

Paths are from the repo root. The episode lives in `examples/burmese-internet/`
(script `script-my.txt`, shot plan `shots_spec.py`). Generated files go to `out/` or
`public/projects/burmese-internet/` and are not committed.

## How an episode is made (hand-planned, new assets)
Every episode is planned by hand, one shot entry per narration sentence, and every part of the
picture shows something that matches what the narration says. There is no keyword or word-card
generator for these videos: it only reused the existing props and put text on screen.

- Automatic: timings, storyboard, lint, stills grid, render, chunk join.
- Written by hand: `examples/<name>/shots.json`, one entry per sentence, in the way the
  animal-talk, time-travel and thought-reading plans were written (`examples/time-travel/shots_spec.py`
  is the reference). Each entry has `meaning` (English reading of the sentence), `bg`, `characters`
  (cast, pose, facing, x), `props` (kind, x, y, scale and an optional `cue`, an exact word of the
  sentence that makes it pop in when spoken) and `camera`.
- Written by hand, when needed: new assets. When a sentence needs a setting, object or figure the
  library lacks, draw it as a real asset, not a flat colour or a text card:
  - a new prop kind: a drawn SVG group in `SHAPES` in `src/remotion/shapes/Props.tsx`, with its
    own name, and `GROUNDED` entry if it stands on the floor (the lint reads both);
  - a new setting: a drawn scene in `src/remotion/shapes/Background.tsx`, added to the
    `BackgroundKind` type in `src/types.ts` and the lint's `BGS` set;
  - a new pose or figure: in `StickFigure.tsx` and the cast table in `build_storyboard.py`.
  Assets are made for this episode's sentences only; do not reuse an earlier episode's scene.
- Variety: vary settings, cameras and poses. No more than three scenes in a row on one setting, no
  more than two in a row with one camera move, and the same pose not in consecutive scenes.
- Scene craft (every video): before writing any shot or beat, read `.claude/skills/scene-artist/SKILL.md`
  (beats of 2-3 s, layered settings, passers-by, action over props, camera rhythm) and check its list.
- Richness (every video, not only one episode): each scene must look like the narration, not like
  an empty set. Every shot entry has at least two props that relate to the sentence's words (for
  example a clock and a bed for sleep, a factory and a worker for labour, a book and a lamp for
  study), plus the characters. A plain room, plain street or plain sky with only a figure is not
  enough. Use a richer setting when the sentence names a place (desk, classroom, market, hospital,
  bedroom window). Draw new props and settings as real drawn objects, not flat shapes or text
  cards. `lint_storyboard.py` warns about any scene with fewer than two props.
- Human gates: the title, description, publish time and thumbnail must be approved in
  chat before any upload. Never upload or set a thumbnail on an approval you only inferred.

## Narration to MP4 (no TTS)
When the narration WAV is already recorded, pass it in with `--audio`. Without `--audio` the
pipeline calls the VoxCPM2 TTS server, which must not happen for an episode that already has
its narration. The command needs `examples/<name>/shots.json` first; it stops with a message if
the hand-written plan is missing.
```
python3 examples/pipeline/script_to_mp4.py --script scripts/queue/<name>.txt --audio <narration>.wav
```
- `<name>` is the file stem; outputs go to `examples/<name>/` (script, shots) and `out/<name>/`
  (chunks, final MP4). Paragraphs are separated by blank lines.
- Render is split into chunks of 2000 frames and joined at the end. A stopped render resumes from
  the finished chunks when the command is run again; restart any render that stops.
- Run the steps below one at a time to review the plan before the full render. Each tab is done
  fully (plan, stills, render) before the next one starts.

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

## 3. Shot plan and stills grid
Write `examples/<name>/shots.json` by hand (see "How an episode is made"). Check it before any
render:
```
PROJECT=<name> python3 examples/pipeline/build_storyboard.py
PROJECT=<name> python3 examples/pipeline/lint_storyboard.py
PROJECT=<name> python3 examples/pipeline/stills_grid.py
```
`stills_grid.py` renders one still per scene (about 10 s each) into `out/<name>/grid_NN.png`, 12 scenes
per sheet, each labelled with its narration line. Look at every sheet and compare each picture
with its sentence. Fix mismatches in `shots.json` or in the asset code, rebuild, and rerun the grid
for the changed scenes (`--only 3,7`) until every scene matches. Do not render before this.

For the burmese-internet episode the older hand-written plan is still used:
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

## Storyboard grid gate (every video, before any render)
- Before the grid is shown, the creative lead review in `.claude/skills/creative-lead/SKILL.md` must pass:
  narrative fit per beat, the camera plan across the video, and the sent-back notes with what changed.
- Every video gets a richer scene plan, not only the one the user named: every scene matches its
  narration sentence, with at least two props tied to its words, plus the characters, and a named
  setting where the sentence names a place. The lint enforces the prop count; the grid shows the rest.
- Before the render: build the storyboard, run lint, run `stills_grid.py` for all scenes, and
  SHOW the grid sheets (`out/<name>/grid_*.png`) to the user as files, with a one-line note on
  which scenes you changed. Do not render until the user has approved the grid.
- After approval, create `out/<name>/grid_approved` (`touch`). `script_to_mp4.py` refuses to
  render without that file. `--skip-grid-check` exists only for re-renders the user already approved.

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
