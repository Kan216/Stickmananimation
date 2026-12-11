# Builds the Burmese 3-minute storyboard from script-my.txt and the narration.
#
# - Paragraph spans come from the 0.45 s digital-silence gaps the TTS script inserted.
# - Every caption sentence becomes its own scene, so the picture changes with the narration.
# - Each paragraph has a setting (background, props, camera); the pose cycles so characters move.
# - Writes public/projects/burmese-covid/storyboard.json and src/remotion/active-storyboard.json.
# Run from the repo root: python3 examples/burmese-covid/build_storyboard.py
import json, re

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
AIRBORNE = {"sun", "moon", "heart", "coin"}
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
    s = t0
    for j, (sent, secs) in enumerate(groups):
        e = t1 if j == len(groups) - 1 else s + secs
        kpose = keyword(sent, KEY_POSES)
        kprop = keyword(sent, KEY_PROPS)
        pose = kpose or pose_override or POSE_CYCLE[pose_i % len(POSE_CYCLE)]
        pose_i += 1
        if kprop:
            # Airborne props (sun, moon, hearts, coins) stay high in the sky; ground props sit on the floor line.
            airborne = kprop in AIRBORNE
            prop = [{"kind": kprop, "x": 0.2 if j % 2 == 0 else 0.78,
                     "y": 0.24 if airborne else 0.66}]
        else:
            prop = [props[j % len(props)]] if props else []
        cam = cams[j % len(cams)]
        sid = f"scene-{len(scenes)+1:03d}"
        scenes.append({
            "id": sid, "start": round(s, 2), "end": round(e, 2), "narration": sent,
            "background": bg, "palette": PALETTE[bg], "props": [dict(p, scale=p.get("scale", 1)) for p in prop],
            "characters": [{"id": "protagonist", "x": 0.42, "facing": 1, "pose": pose,
                            "color": "#f2dca6", "backpack": True}],
            "camera": {"move": cam, "amount": 0.12 if cam.startswith(("push", "pull")) else 0.06},
            "transitionIn": "fade", "transitionDuration": 0.5,
        })
        segments.append({"start": round(s, 2), "end": round(e, 2), "text": sent})
        s = e

sb = {"title": "ကိုဗစ်သာ မဖြစ်ခဲ့ရင်", "fps": 30, "width": 1920, "height": 1080,
      "durationSec": TOTAL, "audioSrc": "projects/burmese-covid/audio.mp3",
      "musicVolume": 0.0, "letterbox": 0, "segments": segments, "scenes": scenes}
for path in ['public/projects/burmese-covid/storyboard.json', 'src/remotion/active-storyboard.json']:
    json.dump(sb, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(scenes), 'scenes,', len(segments), 'captions')
