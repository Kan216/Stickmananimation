#!/usr/bin/env python3
"""Stills grid for one episode: one still per scene, labelled with its number and narration line.

Check every scene against its sentence before rendering the full video. Fix any entry in
examples/<name>/shots.json (or a new asset in src/remotion/shapes/) and run this again.

Run from the repo root, after build_storyboard.py has written the storyboard:
  PROJECT=<name> python3 examples/pipeline/stills_grid.py [--scale 0.25] [--only 0,5,9]
Output: out/<name>/stills/sNNN.png (one frame per scene, at its middle or after its last cued prop) and
        out/<name>/grid_NN.png (12 scenes per sheet, 4 columns).
Cost: one Remotion still per scene (about 3-10 s each). --sheets-only rebuilds the sheets only.
"""
import argparse, json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

PROJECT = os.environ.get('PROJECT')
FONT_MY = 'examples/burmese-animals/fonts/NotoSansMyanmar-Black.ttf'
FONT_LATIN = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BROWSER = os.environ.get('REMOTION_BROWSER', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
COLS, ROWS = 4, 3
LABEL_H = 74
import textwrap


def main():
    if not PROJECT:
        sys.exit('set PROJECT=<name>')
    ap = argparse.ArgumentParser()
    ap.add_argument('--scale', type=float, default=0.25)
    ap.add_argument('--only', default='', help='comma-separated scene indexes (0-based) to render')
    ap.add_argument('--sheets-only', action='store_true', help='rebuild the grid sheets from existing stills')
    args = ap.parse_args()

    sb = json.load(open(f'public/projects/{PROJECT}/storyboard.json', encoding='utf-8'))
    shots_dir = f'out/{PROJECT}/stills'
    os.makedirs(shots_dir, exist_ok=True)
    wanted = {int(x) for x in args.only.split(',') if x} or set(range(len(sb['scenes'])))
    for i, scene in enumerate(sb['scenes']):
        if args.sheets_only or i not in wanted:
            continue
        # the still shows the whole picture: mid-scene, or just after the last cued prop has popped in
        mid = (scene['start'] + scene['end']) / 2
        cued = [scene['start'] + p['at'] + 0.7 for p in scene['props'] if 'at' in p]
        when = min(scene['end'] - 0.05, max([mid] + cued))
        frame = int(round(when * sb['fps']))
        path = f'{shots_dir}/s{i:03d}.png'
        cmd = ['npx', 'remotion', 'still', 'src/remotion/index.ts', 'Explainer', path,
               f'--frame={frame}', f'--scale={args.scale}', f'--browser-executable={BROWSER}']
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0:
            print(f'still {i} failed, retrying once', file=sys.stderr)
            r = subprocess.run(cmd, capture_output=True, text=True)
            if r.returncode != 0:
                sys.exit(f'still {i} failed:\n{r.stderr[-800:]}')
        print(f'scene {i} frame {frame}', flush=True)

    # sheets: the stills that exist, in scene order
    files = sorted(f for f in os.listdir(shots_dir) if f.startswith('s') and f.endswith('.png'))
    font = ImageFont.truetype(FONT_MY, 16)
    font_b = ImageFont.truetype(FONT_LATIN, 16)
    per = COLS * ROWS
    for page in range(math.ceil(len(files) / per)):
        chunk = files[page * per:(page + 1) * per]
        tw = 480
        th = int(tw * sb['height'] / sb['width'])
        rows = math.ceil(len(chunk) / COLS)
        sheet = Image.new('RGB', (COLS * (tw + 12) + 12, rows * (th + LABEL_H + 12) + 12), (30, 30, 34))
        draw = ImageDraw.Draw(sheet)
        for k, name in enumerate(chunk):
            i = int(name[1:4])
            x = 12 + (k % COLS) * (tw + 12)
            y = 12 + (k // COLS) * (th + LABEL_H + 12)
            sheet.paste(Image.open(f'{shots_dir}/{name}').convert('RGB').resize((tw, th), Image.LANCZOS), (x, y))
            draw.text((x, y + th + 4), f's{i:03d}', font=font_b, fill=(242, 193, 78))
            for li, line in enumerate(textwrap.wrap(sb['scenes'][i]['narration'], 44)[:2]):
                draw.text((x + 50, y + th + 4 + li * 24), line, font=font, fill=(235, 235, 235))
        out = f'out/{PROJECT}/grid_{page + 1:02d}.png'
        sheet.save(out)
        print(out, f'scenes {int(chunk[0][1:4])}-{int(chunk[-1][1:4])}')


if __name__ == '__main__':
    main()
