---
name: explainer-engine
description: The storyboard-to-video engine rules for the Burmese explainer - how audio timings become scenes, how keywords choose props and poses, how camera and variety are set, and what the lint and render checks must pass. Use when changing examples/burmese-covid/build_storyboard.py, the storyboard JSON or the Explainer composition.
---

# Explainer engine rules

The engine turns a narration script into a storyboard JSON, and the Explainer composition
renders it. The rules below keep the video matched to the narration and free of cheap
repetition.

## Research basis
- Narration drives the timing: the voice track sets the length of each shot, so scene
  boundaries follow sentences. Source: https://kurzgesagt.org/youtube/
- Scene variety matters: the visual treatment should change with the topic and setting.
  Source: https://medium.com/@savytecharticles/animated-video-production-how-kurzgesagt-videos-are-made-and-why-they-are-so-fascinating-f2b8a8abe0a3
  (secondary; treat as direction, not proof)

## Pipeline
1. `gemini` TTS per paragraph -> narration WAV/MP3 with paragraph gaps (0.45 s digital silence).
2. Paragraph times come from the silence gaps; sentence times are split by character count.
3. Sentences under 3 s merge into the previous scene (`MIN_SCENE`).
4. Each scene takes its background, prop, pose, prop position and camera from
   `examples/burmese-covid/shots.json`, one entry per scene in order. Each entry has a
   `meaning` field (what the sentence says, in English) so the picture can be checked against
   the narration. Keyword tables are only a fallback when there are more scenes than shots.
5. The storyboard JSON goes to `public/projects/burmese-covid/storyboard.json` and
   `src/remotion/active-storyboard.json`.
6. Lint (`examples/burmese-covid/lint_storyboard.py`) must pass before any render.
7. Render stills first, then the full video with `--concurrency=1`.

## Rules

### Timing
- One scene per sentence, or per merged group of short sentences, so the picture changes with
  the narration.
- No scene longer than 9 s. Split longer sentences at a Burmese comma (`၊`).
- No scene shorter than 3 s, so the eye can read the caption and the motion.

### Shots must match the meaning (why keywords were not enough)
- Keyword matching gave random-looking pictures: about 25 keywords, and every other sentence got
  a prop and pose from a fixed cycle. Each sentence now gets a hand-written shot in
  `shots.json`: the setting, prop, pose and camera chosen for what the sentence means.
- When the script changes, rewrite the shots for the changed sentences. The lint fails if the
  shot count does not match the scene count.
- Captions cover the bottom of the frame. Keep the character's feet and the bases of floor
  props above the caption card; otherwise move the floor line or the card.

### Props and poses from narration (fallback only)
- Airborne kinds (sun, moon, heart, coin) are placed high (y about 0.24). Ground kinds
  (house, car, truck, table, chair, lamp, plant, tree, pagoda, book, phone, flame) are on the
  floor line. The builder enforces this with its `AIRBORNE` set.
- Each keyword table is ordered: the first keyword in the sentence wins. Add a keyword only
  when its prop is in the renderer's prop library.
- Poses cycle through `POSE_CYCLE` when no keyword matches. Never repeat the same pose in
  consecutive scenes.

### Variety
- No more than 3 consecutive scenes on the same background. If the paragraph setting would
  do that, alternate with the next paragraph's background for one scene.
- No more than 2 consecutive scenes with the same camera move.
- Every scene has a visible change in motion: a character action, a prop landing or a camera
  move.

### Captions
- One caption per scene, one sentence per caption where possible.
- Captions sit in the bottom card (`Subtitles.tsx`); scenes keep key props out of that zone.

## Lint (must pass)
`python3 examples/burmese-covid/lint_storyboard.py` checks:
- scene count and caption count match;
- scene durations are between 3 s and 9 s;
- airborne props are above y 0.5, ground props are at or below y 0.5;
- no background repeats more than 3 scenes in a row;
- no camera move repeats more than 2 scenes in a row;
- the total duration matches the audio duration within 0.5 s.

## Known gaps
- Keyword coverage is about 25 terms, so many captions use the paragraph's default prop.
- The character is one figure; there is no second character or hand-held prop variety.
- Camera moves are simple (push, pull, pan). No cut-on-action or match-cut.
