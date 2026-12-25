# Shot plan

Contents: telling the story, timing, fields every shot can have, the shot types, pacing rules.

## Telling the story

| Part | Share | What it does |
| --- | --- | --- |
| Cold open | first 15-25 s | The strangest true moment, mid-action, then the question. No greeting, no channel intro before it. |
| Title | 3-4 s | Chapter card or title sting, on the first big sound |
| The world before | 15% | Who, where, when: map, timeline, a place |
| It goes wrong | 25% | One event at a time, in order |
| The evidence | 30% | Documents, numbers, the board. Turn a fact over every 30-40 s |
| The theories | 20% | One at a time, each with its strongest point and its hole. Board, cold colours |
| What we know | last 30 s | What is proven, what is not, back to the first picture |

End each part on an open question. Put a quiet second (`hush`) before each reveal: the drop in
music makes the picture land harder than a louder hit.

Show the noun. If the sentence names a river, the river is on screen; if it names a year, the
year is. A picture that only sets a mood is allowed for a breath, not for a run of sentences.

## Timing

Top level: `title`, `shots`, `music`, `thumb`, `burnCaptions` (off by default).

- `music`: `[{"role": "music-dread", "from": "s01", "to": "s09", "gain": 0, "offset": 0}]`. `from`
  and `to` are shot ids, both included; `offset` skips into the track. A shot in no range has no
  music.
- `thumb`: `{"hook": ["first line", "second line"], "hotLine": 1}` with either `src` (a picture) or
  `world` (fields of a `world` shot) and `worldTime` (the second to freeze). Each line is sized to
  fill the left 60%, so keep the subject right of that. `"hideLamp": true` in `world` keeps the
  light but hides the lamp and its post, which behind words can look like a Burmese mark.

A shot takes its time from the narration:
- `"say": 4` covers sentence 4; `"say": [4, 6]` covers 4 to 6. Numbers come from `timings.json`.
- `"part": [0, 0.5]` takes the first half of that range, so one long sentence can have two shots.
- `"dur": 4` sets seconds by hand, for episodes with no voice.

Shots must follow each other with no gap; the build stops if they do not.

`at` inside a shot is seconds from the shot's start, or a phrase: `"@မြစ်ထဲ"` is when the
narrator says it, `"@မြစ်ထဲ+0.2"` a little later. Use phrases: they survive a new recording.

## Fields every shot can have

- `tone`: `warm` for what is documented, `cold` for what is unknown. This is the channel's main
  visual signal, so choose by meaning and not by mood.
- `in`: `cut` (use for most), `whip` (energy, a change of place), `dip` (time passes),
  `lantern` (light opens onto a chapter or reveal), `flash` (a hit; at most a few an episode).
- `evidence`: `record`, `claim` or `legend`, from `facts.md`. Shown as a seal.
- `recreated: true` when the picture is a drawing or 3D scene, or `credit: "source"` when it is
  real. Needed on every photo, clip, document and place.
- `text`: lines over the picture, `[{"text", "at", "hot"}]`; `textPos`: `lower-left`,
  `upper-left`, `lower-right`, `centre`. Put it where the picture is empty.
- `sfx`: `[{"role", "at", "gain"}]`. Sounds marked `bed` in `sounds.json` run to the end of the shot.
- `hush`: seconds of near-silent music before this shot, such as `0.9` ahead of a reveal.

## Shot types

| Type | Shows | Main fields |
| --- | --- | --- |
| `world` | A 3D place lit by one lamp | `set`: river, pagodas, forest, underwater; `subject`: boat, raft-bell, bell, none; `sinkAt`; `camera` {from, to, look} |
| `photo` | A real picture | `src`, `mode`: full or print, `focus` [x, y], `zoom` [a, b], `front` (cut-out for depth), `caption`, `natural` |
| `clip` | Stock footage or a HyperFrames piece | `src`, `startFrom`, `natural` |
| `document` | A page with the key line marked | `kind`, `masthead`, `date`, `headline`, `quote`, `mark` {text, at}, `scan` (a real scan) |
| `map` | A place found and a route drawn | `from`, `to` as [west, south, east, north], `detail` (10m when close), `pins`, `route`, `rivers` |
| `board` | How people and places connect | `items` {id, x, y, title, note, src, hot}, `links` {a, b, at}, `focus` {at, x, y, zoom} |
| `timeline` | Years in order | `events` {year, title, at, hot} |
| `number` | One figure that matters | `value`, `unit`, `label` |
| `kinetic` | The line itself, when the words are the point | `lines` (rows of {text, at, hot}), `size` |
| `chapter` | A folding manuscript opens on the title | `number`, `title` |

`src`, `front` and `scan` are paths inside `public/`. `x` and `y` run from 0 to 1.

Document pages draw unreadable strokes for text we do not have. Only real words go in `quote`:
an invented quotation on an old page is a forgery, even as decoration. To show a summary in our own
words, give it the masthead `အကျဉ်းချုပ်` and no date.

Map outlines are coarse below about one degree across. Add `rivers` from known coordinates,
keep pins apart with `side` (left, right, top, bottom), and look at the frame.

Put whole words in each `text` item. Never split a Burmese word into letters to animate it:
the stacked marks come apart.

## Pacing rules (the build checks the first two)

- 3-6 s for most shots; never over 7, or 9.5 for `world`, `map`, `board` and `timeline`, which
  move inside themselves.
- Never three of the same type in a row (photos and clips excepted).
- In the first 30 seconds, cut faster: 2-4 s.
- One idea in cinnabar or gold per frame. If two things are hot, neither is.
