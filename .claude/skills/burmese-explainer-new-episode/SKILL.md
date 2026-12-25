---
name: burmese-explainer-new-episode
description: Creates a new episode of the Burmese "What if..." stickman explainer series, from a topic to a Burmese script in series format, a title, description and tags, a shot plan, a thumbnail, and a hand-off to rendering and scheduling. Use when starting a new episode topic, writing or reviewing its script, planning its shots, or preparing its upload metadata. For rendering and YouTube upload of a finished episode, use burmese-explainer-publish.
---

# Burmese explainer: new episode

The series asks one "What if..." question per episode and answers it in about 8 to 10
minutes. The reference episodes are `examples/burmese-internet/` (626 s) and the
animal, sleep, teleport, work, population, sea and Mars episodes (508 to 551 s).
Paths below are from the repo root.

## Hard limits
- Title at most 100 characters, counting Burmese and English together. YouTube rejects
  longer titles: the Mars title was 104 characters and failed until it was shortened.
  Measure with `len()` before any upload.
- Thumbnail 1280x720, PNG or JPEG, at most 2 MB.
- Video 1920x1080, H.264 with AAC. Length 8 to 10 minutes.
- Publish slots are 9 PM Bangkok = 14:00 UTC, one episode per day.

## Current blocker: the pipeline is fixed to one episode
The build scripts hard-code the internet episode's paths. Running them for a new episode
would overwrite that episode's timings, shots, storyboard and thumbnail output. Do not run
the build for a new episode until these are made episode-specific:
- `align_sentences.py`: `SCRIPT` and `OUT` (timings).
- `build_storyboard.py`: `TIMINGS`, `SHOTS_FILE`, the `audioSrc`/`musicSrc` paths, `TITLE`,
  and the `storyboard.json` output.
- `shots_spec.py`: the plan is one hand-written file per episode, and it writes
  `shots.json` to a fixed path.
- `lint_storyboard.py` and `contact_sheet.py`: fixed storyboard and shots paths.
- `build_thumbnail.py`: fixed output name `out/thumbnail-internet-1yr.png`.
- `src/remotion/active-storyboard.json` is shared, so only one episode can render at a time.

Until that is done, the creative steps below can still be completed, and the build steps
must wait.

## 1. Topic and title
- Start from one "What if..." question a wide audience can follow.
- Write the title as `<Burmese question>? | <English question>`, for example
  `အင်္ဂါဂြိုဟ်ပေါ်မှာ မြို့တွေ တည်ဆောက်နိုင်ရင် ဘာဖြစ်မလဲ? | What if humans built cities on Mars?`
- Measure it: `python3 -c "print(len('<title>'))"` must be 100 or less.
- Get the user's approval of the topic and title before writing the full script.

## 2. Script (Burmese)
- Save to `examples/<episode>/script-my.txt`. Paragraphs are separated by a blank line.
- Structure, following the internet episode's 26 paragraphs:
  1. Open with the viewer: "imagine you wake up and..." (`ခင်ဗျား ... စိတ်ကူးကြည့်လိုက်ပါ`).
  2. Build the situation step by step, one concrete picture per paragraph.
  3. Follow the consequences: money, work, food, people, and then society.
  4. Ask the question the video is about, and give a plain, honest answer that does not
     tell the viewer what to believe.
  5. Close by returning to the viewer.
- Use plain spoken Burmese, the same register as the existing scripts. Keep sentences short
  enough for the aligner to split at pauses.
- Check the length after narration, not before: the timings decide the runtime.

## 3. Metadata (shared pattern for all episodes)
- **Description:** 2 Burmese paragraphs. The first sets up the question; the second opens
  with "ဒီအဖြစ်အပျက်ကို စဉ်းစားကြည့်ဖို့ ဗီဒီယိုပါ။" (the video is for thinking this through).
  Then a blank line and `English summary:` with 2 sentences in English.
- **Tags:** 6 to 8, comma-separated. Always include `what if` and `stickman`, plus the topic
  in Burmese and English, and `myanmar` or `burmese explainer` as the series uses them.
- Get the user's approval of the title, description, tags and publish slot before upload.

## 4. Narration audio
- The narration comes from the user (TTS or the voice clone, from the Gradio link).
- Save it as a WAV or MP3 with the script, and check its length.

## 5. Shot plan
- Read `examples/burmese-internet/CONCEPT.md` first. Its rules apply to every episode:
  - One clear subject per narration group, taken from the sentence. No bare figure on a
    blank wall.
  - A word card or speech bubble that quotes a word copied from that group's Burmese text.
  - Props appear on the word that names them (`cue`).
  - The cast is fixed (P, F, M, D, C, A, E). Each shot lists who is in it, their position,
    pose and facing.
  - No setting runs more than three groups in a row.
  - A chapter break (fade through black) every 5 paragraphs; flashes on reveals only.
- Write one `G(meaning, bg, characters, props, flash)` entry per narration group, in order,
  with an English `meaning`.
- Check it with the lint in the publish skill before any render.

## 6. Thumbnail
- Pick the hook from the script: 2 to 4 Burmese words copied exactly from the narration.
- Use the expression figures (`shock`, `smug`, `angry`, `worried`, `happy`) from the
  `ThumbFig-<expr>` compositions.
- Style: dark glow background, large figure on the right, outlined hook text on the left,
  a crossed-out symbol for the topic if it helps. Draw Burmese with PIL + Raqm.
- View it at full size and at phone size (about 320 px wide) before approval.

## 7. Build, render and schedule
- Once the blocker above is fixed, run the build steps in `burmese-explainer-publish`:
  align, shot plan, storyboard, lint, `tsc`, thumbnail, full render.
- The render takes about 75 minutes for a 10-minute episode. Check the MP4's duration
  against the storyboard's `durationSec`.
- Upload and schedule with `burmese-explainer-publish`, which holds the approval gate.
  Do not upload before the user approves.

## Checklist before reporting an episode ready
- Title 100 characters or less, measured.
- Script in series format, 8 to 10 minutes after narration.
- Metadata approved; synthetic-content disclosure as the user decided for that video.
- Shot plan lints; no setting repeats more than three groups in a row.
- Thumbnail approved at full and phone size.
- Build paths are episode-specific, so the internet episode's files are untouched.
