# Builds the long-form storyboard from script-my.txt and the sentence timings.
#
# - Timings come from align_sentences.py (one start and end per sentence, read from the audio).
# - Short sentences (under MIN_SCENE seconds) join the one before them in the same paragraph, so no
#   scene flashes by. Groups longer than MAX_SCENE are split at word boundaries into pieces of about
#   PIECE seconds, each its own scene.
# - Visuals come from shots.json (written by shots_spec.py): one entry per group, in order. Each piece
#   of a group reuses the group's setting and cast; the group's props are placed on the piece that holds
#   their cue word (or the first piece, if they have no cue). Camera moves change from piece to piece.
# - Writes public/projects/<PROJECT>/storyboard.json and src/remotion/active-storyboard.json.
#
# Run from the repo root:  python3 examples/<PROJECT>/build_storyboard.py [--plan]
import json, math, os, re, sys

PROJECT = os.environ.get('PROJECT', 'burmese-animals')

MIN_SCENE = 3.0   # shorter sentences join the previous one in their paragraph
MAX_SCENE = 9.0   # longer groups are split into pieces
PIECE = 6.5       # target piece length in seconds
CAP = 90          # longest caption in characters (about two lines on screen)
TIMINGS = f'public/projects/{PROJECT}/timings.json'
SHOTS_FILE = f'examples/{PROJECT}/shots.json'
TITLE = os.environ.get('TITLE', PROJECT)
PLAN_ONLY = '--plan' in sys.argv
CHAPTER_EVERY = 5  # every fifth paragraph opens a chapter: the scene fades through black (reference: about one every four minutes)

PALETTE = {
  "night": {"base": "#1f2a44", "accent": "#f2c14e"}, "street": {"base": "#7d8ea0", "accent": "#e0b04a"},
  "room": {"base": "#c98a52", "accent": "#6b8f4e"}, "sky": {"base": "#8ecbe8", "accent": "#8fc08e"},
  "sunset": {"base": "#e9825e", "accent": "#ffd27a"}, "plain": {"base": "#d9d4c7", "accent": "#8a8a8a"},
  "snow": {"base": "#dfe9f2", "accent": "#f2c14e"}, "hall": {"base": "#e9e0cf", "accent": "#d1473a"},
  "studio": {"base": "#1d3360", "accent": "#e0523a"}, "bedroom": {"base": "#a9c2e0", "accent": "#e8a33d"},
  "kitchen": {"base": "#e9e3d6", "accent": "#3f8f5a"},
  "nightroom": {"base": "#263466", "accent": "#fff4c4"},
  "office": {"base": "#dfe4e8", "accent": "#3b6fd6"}, "hospital": {"base": "#dcefe9", "accent": "#d1473a"},
  "factory": {"base": "#9aa3ad", "accent": "#f2a33a"}, "farm": {"base": "#bfe0f2", "accent": "#6fae6a"},
  "classroom": {"base": "#efe3c8", "accent": "#2f5d46"},
  "underwater": {"base": "#1d6b93", "accent": "#4fd1a5"},
  "habitat": {"base": "#c9d3da", "accent": "#2f7fb5"},
  "mars": {"base": "#f0c3b0", "accent": "#c4573a"},
  "colony": {"base": "#d8d2cc", "accent": "#c77dff"},
  "space": {"base": "#0b1026", "accent": "#f4e7b5"},
  "ruins": {"base": "#f5a86e", "accent": "#6f8f45"},
  "camp": {"base": "#1c2540", "accent": "#f4e7b5"},
  "oldtown": {"base": "#f3e3c3", "accent": "#c9573a"},
  "warzone": {"base": "#5a4a48", "accent": "#f2793a"},
  "market": {"base": "#f6e3c0", "accent": "#d1473a"},
  "teashop": {"base": "#cfe3cf", "accent": "#a8763e"},
  "village": {"base": "#f2b98a", "accent": "#4f6b3a"},
  "powerplant": {"base": "#dfe8ef", "accent": "#f2c14e"},
  "sea": {"base": "#bfe0f2", "accent": "#2f7fb5"},
}

# The cast: the same people in every scene. Keys match `who` in shots_spec.py.
CAST = {
  "P": {"color": "#f2c14e", "backpack": True},
  "F": {"color": "#3f9a6b", "hat": "cap", "hatColor": "#d1473a"},
  "M": {"color": "#2a9d8f"},
  "D": {"color": "#7a7f8c", "hat": "helmet", "hatColor": "#ffffff"},
  "C": {"color": "#f4a261", "hat": "cap", "hatColor": "#3a6ea5", "size": 0.72},
  "A": {"color": "#2b4c8c"},
  "E": {"color": "#8b3a3a"},
}


def characters_for(shot, pose):
    out = []
    for i, c in enumerate(shot.get("characters", [])):
        look = dict(CAST[c["who"]])
        ch = {"id": f"{c['who'].lower()}{i}", "x": c["x"], "facing": c.get("facing", 1),
              "pose": c.get("pose", pose), "color": look.pop("color")}
        ch.update(look)
        if "y" in c:
            ch["y"] = c["y"]
        if "walk_to" in c:
            ch["walkTo"] = c["walk_to"]  # the figure walks from x to walk_to over the scene
        out.append(ch)
    return out


sents = json.load(open(TIMINGS, encoding='utf-8'))
SHOTS = [] if PLAN_ONLY else json.load(open(SHOTS_FILE, encoding='utf-8'))

# --- 1. groups: short sentences join the previous one in the same paragraph ---
groups = []
for para in sorted(set(s['para'] for s in sents)):
    cur = None
    for s in [x for x in sents if x['para'] == para]:
        if cur is not None and (cur['end'] - cur['start']) < MIN_SCENE:
            cur['text'] += ' ' + s['text']; cur['end'] = s['end']
        else:
            if cur is not None:
                groups.append(cur)
            cur = {'para': para, 'text': s['text'], 'start': s['start'], 'end': s['end']}
    if cur is not None:
        if groups and groups[-1]['para'] == para and (cur['end'] - cur['start']) < MIN_SCENE:
            groups[-1]['text'] += ' ' + cur['text']; groups[-1]['end'] = cur['end']
        else:
            groups.append(cur)
groups.sort(key=lambda g: g['start'])

if PLAN_ONLY:
    for gi, g in enumerate(groups):
        first = [i for i, x in enumerate(sents) if abs(x['start'] - g['start']) < 1e-6][0]
        print(gi, 'P%d' % g['para'], round(g['end'] - g['start'], 1), 'key=%d' % first, g['text'])
    print(len(groups), 'groups')
    sys.exit(0)
if len(SHOTS) == len(sents) and len(sents) != len(groups):
    # shots.json has one entry per sentence: a group takes its first sentence's setting, cast and camera,
    # and the props of every sentence it holds
    per_sent = SHOTS
    SHOTS = []
    for g in groups:
        idx = [i for i, s in enumerate(sents) if s['para'] == g['para']
               and s['start'] >= g['start'] - 1e-6 and s['end'] <= g['end'] + 1e-6]
        first = dict(per_sent[idx[0]])
        first['props'] = [p for i in idx for p in per_sent[i].get('props', [])]
        SHOTS.append(first)
if len(SHOTS) != len(groups):
    raise SystemExit(f'shots.json has {len(SHOTS)} entries but there are {len(groups)} groups; run with --plan to list them')

# --- 2. pieces: groups longer than MAX_SCENE are split at word boundaries ---
def split_words(text, n):
    words = text.split(' ')
    total = sum(len(w) for w in words) or 1
    chunks, cur, acc = [], [], 0
    for w in words:
        cur.append(w); acc += len(w)
        if len(chunks) < n - 1 and acc >= total * (len(chunks) + 1) / n:
            chunks.append(' '.join(cur)); cur = []
    if cur:
        chunks.append(' '.join(cur))
    return chunks

def piece_offsets(text, pieces):
    # character range of each piece within the group text
    out, pos = [], 0
    for p in pieces:
        start = text.find(p, pos)
        out.append((start, start + len(p)))
        pos = start + len(p)
    return out

scenes, segments = [], []
cam_i = 0
for gi, g in enumerate(groups):
    shot = SHOTS[gi]
    dur = g['end'] - g['start']
    beats = shot.get('beats')  # hand-written beats: one scene per beat, each with its own cast, props, setting, camera
    n = len(beats) if beats else max(math.ceil(dur / PIECE) if dur > MAX_SCENE else 1, math.ceil(len(g['text']) / CAP))
    pieces = split_words(g['text'], n) if n > 1 else [g['text']]
    offs = piece_offsets(g['text'], pieces)
    cams = shot['camera'] if isinstance(shot['camera'], list) else [shot['camera']]
    poses = shot.get('pose', 'stand')
    poses = poses if isinstance(poses, list) else [poses]
    cues = [(it, g['text'].find(it['cue'])) for it in shot.get('props', []) if 'cue' in it]
    for it, pos in cues:
        if pos < 0:
            raise SystemExit(f"group {gi}: cue {it['cue']!r} is not in its text: {g['text'][:60]}")
    t = g['start']
    for k, text in enumerate(pieces):
        seg_len = (g['end'] - g['start']) / len(pieces)
        s, e = t, (g['end'] if k == len(pieces) - 1 else t + seg_len)
        props = []
        beat = beats[k] if beats else None
        for it in (beat['props'] if beat else shot.get('props', [])):
            p = {"kind": it["kind"], "x": it.get("x", 0.5), "y": it.get("y", 0.66), "scale": it.get("scale", 1)}
            for key in ("text", "tx", "ty"):  # callouts: label text and the point it points at
                if key in it:
                    p[key] = it[key]
            if 'cue' in it:
                pos = g['text'].find(it['cue'])
                a, b = offs[k]
                if not (a <= pos < b):
                    if pos >= b:
                        continue  # this cue is spoken in a later piece: not yet on screen
                    # spoken in an earlier piece (pos < a): it stays on screen once popped in
                    p['at'] = 0.0  # already on screen: no cue word is needed in this piece
                    props.append(p)
                    continue
                rel = pos - a
                p['at'] = round(max(0.0, rel / max(1, b - a) * (e - s) - 0.2), 2)
                p['cue'] = it['cue']
            # uncued props are static drawn objects: they stay on screen through every piece of the group
            props.append(p)
        cam = cams[cam_i % len(cams)]
        cam_i += 1
        if beat and 'camera' in beat:
            cam = beat['camera']
        chars = characters_for({"characters": beat['characters']} if beat else shot, shot.get('pose', 'stand'))
        # no more than two scenes in a row with the same camera move
        if len(scenes) >= 2 and scenes[-1]['camera']['move'] == cam == scenes[-2]['camera']['move']:
            cam = next(c for c in ['push-in', 'pan-left', 'pan-right', 'pull-out', 'static'] if c != cam)
        pose = poses[k % len(poses)]
        bg = beat.get('bg', shot['bg']) if beat else shot['bg']
        if bg not in PALETTE:
            raise SystemExit(f"group {gi}: unknown background {bg!r}")
        # transitions: hard cut by default; a chapter break fades through black; a reveal flashes
        trans, tdur = "cut", 0.5
        if k == 0 and gi > 0 and g['para'] != groups[gi - 1]['para'] and g['para'] % CHAPTER_EVERY == 0:
            trans = "black"
        if k == 0 and shot.get('flash'):
            trans, tdur = "flash", 0.4
        # identical visuals in a row are one shot: extend the previous scene instead of cutting to a copy
        sig = json.dumps({"bg": bg, "props": props, "chars": chars}, sort_keys=True)
        if scenes and scenes[-1].get("_sig") == sig and (e - scenes[-1]["start"]) > MAX_SCENE:
            # too long to merge, but an exact copy of the scene before: change the figure's pose so it is not a duplicate
            for ch in chars:
                ch["pose"] = "think" if ch["pose"] != "think" else "happy"
            sig = json.dumps({"bg": bg, "props": props, "chars": chars}, sort_keys=True)
        if scenes and scenes[-1].get("_sig") == sig and (e - scenes[-1]["start"]) <= MAX_SCENE:  # pieces of one long group stay separate, each with its own camera
            scenes[-1]["end"] = round(e, 2)
            scenes[-1]["narration"] += " " + text
            segments.append({"start": round(s, 2), "end": round(e, 2), "text": text})
            t = e
            continue
        sid = f"scene-{len(scenes)+1:03d}"
        scenes.append({
            "_sig": sig,
            "id": sid, "group": gi, "start": round(s, 2), "end": round(e, 2), "narration": text,
            "background": bg, "palette": PALETTE[bg], "props": props,
            "characters": chars,
            "camera": {"move": cam, "amount": 0.12 if cam.startswith(("push", "pull")) else 0.06},
            "transitionIn": trans, "transitionDuration": tdur,
        })
        segments.append({"start": round(s, 2), "end": round(e, 2), "text": text})
        t = e

# no more than three scenes on one background in a row: a longer run means the shots need another setting
# counted per group: the pieces of one group share its setting, so a long group is still one setting
run, bad = 1, []
for gi, shot in enumerate(SHOTS):
    run = run + 1 if gi and shot['bg'] == SHOTS[gi - 1]['bg'] else 1
    if run > 3:
        bad.append(f"group {gi} ({shot['bg']}): {shot['meaning']}")
if bad:
    raise SystemExit('four or more groups in a row on one background; change bg in shots_spec.py:\n  ' + '\n  '.join(bad))

for sc in scenes:
    sc.pop("_sig", None)
total = sents[-1]['end']
sb = {"title": TITLE, "fps": 30, "width": 1920, "height": 1080,
      "durationSec": round(total, 2), f"audioSrc": f"projects/{PROJECT}/audio.mp3",
      "musicSrc": "", "musicVolume": 0.25, "letterbox": 0,
      "segments": segments, "scenes": scenes}
for path in [f'public/projects/{PROJECT}/storyboard.json', 'src/remotion/active-storyboard.json']:
    json.dump(sb, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(groups), 'groups,', len(scenes), 'scenes,', len(segments), 'captions, duration', round(total, 2), 's')
print('transitions:', {t: sum(1 for x in scenes if x['transitionIn'] == t) for t in ('cut', 'black', 'flash')})
