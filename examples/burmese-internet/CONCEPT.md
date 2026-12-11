# Burmese internet explainer: concept and shot plan

## What the reference video does

Studied from the 19-minute reference (frames sampled at every cut, 295 shots):

- **A picture for each sentence.** The visual shows what the narration says at that moment: a radio when the narrator mentions radio, a crowd for "millions", a map with dots for regions.
- **A recurring cast.** About seven characters return in every scene, with the same clothes and colours.
- **Sets reused by name.** Bedroom, living room, kitchen, garage, news studio, school hall, snowy village street, office with maps.
- **Words on screen.** Labels, speech bubbles and big word cards quote the word being spoken.
- **Numbers as graphics.** Maps with dots, clock faces, calendars, gauges, cloud cards with years.
- **Hard cuts.** Average shot 3.3 s. Fades to black only at chapter breaks (about five in 19 minutes); short white flashes on reveals.
- **Camera.** Push-ins, pans and corridor dollies. The same move never more than twice in a row.

## What we apply

1. One shot per narration group: 95 groups, split into 196 scenes at a maximum of 9 s.
2. Every shot has a `meaning`: the English reading of its Burmese group.
3. **Every shot shows a subject from its sentence.** A named object (phone, radio, shutter, scales), a person doing the thing the sentence describes, or both. A bare figure on a blank wall is not allowed; a figure alone is only for lines that are about the viewer's own feeling, and even then a setting or prop must carry it.
4. **A word card or speech bubble quotes a key narration word** wherever it helps the viewer follow (e.g. "တန်းတူ" on the equality shot). Only words present in that group's Burmese text are used; the lint fails if they are not.
5. Props pop in on the Burmese word that names them (`cue`). Labels, cards and bubbles show a word copied from the narration.
6. The cast is fixed (below). Each shot lists who is in it, their x position, pose and facing.
7. Settings vary. At most three groups in a row share one setting; the builder fails if a shot breaks this. Mass lines use a crowd (`crowd`), not one figure.
8. Every fifth paragraph starts a chapter: the scene fades through black. Three reveals flash white.

## Cast

| Code | Who | Look |
|---|---|---|
| P | the viewer ("you") | yellow hoodie, black head |
| F | friend | green coat, red cap |
| M | mother | teal top |
| D | father | grey suit, white helmet |
| C | child | small (scale 0.72), orange top, blue cap |
| A | presenter | blue suit (news studio) |
| E | neighbour or farmer | maroon |

## Settings (backgrounds)

`room` (living room), `bedroom`, `kitchen`, `street`, `sky` (outdoor, sunny), `sunset`, `night`, `snow` (village), `studio` (news), `plain` (abstract ground with a light cone), `hall` (school hall, for crowds and the "everyone" lines).

## Prop vocabulary

- **Tech:** phone, nosignal, router, laptop, tv, radio, tower, cable, satellite, battery, camera, mic, videocall
- **Money and trade:** coin, bag, cart, parcel, shop, stall, cup, chartup, chartdown, scales, briefcase
- **Places:** house, family (crowd of people), table, bed, sofa, bookshelf, desk, hospital, closed (door), steps, lamp
- **Nature and weather:** plant, tree, sun, moon, snowpile, shovel, snowman, sled, globe, map, pin
- **Time and data:** clock, calendar, hourglass, gauge, thermo, board
- **Ideas:** bulb, mask, dream, heart, book
- **Callouts (pinned to a cue word):** label, card, bubble, beam; crowd and waves for mass and sound

## How to change the plan

Edit `shots_spec.py` (one entry per group, in order), then run:

```
python3 examples/burmese-internet/shots_spec.py
python3 examples/burmese-internet/build_storyboard.py
python3 examples/burmese-internet/lint_storyboard.py
```

`--plan` on the builder prints the 95 groups with their Burmese text. The build writes `public/projects/burmese-internet/storyboard.json` and `src/remotion/active-storyboard.json`.

## Limits

- The reference narration is Burmese and was not transcribed. The mapping follows our own Burmese script, read group by group, so the English meanings are our translation.
- Only one frame per group is checked at review time (`out/storyboard/`); motion is checked in short test clips.
- **Asset quality is the weak point, not the mapping.** Props are flat icons drawn in `Props.tsx`; the stick figure is the same in every shot; the sets are few (framed-window room, apartment skyline and night skyline repeat often). The narrative mapping is fixed in the spec; drawing more detail, more sets and a richer crowd is a separate art pass (`flat-explainer-art` rules) that changes `src/remotion/shapes/`.
