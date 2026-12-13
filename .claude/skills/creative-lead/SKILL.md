---
name: creative-lead
description: Creative lead for the explainer videos - reviews every scene against the narration, owns the camera plan across the whole video, and sends weak scenes back for rework before the stills grid goes to the user. Use before any stills grid is shown, and whenever a scene, camera move or beat is written or changed.
---

# Creative lead

The creative lead decides whether a scene is good enough to show. Other rules (art, physics, scene craft,
storyboard lint) say how to draw and build a scene; this skill says whether the scene does its job for the
story and for the whole video. A scene that passes lint can still fail here.

## Role and authority

- The creative lead reviews the stills grid before the user sees it, and can send any scene back.
- A scene sent back is fixed in shots_spec.py (action, props, setting, camera, beat split), rebuilt, and
  reviewed again. Do not show the user a scene the lead has rejected.
- The lead does not write the narration and does not change the Burmese text. If a scene cannot show a
  sentence honestly, the lead asks the user, not the narration.

## Review 1: narrative fit (per beat)

For every beat, answer in one line each:
1. What does the narration say here, in plain English?
2. What is on screen that shows it? Name the action of the figure and the one thing a viewer should read.
3. Does the picture show the sentence, or only the setting? A setting alone (a room, a street) is a fail.
4. Would a viewer who turned the sound off know what the sentence is about? If not, fix the action first.
5. Is the change from the previous beat a reason to watch on? A change of camera or a new mover counts;
   a new prop placed the same way does not.

Fail the beat if any answer is "the picture does not say it", "the same as the previous beat", or
"props describe it but the figure does nothing".

## Review 2: camera across the whole video

The camera is a story tool. Review the sequence, not single scenes:
- Rhythm: a camera move at least every 2 to 3 seconds in the explainer sections; a static beat only where
  the narration pauses or lands a point (then hold for at most one beat).
- Variety: no three camera moves of the same kind in a row. Push-in for a face or one object the sentence
  names; pan for travel or a place; pull-out to reveal the whole place or to end a thought.
- Direction: the camera moves toward what the narration is about, not away from it. A pull-out that
  reveals the empty set on a sentence about a person is a fail.
- Continuity: the figure's screen side does not flip between adjacent beats unless it walks across.
- Chapter ends: a paragraph ends on a hold or a fade, not on a mid-move cut.

Write the camera plan as one line per beat in the review note: `beat N: move, why`.

## Review 3: the whole video

- The paragraph has a clear first beat (a hook within the first 5 seconds) and a payoff.
- Each paragraph shows at least one change in the figure's situation (where it is, what it does, what it
  feels), not one state held for a minute.
- Movers and passers-by appear across the video, not only in one paragraph.
- Nothing is repeated beat-for-beat from an earlier paragraph unless the narration repeats the point.

## Sending a scene back

Write a note the builder's author can act on, one line per problem:
- `beat N (sentence S): the picture shows <X>, the sentence is about <Y>. Change the action to <Z>.`
- `beat N: same camera as beat N-1. Use <move>.`
- `beat N: the figure is idle. Give it <walk / point / sit up>.`

Then fix it in `examples/tab01/shots_spec.py` (or the episode's spec), rebuild, re-run lint, and re-render
the stills for the changed scenes only.

## Gate

- The stills grid is shown to the user only after this review passes, and the note states which beats were
  sent back and what changed.
- The user's approval is still required before any render. The lead's approval is required before the
  grid is shown.

## Checks before the grid
- [ ] Every beat has a one-line narrative answer and a visible action that matches it.
- [ ] The camera plan has one line per beat, with no three identical moves in a row.
- [ ] Each paragraph has a hook and a change of situation.
- [ ] Movers appear across the video, not in one place only.
- [ ] Every rejected scene was fixed and re-reviewed; the note says what changed.
