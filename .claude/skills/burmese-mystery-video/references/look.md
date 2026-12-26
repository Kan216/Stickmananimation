# The look: lacquer and lantern

Burmese lacquerware at night, seen by one lamp. Colours are in `src/mystery/theme.ts`.

| Colour | Use |
| --- | --- |
| Lacquer `#120B0A`, `#22110F`, `#3B1E18` | Ground for everything documented |
| Gold leaf `#E5A62E` | The key word, years, map lines |
| Cinnabar `#D63A1C` | The one thing that went wrong: a death, a loss, a last known place |
| Palm leaf `#E2CC9B`, bone `#F5EBD5` | Paper, reading text |
| Monsoon `#071317`, `#0E2229`, `#1F4A54` | Ground for everything unknown |

- Warm against cold is a statement about proof. A theory in gold tells the viewer it is true.
- Gold leaf is `gold.webp` (whole) and `leaf.webp` (worn) in `public/mystery-kit/`, drawn by
  `make_textures.py`. Use it for the title and the one big number, not as decoration everywhere.
- One lamp per place. It leads the eye, so put it by the subject and let the rest fall away.
- Headlines: Noto Serif Myanmar Black. Labels and reading: Noto Sans Myanmar. Latin: Spectral.
  Line height at least 1.6: Burmese marks above and below collide under that.
- Text sits left, not centred, except where the picture is centred.
- People are outlines from behind. We do not have the faces of the dead, and an invented face
  misleads. Use a real portrait with its credit when one exists.
- Photographs and stock are pulled to one grade by the engine. Set `natural` only when the
  colour itself is evidence.

What the reference style (Magnates Media) contributes is method, not appearance: constant
camera movement, evidence as objects, words landing on the beat, chapters with their own
music. Do not copy its graphics, fonts, music or footage.

To add a place, write it in a file in `shots/places/` as a function of time only, with seeded randomness
(`rnd`), and add it to `SETS`. Give it a near, middle and far layer, mist between them, and one
lamp. Check it at three moments.
