# Builds the Burmese 3-minute storyboard from script-my.txt and the narration.
#
# - Paragraph spans come from the 0.45 s digital-silence gaps the TTS script inserted.
# - Every caption sentence becomes its own scene, so the picture changes with the narration.
# - Each paragraph has a setting (background, props, camera); the pose cycles so characters move.
# - Writes public/projects/burmese-covid/storyboard.json and src/remotion/active-storyboard.json.
# Run from the repo root: python3 examples/burmese-covid/build_storyboard.py
import json, math, re

MAX_SCENE = 9.0       # longest scene in seconds before it is split
MAX_BG_RUN = 3        # most scenes on one background in a row
ALT_BG = {"street": "sky", "sky": "street", "room": "sunset", "sunset": "room", "night": "street"}
last_bg, bg_run = None, 0
SHOTS = json.load(open('examples/burmese-covid/shots.json', encoding='utf-8'))

def split_words(text, n):
    # split text into n chunks of roughly equal length at word boundaries
    words = text.split(' ')
    if n <= 1 or len(words) < n:
        return [text]
    total = sum(len(w) for w in words) or 1
    chunks, cur, acc = [], [], 0
    for w in words:
        cur.append(w); acc += len(w)
        if len(chunks) < n - 1 and acc >= total * (len(chunks) + 1) / n:
            chunks.append(' '.join(cur)); cur = []
    if cur:
        chunks.append(' '.join(cur))
    return chunks

text = open('examples/burmese-covid/script-my.txt', encoding='utf-8').read()
paras = [p.strip() for p in text.split('\n\n') if p.strip()]

# paragraph spans (seconds) from the exact-silence gaps in the narration
gaps = [13.1149, 34.5058, 59.0068, 84.897, 114.678, 132.22, 151.762, 175.69, 196.699]
TOTAL = 205.6
ends = gaps + [TOTAL]
starts = [0.0] + [g + 0.45 for g in gaps]

# per paragraph: background, props to cycle through, pose override (None = cycle), camera set
SETTINGS = [
  ("night",  [{"kind": "moon", "x": 0.78, "y": 0.22}],                          None,     ["push-in", "pull-out"]),
  ("street", [{"kind": "house", "x": 0.2, "y": 0.66}, {"kind": "tree", "x": 0.82, "y": 0.66}], "walk", ["pan-right", "pan-left"]),
  ("room",   [{"kind": "table", "x": 0.5, "y": 0.7}, {"kind": "lamp", "x": 0.16, "y": 0.5}],   "sit",  ["push-in", "static"]),
  ("room",   [{"kind": "phone", "x": 0.7, "y": 0.62}, {"kind": "book", "x": 0.3, "y": 0.66}],  "sit",  ["push-in", "pull-out"]),
  ("street", [{"kind": "truck", "x": 0.78, "y": 0.7}, {"kind": "car", "x": 0.2, "y": 0.72}],   "walk", ["pan-left", "pan-right"]),
  ("street", [{"kind": "coin", "x": 0.7, "y": 0.6}, {"kind": "house", "x": 0.2, "y": 0.66}],   "point", ["push-in", "pan-right"]),
  ("sky",    [{"kind": "heart", "x": 0.72, "y": 0.3}],                           "happy",  ["push-in", "pull-out"]),
  ("sunset", [{"kind": "heart", "x": 0.7, "y": 0.3}],                            "sad",    ["pull-out", "static"]),
  ("sky",    [{"kind": "tree", "x": 0.8, "y": 0.7}, {"kind": "plant", "x": 0.2, "y": 0.72}], "stand", ["pan-right", "pan-left"]),
  ("sunset", [{"kind": "sun", "x": 0.75, "y": 0.3}],                             "point",  ["push-in", "static"]),
]
AIRBORNE = {"sun", "moon", "heart", "coin", "clock", "mask", "globe", "airplane"}
POSE_CYCLE = ["walk", "point", "think", "stand", "wave", "sit", "happy", "stand"]
PALETTE = {
  "night": {"base": "#1f2a44", "accent": "#f2c14e"}, "street": {"base": "#7d8ea0", "accent": "#e0b04a"},
  "room": {"base": "#c98a52", "accent": "#6b8f4e"}, "sky": {"base": "#8ecbe8", "accent": "#8fc08e"},
  "sunset": {"base": "#e9825e", "accent": "#ffd27a"},
}

# Narration keywords -> prop and pose. The first keyword found in a caption sets the scene's
# prop and pose, so the picture follows what is being said. Falls back to the paragraph setting.
KEY_PROPS = [("ကား", "car"), ("ရုံး", "table"), ("အလုပ်", "table"), ("အိမ်", "house"),
             ("ကမ္ဘာ", "sun"), ("ကျန်းမာ", "plant"), ("မိသားစု", "heart"), ("အသက်", "heart"),
             ("လေကြောင်း", "sun"), ("ပညာ", "book"), ("အိပ်မက်", "moon"), ("ကုန်ဈေး", "coin"),
             ("ဆိုင်", "house"), ("ခရီး", "truck"), ("တီထွင်", "book")]
KEY_POSES = [("ဆုံးရှုံး", "sad"), ("ပျော်", "happy"), ("တွေး", "think"), ("ကြည့်", "point"),
             ("သွား", "walk"), ("လမ်း", "walk"), ("ထိုင်", "sit"), ("ရပ်တန့်", "stand"),
             ("သင်ခန်း", "point"), ("ဆိုင်လေး", "point")]

def place_props(shot, sent, dur):
    # Each asset in a shot is placed at its cue word. The cue's position in the sentence, as a share
    # of the scene's length, is the time the asset pops in (the narration is spoken at a steady pace).
    # Without "props", the single "prop" entry is used, as before.
    items = shot.get("props") or [{"kind": shot["prop"], "x": shot["x"], "y": shot.get("y", 0.66), "scale": shot.get("scale", 1)}]
    out = []
    for it in items:
        p = {"kind": it["kind"], "x": it.get("x", 0.5), "y": it.get("y", 0.66), "scale": it.get("scale", 1)}
        if "cue" in it:
            pos = sent.find(it["cue"])
            if pos < 0:
                raise SystemExit(f"cue {it['cue']!r} is not in the narration of this scene: {sent}")
            p["at"] = round(max(0.0, pos / max(1, len(sent)) * dur - 0.2), 2)
            p["cue"] = it["cue"]
        out.append(p)
    return out

def keyword(sentence, table):
    for kw, val in table:
        if kw in sentence:
            return val
    return None

SPLIT = r'(?<=[။?!])\s+|(?<=\.\.\.)\s+'

def caption_sentences(par):
    # one caption per sentence; sentences over 90 characters split at Burmese commas
    out = []
    for x in [s.strip() for s in re.split(SPLIT, par) if s.strip()]:
        if len(x) <= 90:
            out.append(x); continue
        cur = ''
        for q in [q.strip() for q in re.split(r'(?<=၊)\s*', x) if q.strip()]:
            if cur and len(cur) + len(q) > 90:
                out.append(cur); cur = q
            else:
                cur = (cur + ' ' + q).strip()
        if cur: out.append(cur)
    return out

scenes, segments = [], []
pose_i = 0
for i, par in enumerate(paras):
    t0, t1 = starts[i], ends[i]
    bg, props, pose_override, cams = SETTINGS[i]
    sents = caption_sentences(par)
    weights = [len(x) for x in sents]; total = sum(weights) or 1
    # merge captions shorter than MIN_SCENE seconds into the one before (no flashing scenes)
    MIN_SCENE = 3.0
    groups = []  # [text, seconds]
    for sent, w in zip(sents, weights):
        secs = (t1 - t0) * w / total
        if groups and groups[-1][1] < MIN_SCENE:
            groups[-1][0] += ' ' + sent; groups[-1][1] += secs
        else:
            groups.append([sent, secs])
    if len(groups) > 1 and groups[-1][1] < MIN_SCENE:
        groups[-2][0] += ' ' + groups[-1][0]; groups[-2][1] += groups[-1][1]; groups.pop()
    # scenes longer than MAX_SCENE are split at word boundaries into pieces of about 6.5 s,
    # each with its own caption, so no single shot holds still for long
    pieces = []
    for text, secs in groups:
        if secs <= MAX_SCENE:
            pieces.append([text, secs]); continue
        n = math.ceil(secs / 6.5)
        for chunk in split_words(text, n):
            pieces.append([chunk, secs / n])
    s = t0
    for j, (sent, secs) in enumerate(pieces):
        e = t1 if j == len(pieces) - 1 else s + secs
        # Each scene's visuals come from shots.json (one hand-written entry per scene, matched to
        # the narration's meaning). The keyword tables are only a fallback when shots run out.
        if len(scenes) < len(SHOTS):
            shot = SHOTS[len(scenes)]
            scene_bg, pose, cam = shot["bg"], shot["pose"], shot["camera"]
            prop = place_props(shot, sent, e - s)
            # "character": false leaves the figure out of the scene
            show_character = shot.get("character", True)
        else:
            kpose = keyword(sent, KEY_POSES)
            kprop = keyword(sent, KEY_PROPS)
            pose = kpose or pose_override or POSE_CYCLE[pose_i % len(POSE_CYCLE)]
            scene_bg = bg
            if kprop:
                airborne = kprop in AIRBORNE
                prop = [{"kind": kprop, "x": 0.2 if j % 2 == 0 else 0.78, "y": 0.24 if airborne else 0.66}]
            else:
                prop = [props[j % len(props)]] if props else []
            cam = cams[j % len(cams)]
            show_character = True
        pose_i += 1
        sid = f"scene-{len(scenes)+1:03d}"
        scenes.append({
            "id": sid, "start": round(s, 2), "end": round(e, 2), "narration": sent,
            "background": scene_bg, "palette": PALETTE[scene_bg], "props": [dict(p, scale=p.get("scale", 1)) for p in prop],
            "characters": ([{"id": "protagonist", "x": 0.42, "facing": 1, "pose": pose,
                             "color": "#f2dca6", "backpack": True}] if show_character else []),
            "camera": {"move": cam, "amount": 0.12 if cam.startswith(("push", "pull")) else 0.06},
            "transitionIn": "fade", "transitionDuration": 0.5,
        })
        segments.append({"start": round(s, 2), "end": round(e, 2), "text": sent})
        s = e

sb = {"title": "ကိုဗစ်သာ မဖြစ်ခဲ့ရင်", "fps": 30, "width": 1920, "height": 1080,
      "durationSec": TOTAL, "audioSrc": "projects/burmese-covid/audio.mp3",
      "musicSrc": "sfx/bgm.mp3", "musicVolume": 0.25, "letterbox": 0, "segments": segments, "scenes": scenes}
for path in ['public/projects/burmese-covid/storyboard.json', 'src/remotion/active-storyboard.json']:
    json.dump(sb, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(scenes), 'scenes,', len(segments), 'captions')
