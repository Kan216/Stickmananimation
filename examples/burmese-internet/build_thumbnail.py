# Builds the 1280x720 thumbnail for the Burmese internet-blackout video.
# Inputs:  out/thumb-raw-g07.png - a 1920x1080 Remotion still of group 7 (frame 964): phone with no signal, figure
#          LOGO               - channel logo (optional; skipped if missing)
# Output:  out/thumbnail-internet-1yr.png
# Run from the repo root: python3 examples/burmese-internet/build_thumbnail.py
# Burmese text is drawn with PIL + Raqm (ffmpeg drawtext breaks the medial marks).
import math
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont, features

assert features.check('raqm'), 'Raqm is required for Burmese text'

W, H = 1280, 720
RAW = 'out/thumb-raw-g07.png'
LOGO = sys.argv[1] if len(sys.argv) > 1 else None
OUT = 'out/thumbnail-internet-1yr.png'

# 1) navy background with a warm sunset glow on the right, matching the channel logo
bg = Image.new('RGB', (W, H)); px = bg.load()
for y in range(H):
    for x in range(W):
        t = (x / W) * 0.5 + (y / H) * 0.5
        px[x, y] = (int(14 + 40 * t), int(22 + 16 * t), int(60 + 50 * (1 - t)))
glow = Image.new('RGB', (W, H), (0, 0, 0)); gd = ImageDraw.Draw(glow)
cx, cy, R = 960, 330, 470
for r in range(R, 0, -4):
    k = 1 - r / R
    gd.ellipse((cx - r, cy - r, cx + r, cy + r),
               fill=(int(255 * k ** 1.7), int(150 * k ** 1.7), int(30 * k ** 1.7)))
img = ImageChops.add(bg, glow.filter(ImageFilter.GaussianBlur(24)))

# 2) subject panel: figure and crossed-out phone, cropped above the caption card,
#    colour-boosted, edges feathered into the background with a radial mask
raw = Image.open(RAW).convert('RGB')
box = (165, 310, 860, 900)                       # figure + phone, above the caption card
pw = 660
ph = round(pw * (box[3] - box[1]) / (box[2] - box[0]))
fig = raw.crop(box).resize((pw, ph), Image.LANCZOS)
fig = ImageEnhance.Color(fig).enhance(1.3)
fig = ImageEnhance.Contrast(fig).enhance(1.12)
# mask: opacity ramps from 0 at the panel edge to 1 within FEATHER px, so the figure and the
# phone (both kept ~30 px or more from the crop edge) stay fully opaque while the edges dissolve
FEATHER = 30
m = Image.new('L', (pw, ph), 0)
ImageDraw.Draw(m).rectangle((FEATHER, FEATHER, pw - 1 - FEATHER, ph - 1 - FEATHER), fill=255)
m = m.filter(ImageFilter.GaussianBlur(FEATHER * 0.6))
img.paste(fig, (W - pw - 10, 120), m)

# 3) hook text on the left: two lines from the script's own wording
#    "အင်တာနက် တစ်နှစ်လုံး ပြတ်တောက်သွားရင်"
bold = '/usr/share/fonts/truetype/noto/NotoSansMyanmar-Bold.ttf'
LINES = ['တစ်နှစ်လုံး', 'ပြတ်တောက်', 'သွားရင်?']
max_w = 540

def widest(f, lines):
    return max(f.getbbox(s, stroke_width=12)[2] - f.getbbox(s, stroke_width=12)[0] for s in lines)

size = 150
while size > 40:
    f = ImageFont.truetype(bold, size, layout_engine=ImageFont.Layout.RAQM)
    if widest(f, LINES) <= max_w:
        break
    size -= 4

def shadowed(xy, s, font, fill):
    sh = Image.new('L', (W, H), 0)
    ImageDraw.Draw(sh).text((xy[0] + 8, xy[1] + 10), s, font=font, fill=255, stroke_width=12, stroke_fill=255)
    img.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(img).text(xy, s, font=font, fill=fill, stroke_width=12, stroke_fill='black')

y = 230
for i, s in enumerate(LINES):
    shadowed((44, y), s, f, 'white' if i < 2 else '#ffe400')
    y += int(f.size * 1.18)

# 4) channel logo, top-left above the hook (the bottom-right corner is kept clear for the duration badge)
if LOGO and os.path.exists(LOGO):
    lg = Image.open(LOGO).convert('RGBA')
    lw = 200
    lg = lg.resize((lw, int(lg.height * lw / lg.width)), Image.LANCZOS)
    img.paste(lg, (44, 36), lg)

img.save(OUT)
print('wrote', OUT, 'font size', f.size, 'text bottom y', y)
