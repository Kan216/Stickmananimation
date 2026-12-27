# Generated narration

`speak.py <slug> --voice ko-banyar` reads `episodes/<slug>/script-my.txt` with Nara Mini v1
(huggingface.co/YeeNyunn/nara-mini-v1, Apache 2.0, commercial use allowed). It runs on this
machine without a graphics card, at about ten times the speed of speech, and costs nothing.

| Voice | Pitch |
| --- | --- |
| `ko-banyar` | Low, about 100 Hz. The user's choice for the Mingun bell episode |
| `htet-myat` | Low, about 105 Hz |
| `shoon` | High, about 235 Hz |
| `thazin` | High, about 245 Hz |

`--pace 0.95` is slower at the same pitch, but reads everything again and never twice quite the same.
To slow a voice the user has already approved, use `"voiceSpeed"` (`references/sound.md`) instead. `--pause 0.5` lengthens the gaps between sentences.

## Before generating: check what will be said

You cannot hear the result, so check the sounds that go in. The model builds them from spelling
rules, which go wrong on names, old words and loan words, the words a mystery is full of.

1. Go through the script for names of people and places, Pali words, numbers, and symbols inside
   words. Print their sounds with `g2p` from `.cache/nara/frontend/g2p_my.py`.
2. Compare them with the known pronunciation. Weak vowels are the usual fault: ပုဂံ is "ba-gan",
   not "pu-gan".
3. Put corrections in `references/say.tsv` (every episode) or `episodes/<slug>/say.tsv` (one
   episode). The right side is phonemes, or another Burmese spelling that sounds right.
4. After generating, read the "borrowed spellings" line. A fragment there, such as င်း, means a
   word was cut in the wrong place.

Faults found this way before: ငါးပိဿာ (five viss) read as ငါးပိ (fish paste), သက္ကရာဇ် missing its
last syllable, စစ်ကိုင်း as "sit-kaing". `speak.py` or `say.tsv` now handles these.

A space in Burmese text is read as a short pause. If a phrase sounds choppy, remove spaces from
the script; if it rushes, add one or a ၊.

When the user says a word is wrong, add it to `say.tsv` and run again. Only the sentences that
changed are spoken again. Whisper cannot check Burmese speech; the user's ear is the test.
