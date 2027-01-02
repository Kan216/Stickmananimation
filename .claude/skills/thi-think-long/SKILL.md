---
name: thi-think-long
description: Makes a complete long video for the Thi Think_သိသင့် YouTube channel (Burmese mystery and history documentaries), from a script to the final film - Burmese narration (Ko Banyar voice), fact check, shot plan, cinematic 3D scenes, music and sound effects, burned-in Burmese subtitles, render, checks, thumbnail and YouTube schedule. Use it whenever the user pastes a Burmese script, gives a topic or a 5-10 minute voice-over for this channel, or says "thi think", "thi-think-long", "mystery video", "long video", "documentary style", "Magnates Media style" or "script to video", and for any change to the voice, subtitles, look, shots, sound or thumbnail of such an episode. This is a different channel from the stickman "What if" explainers, which use the burmese-explainer skills.
---

# Thi Think: script to finished film

The user gives a script, usually pasted in Burmese. You make everything else: voice, facts, pictures,
sound, subtitles, film, thumbnail and the YouTube upload.

The channel tells true mysteries in Burmese with the drive of a business documentary in the
Magnates Media manner: a cold open, evidence shown rather than described, constant movement,
and sound that carries the tension. The look is our own (`references/look.md`).

Keep apart from the stickman channel: its files (`src/remotion/`, `examples/`, the
`burmese-explainer-*` skills) are used by published videos, so do not change them from here.

## What the user has already chosen

Start every episode with these. They were settled by ear and eye on the first film, so do not ask again.

| | |
| --- | --- |
| Voice | Nara's `ko-banyar`, one semitone higher, at 0.9x speed |
| Effects | 3 dB above the standard level |
| Subtitles | Burmese, burned in, one line at a time, white with a black outline |
| Thumbnail | Real photo, one huge hot subject on cold, a complete natural phrase in fat letters |
| YouTube | @thithinkmm, 8 PM Thailand time, AI label off |

The first three are this entry at the top of `episodes/<slug>/sounds.json`, and `save()` in the plan:
`"_mix": {"fx": 3, "voicePitch": 1, "voiceSpeed": 0.9}`. With a recording of a real person, leave out
the pitch and speed.

The user writes in short messages, wants short plain replies and dislikes waiting on questions. Decide
the rest yourself and say what you chose.

## Where things are

| Path | What |
| --- | --- |
| `src/mystery/` | The engine: ten shot types, transitions, 3D places, subtitles |
| `episodes/<slug>/` | One episode's script, facts, shot plan, sound and picture lists, YouTube text (committed) |
| `public/mystery/<slug>/` | Voice, timings, pictures, sounds, built files (not committed) |
| `out/mystery/<slug>/` | Frames, drawn shots, final video, thumbnail (not committed) |
| `scripts/` in this skill | The tools below; run them from the repo root |

`episodes/mingun-bell/` is the finished first film: copy its habits. `episodes/style-test/` uses nearly
every shot type in one minute.

## Steps

```
S=.claude/skills/thi-think-long/scripts
bash $S/setup.sh          # once in a new session
```

| Step | Time for a 7-minute film |
| --- | --- |
| Voice | 1 minute, and the model download the first time |
| Facts, shot plan, pictures, new 3D places | most of the work |
| Mix | 1 minute |
| Render | 40 minutes, in the background |
| `check.py` | 4 minutes, so run it in the background |

Three points need the user: the voice, the look before the full render, and the upload. Do the rest
without stopping. Commit and push the episode's folder after each step: the session's machine is
temporary, and only `episodes/` and `src/` survive it.

### 1. Script and voice
1. Save the script as `episodes/<slug>/script-my.txt`, blank line between paragraphs. The slug is a
   short English name.
2. Read `references/voice.md`: names, Pali words and numbers need checking before they are spoken.
3. `speak.py <slug> --voice ko-banyar` reads it aloud and records when every word starts.
4. Put the `_mix` entry in `sounds.json`, then `mix_audio.py <slug> --voice` writes
   `out/mystery/<slug>/narration.mp3`, as it will sound in the film. Send it and wait for a yes, because
   every picture is timed from it. Do step 2 meanwhile.

With a recording instead: ask for the script text if it did not come, then `align.py <slug> <voice>`
times each sentence. It lists sentences read at an odd pace; those usually mean the text and the recording differ
there. Without any text, `transcribe.py <slug> <voice>` writes a Whisper draft, but Whisper is very
weak in Burmese, so show the user every name, place and year before building on it.

### 2. Facts
Write `episodes/<slug>/facts.md`: each name, date, number and claim in the narration, with a
source and a verdict of record, claim or legend. The verdict becomes the seal on screen. If
the narration says something the sources contradict, tell the user before rendering; the
script is theirs to correct. Offer the corrected sentences already spoken, so one yes is enough. Real people, living ones above all, are shown only as sources support:
no invented quotes, no guilt a court has not found.

### 3. Shot plan
Write `episodes/<slug>/plan.py` with the helpers in `plan_kit.py`; running it writes `shots.json`. Read
`references/shot-plan.md` first; it has every field and how to pace a story, and
`episodes/mingun-bell/plan.py` is 103 shots of worked example. In short: a new picture every 3-6
seconds, each showing what the sentence says, and an opening 20 seconds that asks a question the
viewer needs answered. Tie pictures to spoken words with `@phrase`.

Build new 3D places in `src/mystery/shots/places/` when the story has a place of its own, from the
pieces in `parts.tsx`, and list them in `World.tsx` and in `references/shot-plan.md`.
A place made for the story is what makes an episode look expensive.

### 4. Pictures and sound
- Real photographs, maps and scans beat drawings whenever they exist and are free to use.
  `find_photos.py <slug> search "..."` looks on Wikimedia Commons, and `get "..."` fetches a picture
  and lists it in `episodes/<slug>/assets.json` with its source, author and licence.
- Do this before building a place. If the subject still exists, viewers know what it looks like, so
  model it from photographs of the right period and note in `facts.md` which ones.
- For a court case, look for the printed ruling and read all of it, not the summaries: myanmar-law-library.org has the
  Burma law reports as PDFs with searchable text. It settles the facts, and its pages are the best pictures the film
  can have (`document` with `scan`). The first check of a ruling found injuries copied from another case it cites.
- Sound: read `references/sound.md`. `compose_music.py <slug>` writes the episode's own music, and
  `sound_roles.py <slug>` fills `sounds.json` for every role in the plan that `references/sound-roles.json` knows;
  `sounds.json` gives each role in the plan a file from the CC0 library.
  `make_standins.py <slug>` fills any gap so a draft can be timed; the final build refuses
  stand-ins, unlicensed pictures and unlicensed sounds.
- `title_sting.py <slug> "<title>" "<small line>"` makes the opening title (see HyperFrames below).

### 5. Build and look
```
python3 $S/build_episode.py <slug> --draft     # checks the plan, writes the built files
python3 $S/frames.py <slug> --at 0.3,0.9       # numbered sheets of stills
```
Look at every sheet yourself, early and late in each shot: text over busy picture, labels on
top of each other or of the subtitle, empty halves, a figure cut by the frame, a subject that has not
arrived or has already gone. Fix, then send the sheets with a moving minute, because sound and speed cannot
be judged from stills: mix, then `render.py <slug> --part a01-b02,f03-f11` writes `preview.mp4`
from those shots, and the full render reuses them. Wait for the user's yes.

### 6. Mix, render, check
```
python3 $S/build_episode.py <slug>             # without --draft: must print OK
python3 $S/mix_audio.py <slug>
python3 $S/render.py <slug> > out/mystery/<slug>/render.log 2>&1      # as a background task
python3 $S/check.py <slug>
```
While it draws, make the thumbnail and the YouTube text, but do not edit `src/mystery/`. Tell the user
how long it will take, and send the first half minute as soon as it is drawn.

Each shot is drawn to its own file and kept, so a fix redraws one shot and a new mix redraws
nothing. Changing one file in `shots/` redraws the shots of its types; changing the voice's speed, a
shared file or a texture redraws everything. Every shot is scanned for spoiled frames (a missing
layer, a repeated tile) and drawn again; `faults/` keeps a picture of each. More than one or two
means something is wrong with the browser.

`check.py` compares length, loudness and voice timing with the plan, finds black or frozen picture,
draws a sheet with every shot, and makes the small copy. Look at every sheet, then send
`<slug>-small.mp4`. You cannot hear the film: say so, and ask the user to judge the sound by ear.

### 7. Thumbnail
The user turned down a still from the 3D world as not eye-catching: too brown, flat gold serif words,
a faceless figure. Build it from a **real photograph** of the subject instead (`find_photos.py`;
check the licence allows changes). `episodes/mingun-bell/thumbs.py` is the worked example: copy it, then
change the photo, the outline of the subject and the words.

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

With no usable photo, start from a clean frame of the film's own 3D place, recoloured hot on cold: `thumb_kit.py` has the
tools, `episodes/nagai-camera/thumbs.py` is the example, and `thumb_sheet.py <slug>` shows the ideas large and at phone size. Or fill `thumb` in the shot plan and `render.py <slug> --thumb` draws a 3D one.

### 8. YouTube
- Only through the YouTube Data API with the access the user gives. Never through Composio or
  any other service in between.
- Write `episodes/<slug>/youtube.md` like the first film's: `## Title`, `## Description` with chapter
  times and picture credits, `## Tags`.
- `upload.py <slug> --channel @thithinkmm --publish-at <UTC>` shows
  exactly what would be sent. Add `--send` only after the user has said yes to the channel, title,
  description, thumbnail, time and AI label. It stops if the sign-in belongs to another channel; the
  user has several, and picked two others before the right one.
- The user wants to upload from any session without sending the client JSON again. `google_client.py`
  explains where the client and the sign-in are kept. First look at `get_environment`: a network secret for
  `oauth2.googleapis.com` means that the client is saved, and `YOUTUBE_CLIENT_ID` holds its id. If it is
  missing, ask for it with `request_credential` (type basic: client id and client secret), not for the file.
- `sign_in.py` prints a link; the user picks the channel and pastes back the address of the last page, and
  `--address` finishes it. Tell them the channel name it prints. This is needed once a session, unless the
  user has saved the sign-in themselves as `THITHINK_YOUTUBE_SIGNIN`. It lasts 7 days while the Google app is
  in testing. It is stored apart from the stickman channel's sign-in. Never repeat or commit the client's
  secret or the token.
- A channel without a confirmed phone number (youtube.com/verify) cannot have its own thumbnails.
- Show the title (100 characters at most, counted), description with the credits from
  `public/mystery/<slug>/credits.txt`, tags, thumbnail and time, and wait for a yes before every upload.
- `captions.srt` is made with every build, with the same lines as the subtitles in the picture. Those
  are always visible, so the file is only for YouTube's own captions and translation. The upload tool
  does not send it; the user can add it in YouTube Studio.
- Chapter times in the description come from the finished build. Update them after any change of speed.
- The upload permission cannot change a video afterwards. A new title, time or AI label is for the user to set in
  YouTube Studio. `--thumbnail` sends the picture again and `--status` shows how the video stands.
- AI label: off for every film, without asking. The user decided this on 27 December 2026, after hearing that
  YouTube's examples include a generated narrator voice and that YouTube can add the label itself. The upload
  tool then sends nothing about it. Write "AI label: off" with the other details before each upload, so the yes
  covers it, and do not argue the point again. Speak up only if a film has something new: a scene that could pass
  for real footage, or the copied voice of a real person. `--ai yes` turns the label on.

## HyperFrames
Remotion holds the timeline. Use HyperFrames for a self-contained moment that suits its HTML
and GSAP style. The title sting is one: gold leaf covers the lacquer, washes away and stays only
in the title, as in shwezawa lacquerware. It is the channel's signature, so use it once in every
episode. `title_sting.py <slug> "<title>" "<small line>"` renders it, and it goes in the plan as
a `clip` shot with `"natural": true`. It runs here with no account; the script
turns its usage reporting off. Do not use its cloud tools for this channel unless asked.
