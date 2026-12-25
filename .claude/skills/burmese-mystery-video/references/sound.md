# Sound

Sound is half of this format. A viewer forgives a plain picture sooner than a cheap whoosh.

## Choosing

An effect must be something in the scene: the raft's timber, the page, the insects of that
forest. Ask what a microphone would hear there. For moments with no physical sound (a year
landing, a reveal) use low, short, soft-edged hits, not cartoon or trailer noises.

- Record of a real thing, close and dry, over a synthetic one.
- 48 kHz or 44.1 kHz WAV where offered; MP3 at 192 kbps or more otherwise.
- Never meme sounds, stock record scratches, camera-shutter spam or a whoosh on every cut.
- Every place has a bed (wind, water, room) under it. Silence between places sounds like a fault.
- Listen for what is wrong: clipping, a voice in the background, a loop that clicks.

About one effect per shot on average, two or three on a reveal, none on some cuts.

## Music

One track per part of the story, changed at chapters: dread for the cold open, a steady pulse
for the investigation, something thin and cold for the theories, near-silence before the
answer. Instrumental only. It must hold under speech, so avoid busy melodies.

## Where from

| Source | Licence | How |
| --- | --- | --- |
| Pixabay | Pixabay Content Licence, no credit needed | Site only; its API has no audio. If the site refuses automated visits, give the user a short list of exact search words and take the files from them |
| Freesound | Use CC0. CC BY needs credit in the description. Not CC BY-NC: the channel earns money | Has an API with a free key |
| YouTube Audio Library | Free for YouTube; some need credit | In YouTube Studio; the user downloads |
| Sounds the user owns | Theirs | Ask for proof only if unclear |

"No copyright" in a title is not a licence. Pixabay music can still draw a Content ID claim, so
keep the download page link and licence for each track.

`episodes/<slug>/sounds.json` maps each role in the plan to a file:

```
"wood-creak": {"file": "public/mystery/<slug>/sounds/creak.wav", "source": "page URL",
               "author": "name", "licence": "CC0", "gain": -3}
"water":      {..., "bed": true}
```

`bed` marks a sound that lasts under a place: it is cut or looped to the length of its shot and
faded in and out. Others are placed so that their
loudest moment lands on the cue.

## The mix

`mix_audio.py` sets the voice at -16 LUFS, music 11 dB under it and a further 5 dB down while
someone speaks, and the whole at -14 LUFS with peaks under -1 dB in the finished video, which is YouTube's level.
Adjust one sound with `gain` in decibels. If the narrator is hard to follow anywhere on phone
speakers, lower the music, not the effects.
