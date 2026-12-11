# Builds the long-form storyboard from script-my.txt and the sentence timings.
#
# - Timings come from align_sentences.py (one start and end per sentence, read from the audio).
# - Short sentences (under MIN_SCENE seconds) join the one before them in the same paragraph, so no
#   scene flashes by. Groups longer than MAX_SCENE are split at word boundaries into pieces of about
#   PIECE seconds, each its own scene.
# - Visuals come from shots.json: one entry per group, in order. Each piece of a group reuses the
#   group's setting; the group's props are placed on the piece that holds their cue word (or the
#   first piece, if they have no cue). Camera moves and poses change from piece to piece.
# - Writes public/projects/burmese-internet/storyboard.json and src/remotion/active-storyboard.json.
#
# Run from the repo root:  python3 examples/burmese-internet/build_storyboard.py [--plan]
import json, math, re, sys

MIN_SCENE = 3.0   # shorter sentences join the previous one in their paragraph
MAX_SCENE = 9.0   # longer groups are split into pieces
PIECE = 6.5       # target piece length in seconds
CAP = 90          # longest caption in characters (about two lines on screen)
TIMINGS = 'public/projects/burmese-internet/timings.json'
SHOTS_FILE = 'examples/burmese-internet/shots.json'
TITLE = 'အင်တာနက် တစ်နှစ် ပြတ်တောက်ရင်'
PLAN_ONLY = '--plan' in sys.argv
CHAPTER_EVERY = 5  # every fifth paragraph opens a chapter: the scene fades through black (reference: about one every four minutes)

PALETTE = {
  "night": {"base": "#1f2a44", "accent": "#f2c14e"}, "street": {"base": "#7d8ea0", "accent": "#e0b04a"},
  "room": {"base": "#c98a52", "accent": "#6b8f4e"}, "sky": {"base": "#8ecbe8", "accent": "#8fc08e"},
  "sunset": {"base": "#e9825e", "accent": "#ffd27a"}, "plain": {"base": "#d9d4c7", "accent": "#8a8a8a"},
}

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
        print(gi, 'P%d' % g['para'], round(g['end'] - g['start'], 1), g['text'])
    print(len(groups), 'groups')
    sys.exit(0)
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
    n = max(math.ceil(dur / PIECE) if dur > MAX_SCENE else 1, math.ceil(len(g['text']) / CAP))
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
        for it in shot.get('props', []):
            p = {"kind": it["kind"], "x": it.get("x", 0.5), "y": it.get("y", 0.66), "scale": it.get("scale", 1)}
            for key in ("text", "tx", "ty"):  # callouts: label text and the point it points at
                if key in it:
                    p[key] = it[key]
            if 'cue' in it:
                pos = g['text'].find(it['cue'])
                a, b = offs[k]
                if not (a <= pos < b):
                    continue  # this cue belongs to another piece of the group
                rel = pos - a
                p['at'] = round(max(0.0, rel / max(1, b - a) * (e - s) - 0.2), 2)
                p['cue'] = it['cue']
            elif k != 0:
                continue  # uncued props appear once, in the first piece
            props.append(p)
        cam = cams[cam_i % len(cams)]
        cam_i += 1
        # no more than two scenes in a row with the same camera move
        if len(scenes) >= 2 and scenes[-1]['camera']['move'] == cam == scenes[-2]['camera']['move']:
            cam = next(c for c in ['push-in', 'pan-left', 'pan-right', 'pull-out', 'static'] if c != cam)
        pose = poses[k % len(poses)]
        bg = shot['bg']
        # transitions: hard cut by default; a chapter break fades through black; a reveal flashes
        trans, tdur = "cut", 0.5
        if k == 0 and gi > 0 and g['para'] != groups[gi - 1]['para'] and g['para'] % CHAPTER_EVERY == 0:
            trans = "black"
        if k == 0 and shot.get('flash'):
            trans, tdur = "flash", 0.4
        sid = f"scene-{len(scenes)+1:03d}"
        scenes.append({
            "id": sid, "start": round(s, 2), "end": round(e, 2), "narration": text,
            "background": bg, "palette": PALETTE[bg], "props": props,
            "characters": ([{"id": "protagonist", "x": shot.get("x", 0.42), "facing": 1, "pose": pose,
                             "color": "#f2dca6", "backpack": True}] if shot.get("character", True) else []),
            "camera": {"move": cam, "amount": 0.12 if cam.startswith(("push", "pull")) else 0.06},
            "transitionIn": trans, "transitionDuration": tdur,
        })
        segments.append({"start": round(s, 2), "end": round(e, 2), "text": text})
        t = e

# no more than three scenes on one background in a row: the fourth switches to a related setting
ALT_BG = {"street": "sky", "sky": "street", "room": "sunset", "sunset": "room", "night": "street", "plain": "sky"}
run = 1
for i in range(1, len(scenes)):
    run = run + 1 if scenes[i]['background'] == scenes[i - 1]['background'] else 1
    if run > 3:
        alt = ALT_BG[scenes[i]['background']]
        scenes[i]['background'] = alt
        scenes[i]['palette'] = PALETTE[alt]
        run = 1

total = sents[-1]['end']
sb = {"title": TITLE, "fps": 30, "width": 1920, "height": 1080,
      "durationSec": round(total, 2), "audioSrc": "projects/burmese-internet/audio.mp3",
      "musicSrc": "projects/burmese-internet/bgm.mp3", "musicVolume": 0.25, "letterbox": 0,
      "segments": segments, "scenes": scenes}
for path in ['public/projects/burmese-internet/storyboard.json', 'src/remotion/active-storyboard.json']:
    json.dump(sb, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(groups), 'groups,', len(scenes), 'scenes,', len(segments), 'captions, duration', round(total, 2), 's')
print('transitions:', {t: sum(1 for x in scenes if x['transitionIn'] == t) for t in ('cut', 'black', 'flash')})
