# Sound

Sound is half of this format. A viewer forgives a plain picture sooner than a cheap whoosh.

## Choosing

An effect must be something in the scene: the raft's timber, the page, the insects of that
forest. Ask what a microphone would hear there. For moments with no physical sound (a year
landing, a reveal) use low, short, soft-edged hits, not cartoon or trailer noises.

- Record of a real thing, close and dry, over a synthetic one.
- Never meme sounds, stock record scratches, camera-shutter spam or a whoosh on every cut.
- Every place has a bed (wind, water, room) under it. Silence between places sounds like a fault.
- Listen for what is wrong: clipping, a voice in the background, a loop that clicks.

About one effect per shot on average, two or three on a reveal, none on some cuts.

## The library

`get_sounds.py` downloads 1,453 CC0 recordings once per session (a few seconds) into
`.cache/mystery-sounds/`; `get_sounds.py paper` searches it. CC0 means free for a channel that
earns money, with no credit needed.

| Folder | What | Good for |
| --- | --- | --- |
| `fx` | SFX Kit by Wyzowl: 320 studio effects, each described and with a sync point | Hits, whooshes, paper, cards, marker, wood |
| `world` | Kenney, OpenGameArt and Freesound (CC0) recordings | Beds: `water_flow-2`, `wind-4`, `crickets-2`, `forest-3`; creaks, doors, steps, cloth, bells |
| `players1`, `players2` | VSCO 2 CE orchestra, note by note | `compose_music.py` |

Skip its cartoon, casino, interface and jingle sounds; they are wrong for this channel.

`episodes/<slug>/sounds.json` maps each role in the plan to a file. Copy `source`, `author`,
`licence` and `sync` from `library.json`; `episodes/style-test/sounds.json` is a full example.

```
"bell-toll": {"file": ".cache/mystery-sounds/world/public/sounds/impact-sounds/impactBell_heavy_001.mp3",
              "source": "...", "author": "...", "licence": "CC0 1.0",
              "rate": 0.3, "hall": 5.5, "wet": 0.55, "gain": 1}
```

- `rate`: under 1 plays slower and lower. A hand bell at 0.3 becomes a bell of many tons, a small
  creak at 0.55 becomes a ship's timber.
- `lowpass`: keeps only what is under this many Hz. 320 puts a sound under water, 900 outside a wall.
- `hall` and `wet`: seconds of ring, and how much. Match the place: 1 for a room, 5 for a pagoda.
- `sync`: seconds into the file that must meet the cue. Without it, the loudest moment does.
- `bed`: the sound lasts under a place. It is cut or looped to the length of its shot and faded.
- `gain`: decibels up or down, after everything has been brought to a standard level.

When the library has nothing true to the scene (a Burmese gong, a market, a train), do not bend
something that is only nearly right. Ask the user to download it from Pixabay with exact search
words. Pixabay refuses automated visits and Freesound's rules exclude them, so do not try to
fetch from either site.

## Music

`compose_music.py <slug>` writes four original tracks from the recorded instruments, in a key and
tempo of the episode's own. The notes are ours, so nobody else can claim the music.

| Role | For | Sound |
| --- | --- | --- |
| `music-dread` | Cold open, a death, a threat | One low note held, violins a half step apart, slow heartbeat drum |
| `music-investigate` | The search, documents, maps | Short cello bows that never stop; piano, violins, horns join |
| `music-theory` | Theories, legends, doubt | Slow lone piano over quiet strings |
| `music-reveal` | The answer, the ending | Strings and horns that grow over 16 bars |

Change track at chapters. Use `offset` to start later in a track, or `--seed 2` for another
version. If the user supplies a track, use theirs: "no copyright" in a title is not a licence, so
keep the download page and licence with it. Keep music under the title too; dead silence sounds
like a fault, and silence on purpose is what `hush` is for.

You cannot hear the result. Say so when you hand over a video, and ask the user to judge the
music and effects by ear.

## The mix

`mix_audio.py` sets the voice at -16 LUFS, music 11 dB under it and a further 5 dB down while
someone speaks, and the whole at -14 LUFS with peaks under -1 dB in the finished video, which is YouTube's level.
Adjust one sound with `gain` in decibels. For the whole episode put a `"_mix"` entry first in
`sounds.json`: `"fx": 3` raises every effect except the beds (about 2 dB is heard in the finished
sound), `"voicePitch": 1` lifts the narrator one semitone, and `"voiceSpeed": 0.9` slows them down at
the same pitch (both in one pass, `pip install praat-parselmouth`). Nara's Ko Banyar is very deep, about
94 Hz, and quick. The user asked for all three on the first episode, so start the next one with them.
A new speed moves every shot, effect and subtitle, so run `build_episode.py` before `mix_audio.py` and
render the whole film again. Settle the voice before rendering. The script prints where effects
come close to the words; water and wind beds are the usual cause. If the narrator is hard to follow anywhere on phone
speakers, lower the music, not the effects.
