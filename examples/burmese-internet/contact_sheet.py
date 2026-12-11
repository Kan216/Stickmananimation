# Lays the per-group review stills (out/storyboard/gNN.png) into labelled contact sheets, 12 per page.
# Each frame is labelled with its group number and the English meaning from shots.json.
# Run from the repo root:  python3 examples/burmese-internet/contact_sheet.py
import glob, json, math, os
from PIL import Image, ImageDraw, ImageFont

SHOTS = json.load(open('examples/burmese-internet/shots.json', encoding='utf-8'))
OUT = 'out/storyboard'
THUMB_W, THUMB_H = 480, 270
COLS, ROWS = 3, 4
LABEL_H = 44
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
FONT_B = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)

frames = sorted(glob.glob(os.path.join(OUT, 'g[0-9][0-9].png')))
per_page = COLS * ROWS
pages = math.ceil(len(frames) / per_page)
for page in range(pages):
    chunk = frames[page * per_page:(page + 1) * per_page]
    rows = math.ceil(len(chunk) / COLS)
    sheet = Image.new('RGB', (COLS * (THUMB_W + 12) + 12, rows * (THUMB_H + LABEL_H + 12) + 12), (30, 30, 34))
    draw = ImageDraw.Draw(sheet)
    for i, path in enumerate(chunk):
        gi = int(os.path.basename(path)[1:3])
        x = 12 + (i % COLS) * (THUMB_W + 12)
        y = 12 + (i // COLS) * (THUMB_H + LABEL_H + 12)
        frame = Image.open(path).convert('RGB').resize((THUMB_W, THUMB_H), Image.LANCZOS)
        sheet.paste(frame, (x, y))
        meaning = SHOTS[gi]['meaning']
        if len(meaning) > 58:
            meaning = meaning[:57] + '…'
        draw.text((x, y + THUMB_H + 4), f'g{gi:02d}', font=FONT_B, fill=(242, 193, 78))
        draw.text((x + 46, y + THUMB_H + 4), meaning, font=FONT, fill=(235, 235, 235))
    name = os.path.join(OUT, f'sheet_{page + 1:02d}.png')
    sheet.save(name)
    print(name, f'groups {int(os.path.basename(chunk[0])[1:3])}-{int(os.path.basename(chunk[-1])[1:3])}')
print(len(frames), 'frames in', pages, 'pages')
