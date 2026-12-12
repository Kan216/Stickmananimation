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
4. Each scene takes its background, props, pose and camera from
   `examples/burmese-covid/shots.json`, one entry per scene in order. Each entry has a
   `meaning` field (what the sentence says, in English) so the picture can be checked against
   the narration. A shot lists 2-3 `props`; each prop may carry a `cue`, a word or phrase copied
   exactly from that scene's Burmese narration. The builder turns the cue's position in the
   sentence into the prop's `at` time, so the prop pops in when the word is spoken. A missing cue
   stops the build. Keyword tables are only a fallback when there are more scenes than shots.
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

### Assets for each sentence (what the narration names must be on screen)
- Every sentence that names a thing gets that thing: COVID-19 becomes the virus character,
  shops closing becomes a shutter, prices rising becomes a tag, lives lost becomes candles.
  Read the sentence and list the nouns and verbs, then pick the matching kinds from the library.
- A cued prop pops in with a spring at its word. Props with no cue are there from the start of
  the scene, so use cues for anything that carries a sentence's meaning.
- Floating kinds (sun, moon, heart, coin, virus, tag, bulb, dream, chart, phone, laptop, ...) are
  placed by their y value; grounded kinds (house, shop, stall, shutter, desk, family, candles,
  hourglass, ...) stand on the floor line and only their x matters. `Props.tsx` lists which is which
  in `GROUNDED`.
- Keep props off the character: with the figure at x 0.42, props sit at x <= 0.2 or >= 0.7.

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

### Richness
- Every scene has at least two props tied to the sentence's words, plus the characters. A scene
  with only a figure on a plain set is not allowed. The lint warns below two props.
- Use a richer, named setting when the sentence names one; draw new props and settings rather
  than reusing a generic one.

### Captions
- One caption per scene, one sentence per caption where possible.
- Captions sit in the bottom card (`Subtitles.tsx`); scenes keep key props out of that zone.

## Lint (must pass)
`python3 examples/burmese-covid/lint_storyboard.py` checks:
- scene count and caption count match;
- scene durations are between 3 s and 9 s;
- every prop kind exists in `Props.tsx` (an unknown kind would draw nothing);
- floating props are above y 0.6 (grounded props are placed by the floor line);
- every cue appears in its scene's narration and pops in inside the scene;
- no background repeats more than 3 scenes in a row;
- no camera move repeats more than 2 scenes in a row;
- the total duration matches the audio duration within 0.5 s.

## Known gaps
- Cue timing is by character position in the sentence, not measured from the audio. A word
  can land a few tenths of a second early or late; check the first render before trusting a cue.
- Episodes are planned by hand, one shot per sentence (see burmese-explainer-publish). Keyword
  tables are only a fallback for the old burmese-covid and burmese-internet builds. A sentence
  with no matching asset must get a new drawn asset, not a text card.
- Settings `studio`, `hall`, `bedroom`, `kitchen` have no scenery in `Background.tsx`; they show a
  flat colour. Draw scenery for a setting before using it.
- The character is one figure; there is no second character or hand-held prop variety.
- Camera moves are simple (push, pull, pan). No cut-on-action or match-cut.
