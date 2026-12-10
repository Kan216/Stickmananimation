# Builds the Burmese 3-minute storyboard from script-my.txt and the narration gap timings.
# Run from the repo root: python3 examples/burmese-covid/build_storyboard.py
import json, math, re
text = open('examples/burmese-covid/script-my.txt', encoding='utf-8').read()
paras = [p.strip() for p in text.split('\n\n') if p.strip()]

# paragraph spans from the exact-silence gaps (0.45 s inserted between paragraphs)
gaps = [13.1149, 34.5058, 59.0068, 84.897, 114.678, 132.22, 151.762, 175.69, 196.699]
TOTAL = 205.6
ends = gaps + [TOTAL]
starts = [0.0] + [g + 0.45 for g in gaps]

# per-paragraph look: background, palette, props, pose, camera
look = [
  ("night",   [{"kind":"moon","x":0.78,"y":0.22,"scale":1}],            "think",  "push-in"),
  ("street",  [],                                                       "walk",   "pan-right"),
  ("room",    [{"kind":"table","x":0.5,"y":0.7,"scale":1},{"kind":"lamp","x":0.16,"y":0.5,"scale":1}], "sit", "static"),
  ("room",    [{"kind":"phone","x":0.7,"y":0.62,"scale":1}],            "sit",    "push-in"),
  ("street",  [{"kind":"truck","x":0.78,"y":0.7,"scale":1},{"kind":"car","x":0.2,"y":0.72,"scale":1}], "walk", "pan-left"),
  ("street",  [{"kind":"coin","x":0.7,"y":0.6,"scale":1}],              "point",  "push-in"),
  ("sky",     [{"kind":"heart","x":0.72,"y":0.3,"scale":1}],            "wave",   "static"),
  ("sunset",  [{"kind":"heart","x":0.7,"y":0.3,"scale":1}],            "sad",    "pull-out"),
  ("sky",     [{"kind":"tree","x":0.8,"y":0.7,"scale":1}],              "stand",  "pan-right"),
  ("sunset",  [{"kind":"sun","x":0.75,"y":0.3,"scale":1}],              "point",  "static"),
]
palette = {
  "night": {"base":"#1f2a44","accent":"#f2c14e"}, "street": {"base":"#7d8ea0","accent":"#e0b04a"},
  "room": {"base":"#c98a52","accent":"#6b8f4e"}, "sky": {"base":"#8ecbe8","accent":"#8fc08e"},
  "sunset": {"base":"#e9825e","accent":"#ffd27a"},
}

def chunks(par, n):
    sents = [s.strip() for s in re.split(r'(?<=[။?!])\s+|(?<=\.\.\.)\s+', par) if s.strip()]
    total = sum(len(s) for s in sents); target = total / n
    groups, cur = [], []
    for s in sents:
        cur.append(s)
        if sum(len(x) for x in cur) >= target and len(groups) < n - 1:
            groups.append(" ".join(cur)); cur = []
    if cur: groups.append(" ".join(cur))
    return groups

scenes, segments = [], []
for i, par in enumerate(paras):
    t0, t1 = starts[i], ends[i]
    dur = t1 - t0
    n = max(1, math.ceil(dur / 9))
    groups = chunks(par, n)
    lens = [len(g) for g in groups]; tot = sum(lens)
    bg, props, pose, cam = look[i]
    s = t0
    for j, g in enumerate(groups):
        span = dur * lens[j] / tot
        e = t1 if j == len(groups) - 1 else s + span
        sid = f"scene-{len(scenes)+1:02d}"
        scenes.append({
            "id": sid, "start": round(s, 2), "end": round(e, 2), "narration": g,
            "background": bg, "palette": palette[bg], "props": props,
            "characters": [{"id":"protagonist","x":0.42,"facing":1,"pose":pose,"color":"#f2dca6","backpack":True}],
            "camera": {"move": cam, "amount": 0.08},
            "transitionIn": "fade", "transitionDuration": 0.5,
        })
        # subtitles: one sentence per caption, timed by character count inside the group
        sents = [x.strip() for x in re.split(r'(?<=[။?!])\s+|(?<=\.\.\.)\s+', g) if x.strip()]
        # keep each caption to about two lines: split long sentences at Burmese commas
        split = []
        for x in sents:
            if len(x) > 90:
                parts = [q.strip() for q in re.split(r'(?<=၊)\s*', x) if q.strip()]
                cur = ''
                for q in parts:
                    if cur and len(cur) + len(q) > 90:
                        split.append(cur); cur = q
                    else:
                        cur = (cur + ' ' + q).strip()
                if cur: split.append(cur)
            else:
                split.append(x)
        sents = split
        slen = [len(x) for x in sents]; stot = sum(slen) or 1
        ss = s
        for k, x in enumerate(sents):
            se = e if k == len(sents) - 1 else ss + (e - s) * slen[k] / stot
            segments.append({"start": round(ss, 2), "end": round(se, 2), "text": x})
            ss = se
        s = e

sb = {"title": "ကိုဗစ်သာ မဖြစ်ခဲ့ရင်", "fps": 30, "width": 1920, "height": 1080,
      "durationSec": TOTAL, "audioSrc": "projects/burmese-covid/audio.mp3",
      "musicVolume": 0.0, "letterbox": 0, "segments": segments, "scenes": scenes}
for path in ['public/projects/burmese-covid/storyboard.json',
             'src/remotion/active-storyboard.json']:
    json.dump(sb, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(scenes), 'scenes,', len(segments), 'subtitle segments')
