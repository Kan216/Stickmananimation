---
name: burmese-mystery-video
description: Makes a complete video for the Burmese mystery documentary channel from a script or a 5-10 minute voice-over - Burmese narration (Nara), research and fact check, sentence timing, shot plan, cinematic scenes (Remotion, Three.js, HyperFrames), licensed music and sound effects, mix, render, thumbnail and YouTube schedule. Use it whenever the user sends a voice-over, script or topic for the mystery channel, says "mystery video", "Magnates Media style" or "documentary style", or asks to change the look, shots, sound or thumbnail of a mystery episode. This is a different channel from the stickman "What if" explainers, which use the burmese-explainer skills.
---

# Burmese mystery documentary

The user gives a script or a voice-over. You make everything else, up to a video ready to schedule.

The channel tells true mysteries in Burmese with the drive of a business documentary in the
Magnates Media manner: a cold open, evidence shown rather than described, constant movement,
and sound that carries the tension. The look is our own (`references/look.md`).

Keep apart from the stickman channel: its files (`src/remotion/`, `examples/`, the
`burmese-explainer-*` skills) are used by published videos, so do not change them from here.

## Where things are

| Path | What |
| --- | --- |
| `src/mystery/` | The engine: ten shot types, transitions, 3D places, thumbnail |
| `episodes/<slug>/` | One episode's script, facts, shot plan, sound and picture lists (committed) |
| `public/mystery/<slug>/` | Voice, timings, pictures, sounds, built files (not committed) |
| `out/mystery/<slug>/` | Frames, drawn shots, final video, thumbnail (not committed) |
| `scripts/` in this skill | The tools below; run them from the repo root |

`episodes/style-test/` is a small worked example that uses nearly every shot type.

In a new session, run `npm ci` first. `speak.py` and `transcribe.py`
(`pip install faster-whisper`) download models from huggingface.co and us.aws.cdn.hf.co.

## Steps

Three points need the user: approval of a generated voice, approval of the still frames before the full render, and approval
of the upload. Do the rest without stopping.

### 1. Voice and script
- With a script and no recording: `speak.py <slug> --voice ko-banyar` reads it aloud and writes
  the exact timings down to each word, so skip `align.py`. Read `references/voice.md` first. Send the user the
  audio and wait for their yes before planning shots; every picture is timed from it.
- Ask for the script text with the voice-over if it did not come. It decides how good
  everything after it is: every picture is timed from it.
- With a script: save it as `episodes/<slug>/script-my.txt`, blank line between paragraphs.
- Without one: `transcribe.py <slug> <voice>` writes a Whisper draft. Whisper is very weak in
  Burmese, often giving only Latin letters, so ask for the text again before using it. Correct the draft against the topic and context, then show the user the parts
  marked `??` and any names, places and years before building on them.
- `align.py <slug> <voice>` times each sentence. It lists sentences read at an odd pace;
  those usually mean the text and the recording differ there. Aim for an empty list.

### 2. Facts
Write `episodes/<slug>/facts.md`: each name, date, number and claim in the narration, with a
source and a verdict of record, claim or legend. The verdict becomes the seal on screen. If
the narration says something the sources contradict, tell the user before rendering; the
voice is theirs to correct. Real people, living ones above all, are shown only as sources
support: no invented quotes, no guilt a court has not found.

### 3. Shot plan
Write `episodes/<slug>/shots.json`. Read `references/shot-plan.md` first; it has every field
and how to pace a story. In short: a new picture every 3-6 seconds, each showing what the
sentence says, and an opening 20 seconds that asks a question the viewer needs answered.
Build new 3D places in `src/mystery/shots/places/` when the story has a place of its own, from the
pieces in `parts.tsx`, and list them in `World.tsx` and in `references/shot-plan.md`.
A place made for the story is what makes an episode look expensive.

### 4. Pictures and sound
- Real photographs, maps and scans beat drawings whenever they exist and are free to use.
  `find_photos.py <slug> search "..."` looks on Wikimedia Commons, and `get "..."` fetches a picture
  and lists it in `episodes/<slug>/assets.json` as
  `{"file.jpg": {"source": "page URL", "author": "...", "licence": "..."}}`.
- Do this before building a place. If the subject still exists, viewers know what it looks like, so
  model it from photographs of the right period and note in `facts.md` which ones.
- Sound: read `references/sound.md`. `get_sounds.py` fetches the CC0 library, `compose_music.py
  <slug>` writes the episode's own music, and `sounds.json` gives each role in the plan a file.
  `make_standins.py <slug>` fills any gap so a draft can be timed; the final build refuses
  stand-ins, unlicensed pictures and unlicensed sounds.

### 5. Build and look
```
S=.claude/skills/burmese-mystery-video/scripts
python3 $S/build_episode.py <slug> --draft     # checks the plan, writes the built files
python3 $S/frames.py <slug> --at 0.3,0.9       # numbered sheets of stills
```
Look at every sheet yourself, early and late in each shot: text over busy picture, labels on
top of each other, empty halves, a figure cut by the frame, a subject that has not arrived or
has already gone. Fix, then send the sheets to the user and wait for approval. Sound cannot be judged
from stills, so send a moving minute with them: mix, then `render.py <slug> --part a01-b02,f03-f11`
writes `preview.mp4` from those shots, and the full render reuses them.

### 6. Mix, render, check
```
python3 $S/build_episode.py <slug>             # without --draft: must print OK
python3 $S/mix_audio.py <slug>
nohup python3 $S/render.py <slug> > out/mystery/<slug>/render.log 2>&1 &
```
Drawing takes roughly 7 minutes per minute of video on this machine, so a 10-minute episode is
about 70 minutes; start it and do other work, and do not edit `src/mystery/` meanwhile.
Each shot is drawn to its own file and kept, so a fix redraws one shot and a new mix redraws
nothing. Changing one file in `shots/` redraws the shots of its types; changing a shared file or a
texture redraws everything. Every shot is scanned for spoiled
frames (a missing layer, a repeated tile) and drawn again; `out/mystery/<slug>/faults/` keeps a
picture of each. More than one or two means something is wrong with the browser. Before showing the video, watch the joins: take frames just before and after ten
or so cuts from the finished MP4, and check that its length matches the voice.

### 7. Thumbnail
The user turned down a still from the 3D world as not eye-catching: too brown, flat gold serif words,
a faceless figure. Build it from a **real photograph** of the subject instead (`find_photos.py`;
check the licence allows changes). `episodes/mingun-bell/thumbs.py` is the worked example; it needs
`pip install opencv-python-headless`.

- One huge subject on the right, cut out, coloured hot, with a light behind it. Everything else is
  one cold or dark colour. A person beside it gives the scale.
- The words on the left are **one complete, natural sentence or phrase** that reads on from line to
  line, with its particles (ကို, ရဲ့), close to the narration's own wording. The user turned down
  "တန် ၉၀ / ဘယ်လို ချီမလဲ?": cut into pieces, it read as fragments and its meaning changed. Three
  short lines at most, close together.
- Noto Sans Myanmar Black on a slight slant with a thick black outline and drop: the number or key
  word large in yellow, the joining words white, the ending in a red label with a white edge.
- Make three ideas that each open a different question from the narration, and let the user choose.
- Real people in old photos: change colour only, and never place them in an event they were not at.
- Look at each at 1280 and at 246 pixels wide. Under 2 MB. Keep the bottom-right corner free of
  words for YouTube's time label.

With no usable photo, fill `thumb` in the shot plan and `render.py <slug> --thumb` draws a 3D one.

### 8. YouTube
- Only through the YouTube Data API with the access the user gives. Never through Composio or
  any other service in between.
- `upload.py <slug> --channel @handle --secret <client json> --publish-at <UTC> --ai yes|no` shows
  exactly what would be sent. Add `--send` only after the user has said yes to the channel, title,
  description, thumbnail, time and AI label. It stops if the sign-in belongs to another channel; the
  user has several, and picked two others before the right one.
- The sign-in is `/root/.config/burmese-mystery-youtube/token.json`, apart from the stickman channel's.
  It lasts 7 days, so make a new link when it has run out: scopes `youtube.upload` and
  `youtube.readonly`, `prompt=select_account consent`. The user pastes back the address of the last
  page; exchange its code at once, then read the channel's name back to them.
- A channel without a confirmed phone number (youtube.com/verify) cannot have its own thumbnails.
- Show the title (100 characters at most, counted), description with the credits from
  `public/mystery/<slug>/credits.txt`, tags, thumbnail and time, and wait for a yes before every upload.
- `captions.srt` is made with every build, with the same lines as the subtitles in the picture. Those
  are always visible, so the file is only for YouTube's own captions and translation. The upload tool
  does not send it; the user can add it in YouTube Studio.
- Chapter times in the description come from the finished build. Update them after any change of speed.
- Ask once whether this channel marks its videos as altered or synthetic, and follow it.

## HyperFrames
Remotion holds the timeline. Use HyperFrames for a self-contained moment that suits its HTML
and GSAP style. The title sting is one: gold leaf covers the lacquer, washes away and stays only
in the title, as in shwezawa lacquerware. It is the channel's signature, so use it once in every
episode. `title_sting.py <slug> "<title>" "<small line>"` renders it, and it goes in the plan as
a `clip` shot with `"natural": true`. It runs here with no account; the script
turns its usage reporting off. Do not use its cloud tools for this channel unless asked.
