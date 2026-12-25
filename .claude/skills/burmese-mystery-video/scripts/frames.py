# Renders still frames from a built episode and joins them into numbered sheets to look at.
#   python3 .claude/skills/burmese-mystery-video/scripts/frames.py <slug> [--shots s01,s04] [--at 0.35,0.9] [--out DIR]
# --at picks the moments inside each shot (0 = start, 1 = end).
import argparse, json, math, os, subprocess
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('slug')
ap.add_argument('--shots')
ap.add_argument('--at', default='0.75')
ap.add_argument('--out')
a = ap.parse_args()
out = a.out or f'out/mystery/{a.slug}/frames'
os.makedirs(out, exist_ok=True)
ep = json.load(open(f'public/mystery/{a.slug}/episode.json', encoding='utf-8'))
pick = a.shots.split(',') if a.shots else [s['id'] for s in ep['shots']]
jobs = []
for s in ep['shots']:
    if s['id'] in pick:
        for k in map(float, a.at.split(',')):
            jobs.append((f'{s["id"]}_{int(k * 100):03d}', min(round((s['start'] + (s['end'] - s['start']) * k) * ep['fps']), round(s['end'] * ep['fps']) - 1)))
json.dump([{'name': n, 'frame': f} for n, f in jobs], open(f'{out}/jobs.json', 'w'))
here = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['node', f'{here}/stills.mjs', out], check=True, env={**os.environ, 'REMOTION_EPISODE': a.slug})
PER = 6
for p in range(math.ceil(len(jobs) / PER)):
    part = jobs[p * PER:(p + 1) * PER]
    sheet = Image.new('RGB', (1920, 560 * math.ceil(len(part) / 2)), '#000')
    d = ImageDraw.Draw(sheet)
    for i, (n, f) in enumerate(part):
        im = Image.open(f'{out}/{n}.jpg').resize((952, 535))
        x, y = (i % 2) * 960 + 4, (i // 2) * 560
        sheet.paste(im, (x, y + 22))
        d.text((x + 4, y + 5), f'{n}  frame {f}', fill='#fff')
    sheet.save(f'{out}/sheet{p + 1}.jpg', quality=88)
    print(f'{out}/sheet{p + 1}.jpg')
