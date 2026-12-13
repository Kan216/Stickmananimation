---
name: scene-artist
description: Scene craft for the explainer - how to build a shot that looks alive and matches the narration. Covers beats (2-3 second shots), layered settings with depth, ambient life and passers-by, action over props, camera rhythm and drawing checks. Use before writing or changing any shots_spec.py entry, any new setting, or any moving-cast asset.
---

# Scene artist rules

The reference that set the bar is the 28-second street sample (see Research basis). Our video is
judged against it, so each rule below is checked against that sample, not against taste.

## Research basis

Frames were extracted from the uploaded sample (28 s, 852x480) and read one per second:
- About twelve distinct shots in 28 s: a new picture every 2 to 3 seconds.
- Every setting has layers: far buildings, mid street or interior, near props, ground strip.
- Something is always moving behind the figures: a passing car, a cyclist, a pigeon, a walker with a dog,
  a bus. Nothing in the background is frozen for a full shot.
- The camera changes on almost every shot: push-in on a face, pan along the street, pull-out to the whole block.
- A white arc shows sound. It appears where the sound is spoken, not as a constant overlay.

## Rules

### 1. Beats, not sentences
- A sentence longer than about 3 seconds is cut into beats (`BEATS` in shots_spec.py, builder `beats`).
- Each beat changes at least one of: the action, the camera, the cast position, or the setting.
- Two beats in a row must not be the same picture. The builder merges identical scenes; a beat that
  only repeats the last one is a mistake to fix in the plan, not in the builder.
- Keep the beat count in step with the words: one beat per clause, not one per word.

### 2. Action carries the meaning
- The figure does the thing the sentence says: looks at the clock, lies down, sits up wide, walks to the
  window, stretches. A prop that only names the thing is the last choice, not the first.
- Use a walk (walk_to) for any movement toward something. A figure that only stands still for
  a whole beat is a sign the beat has no action yet.
- If the sentence has a change over time (dawn, a crowd growing, a heart beating), show the change in
  the beat sequence, not with two props placed side by side.

### 3. Layered settings
- Every setting has at least three depth bands: far (hazed, low contrast), mid (the set), near (props
  and figures). A bare wall or sky with one prop is not a setting.
- Use the window, the street, the skyline and the ground line to say where the figure is.
- Light comes from the upper left (flat-explainer-art); the lit side of the figures faces it.

### 4. Life in the background
- Each setting with a street, road, sky or crowd gets at least one mover: a passer-by, a vehicle, a bird.
  Movers are the `passcar`, `passbike`, `passpigeon`, `passwalker` props (src/remotion/shapes/Movers.tsx).
- Movers cross the frame across the scene; their x and tx set the path. Give them a ground line y
  (0.80 to 0.86) except the pigeon, which uses its flight height.
- A mover never covers the main figure's face: keep it at the far side or behind the figure's depth band.

### 5. Camera rhythm
- Adjacent beats use different camera moves (push-in, pan-left, pan-right, pull-out, static).
- A push-in is for a face or a single object the sentence names; a pull-out is for the whole place.
- No camera move longer than the beat it belongs to.

### 6. Drawing checks (before any stills grid)
- Every prop stands on the ground line it claims, or is a clearly airborne object (pigeon, sun, moon).
- Every figure's feet are on the set's floor line (groundY) unless it is lying on a bed or sitting on a chair.
- No two props of the same kind in one beat (two clocks, two calendars) unless the sentence names two.
- No prop covers the caption area (the bottom 15% of the frame) or the main figure's head.
- A beat with fewer than two props or movers is too empty unless it is a single close-up.

## Checks before commit
- [ ] Each sentence longer than ~3 s is split into beats, and each beat changes something visible.
- [ ] Each setting has far, mid and near layers, and at least one mover when it has a street, sky or crowd.
- [ ] Each beat's figure has an action that matches its words.
- [ ] Adjacent beats differ in camera or cast.
- [ ] The stills grid shows no duplicate neighbours and no floating or buried prop.
- [ ] The grid has been shown to the user before any render.
