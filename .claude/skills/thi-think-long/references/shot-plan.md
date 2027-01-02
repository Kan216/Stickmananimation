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

Top level: `title`, `shots`, `music`, `thumb`, `burnCaptions` (subtitles in the picture; the user wants them, so set it to `true`).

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

Subtitles are cut from the script by the build, one line at a time, each shown while its words are
spoken. Lines break at spaces, by preference at commas and pauses, and never between a number and its
noun or inside a quotation. If the build says a line is too wide, put a space in the script where it may
break. With subtitles on, large words, numbers, prints and photo credits move up by themselves; keep
anything new you draw out of the bottom 170 pixels.

`at` inside a shot is seconds from the shot's start, or a phrase: `"@မြစ်ထဲ"` is when the
narrator says it, `"@မြစ်ထဲ+0.2"` a little later. Use phrases: they survive a new recording. The
build stops when a phrase comes so late in its shot that nobody could read it: move the shot's
`part`, or let the words arrive a little early with `-0.4`.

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
- `sequence`: the same name on shots that tell one event in one place, such as a bell being lifted.
  They may then be more than two of a type in a row. Change the camera in each.
- `hush`: seconds of near-silent music before this shot, such as `0.9` ahead of a reveal.

## Shot types

| Type | Shows | Main fields |
| --- | --- | --- |
| `world` | A 3D place lit by one lamp | `set` (see Places below), `camera` {from, to, look, lookTo}, `eventAt`, `shake` {at, dur, power}, `people`: false for an empty place |
| `photo` | A real picture | `src`, `mode`: full or print, `focus` [x, y], `zoom` [a, b], `front` (cut-out for depth), `caption`, `natural` |
| `clip` | Stock footage or a HyperFrames piece | `src`, `startFrom`, `natural` |
| `document` | A page with the key line marked | `kind`, `masthead`, `date`, `headline`, `quote`, `mark` {text, at}; or a real page: `scan`, `view` [from, to] of {x, y, wide}, `marks` {x, y, w, h, at}, `credit`, `recreated: false` |
| `map` | A place found and a route drawn | `from`, `to` as [west, south, east, north], `detail` (10m when close), `pins`, `route`, `rivers` |
| `board` | How people and places connect | `items` {id, x, y, title, note, src, hot}, `links` {a, b, at}, `focus` {at, x, y, zoom} |
| `timeline` | Years in order | `events` {year, title, at, hot} |
| `number` | One figure that matters | `value`, `unit`, `label` |
| `kinetic` | The line itself, when the words are the point | `lines` (rows of {text, at, hot}), `size` |
| `chapter` | A folding manuscript opens on the title | `number`, `title` |

### Places

| `set` | What it is | Its own fields |
| --- | --- | --- |
| `river`, `pagodas`, `forest`, `underwater` | General scenery | `subject`: boat, raft-bell, bell, none; `sinkAt` |
| `great-bell` | A giant bell and its frame | `state`: hung, fall (breaks at `eventAt`), ground (in grass; `chip`), bare (men pushing), section (cut open), jacks, steel |
| `foundry` | Furnaces pouring into a mould | `state`: offer (jewels thrown in); `tone: cold` puts the fires out |
| `crossing` | Two joined boats carry the bell | |
| `canal` | The canal cut open to show the water | `state`: enter (dam closes at `eventAt`), rise (`rise` [a, b] shows part of the lift), drain |
| `paya` | An unfinished giant brick pagoda | `state`: plain, build, ghost (gold outline of the planned height), quake |
| `white-pagoda` | A white terraced pagoda | `state`: plain, quake |
| `tsar`, `gramophone`, `glass` | A cracking bell in a fire; a record playing; a drinking glass that shatters | `eventAt` |
| `house` | Inside a bamboo house at night, 1900s | `state`: calm (mother, daughter, lamp), foot (close on a bandaged foot), arrive (men at the door), point (one points at `eventAt`), jump (a shadow crosses at `eventAt`), shadows (figures on the wall only), morning (empty) |
| `village` | Stilt houses among toddy palms | `state`: day, arrive (walkers), night (`rise` [a, b]: 0 is 10 pm, 1 is dawn; figures move in the lit door) |
| `betel` | A betel leaf on a lacquer tray | turns red at `eventAt` |
| `jail` | The gate of a walled colonial jail | `state`: wall (shut, in the rain; lightning at `eventAt`), leave (opens at `eventAt`, people walk out), shut (closes at `eventAt`) |
| `jail-yard` | Inside it: wards with iron roofs, a two-storey hospital block | `state`: yard (men drawn up), count (hospital windows light up, `rise` [a, b]) |
| `ward` | A long dormitory at night; sleepers are shapes under cloths | `state`: sleep, spread (they turn red, `rise`), out (their lamps go out, `rise`), crowd (men fill the gangway from `eventAt`), empty (by day) |
| `jail-well` | A brick well; the ground under a jail | `state`: lime (the water clouds at `eventAt`), graves (old graves show at `eventAt`) |
| `desk` | A doctor's or clerk's desk by lamplight | `state`: medicine (a bottle falls at `eventAt`), order (a sealed letter is buried by papers), microscope, ledger (names fade from `eventAt`) |
| `street` | Downtown Yangon | `state`: crowd (monks and people walk to the pagoda), line (soldiers, trucks behind), trucks, run (shots at `eventAt`), range, empty |
| `camcorder` | One small camera | `state`: road (falls at `eventAt`), held, taken (lifted away at `eventAt`), table, handover, hidden (a drawer), stone (carved on a grave) |
| `tape`, `monitor`, `papers` | A cassette; an old screen; a desk | tape: reels, ribbon (dark part from `eventAt`), erase. monitor: `show`: march, police, army, self, black, range, taken. papers: notebook (torn at `eventAt`), petition (`rise`), message |
| `field`, `un`, `airport` | Kyaikkasan; the UN in New York; Mingaladon, 1974 | field: quiet, full, seize (`eventAt`). un: day, half (`eventAt`). airport: arrive (until `eventAt`), alone |
| `procession`, `campus` | A coffin in a sea of people; Rangoon University | procession: march, shoulders, fire (`eventAt`). campus: day, rally, night, raid (`eventAt`) |
| `union-ground`, `kandawmin` | The Students' Union plot; ground under the Shwedagon | union-ground: union (blown up at `eventAt`), empty, build (`rise`), tomb, break (`eventAt`). kandawmin: plot, sealed, today, cemetery |
| `mausoleum`, `attic` | The Martyrs' Mausoleum; its roof space with three packets | `state`: calm, night, climb, ceremony, bugle (from `eventAt`), flagcar, blast (`eventAt`), ruin, new (1985), memorial |
| `evidence` | Things on a table, close | `state`: remote (pressed at `eventAt`), bombs, camera, dollars, grenade, honour |
| `pagoda-road`, `harbour` | The road under the Shwedagon; the Yangon river | pagoda-road: pass, window, motorcade, city. harbour: sea, dock, sneak, blocked, wait |
| `creek`, `kawhmu` | A jetty and drinks shop at night; river bank and rice fields | creek: shop, still, swim, crowd, wade, surround, grenade (`eventAt`), caught. kawhmu: dawn, dollars, row, slip, police, blast (`eventAt`), paddy, hide, cordon, rush (`eventAt`), after |
| `hospital`, `hut` | A large old ward; a nipa hut, a flyover, a nunnery | hospital: busy, still, theatre. hut: hut, bridge, nun, empty |
| `court`, `cell`, `lawbooks` | A colonial courtroom; a cell or a noose; a shelf of law reports | `state`: dock (three men), box (one man), witness (leaves the box at `eventAt`), bench, scales (tip at `eventAt`), attack (shadows on the wall, `eventAt`); bars, open (`eventAt`), rope (falls at `eventAt`); a volume slides out at `eventAt`; its spine: `gazette`, `prisons`, or by default Upper Burma Rulings |
| `delta`, `hamlet` | Rice fields and a stilt village, 1900s-1920s | delta: field (reapers, ox cart), wide, gang (torches at night), walk (one man), birds (fly up at `eventAt`). hamlet: day, police, ring (people round something unseen), night, shut (lights go out from `eventAt`), torches, porch, feud, empty |
| `outpost`, `records` | A wooden police station; an archive and its files | outpost: day, night, dare (a man stops at the steps at `eventAt`), desk, chair (empty at `eventAt`). records: shelves, file and stamp (the cover says HENZADA 1926; stamped UNDETECTED at `eventAt`), stack (`rise`), pull and back (`eventAt`), three (Crown 1888, Appeal 1890, Crown 1890) |
| `pwe` | A village theatre at night | show, dark and scatter (`eventAt`), after |
| `hill-path`, `ravine`, `deserted` | A mountain path above Mogok; a gully; an abandoned village | hill-path: walk (a mother, daughter and son), empty, soldier, patrol, meet, reach, stick, shot, basket, rifle (each at `eventAt`), flee, mules, pair. ravine: quiet (leaves lie there), leaves (they fall from `eventAt`), search, edge. deserted: empty, hide, run |
| `cantonment`, `hill-field`, `hill-cemetery`, `ruby-mine` | A hill station; potato terraces; soldiers' graves; the mines | cantonment: day, parade, night, return, search, build, gone. hill-field: work, birds (`eventAt`), stop, evening. hill-cemetery: today, basket. ruby-mine: dig, guard, ruby (stones on a brass tray) |

People in these places have no faces, so keep the lamp behind them: they read as outlines. Lit from the front they look like dolls.

`eventAt` is when the thing happens; a negative number means it has already happened. `rise`,
`eventAt` and the camera let one place carry a whole sequence. Try a camera by drawing single
frames, not by guessing: `frames.py <slug> --shots f06 --at 0.2,0.9`.

A `full` photo is cut to the middle of the screen's shape before `focus` applies, so crop a tall picture to 16:9 first. `number` takes its `value` as plain figures; the screen shows Burmese ones.

`src`, `front` and `scan` are paths inside `public/`. `x` and `y` run from 0 to 1.

Document pages draw unreadable strokes for text we do not have. Only real words go in `quote`:
an invented quotation on an old page is a forgery, even as decoration. To show a summary in our own
words, give it the masthead `အကျဉ်းချုပ်` and no date.

With a real page, the camera goes from one spot of `view` to the other and a marker runs along each of `marks`; all are
parts (0 to 1) of the page's size. Choose `wide` so that a whole line of print fits the screen (about 1.24 for a page of
text), and give the Burmese meaning of the marked line in `text`, at the default lower left. `h12` in
`episodes/ma-chun/plan.py` is a good model.

Map outlines are coarse below about one degree across. Add `rivers` from known coordinates,
keep pins apart with `side` (left, right, top, bottom), and look at the frame.

Put whole words in each `text` item. Never split a Burmese word into letters to animate it:
the stacked marks come apart.

## Pacing rules (the build checks the first two)

- 3-6 s for most shots; never over 7, or 9.5 for `world`, `map`, `board` and `timeline`, which
  move inside themselves.
- Never three of the same type in a row (photos, clips and a `sequence` excepted).
- In the first 30 seconds, cut faster: 2-4 s.
- One idea in cinnabar or gold per frame. If two things are hot, neither is.
