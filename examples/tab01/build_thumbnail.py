# Builds the 1280x720 thumbnail for tab01 (sleep and the eight extra hours), same recipe as examples/burmese-covid/build_thumbnail.py.
# Inputs:  out/tab01/thumb-raw.png  - a 1920x1080 still of scene 9 (Remotion still, --frame=645); the subtitle card is cropped out
# Output:  out/tab01/thumbnail-tab01.png
# Title text is taken from scripts/queue/tab01.txt ("ရှစ်နာရီစာ အချိန်တွေဟာ"), two lines, drawn with PIL + Raqm.
# Run from the repo root: python3 examples/tab01/build_thumbnail.py
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
import math

W, H = 1280, 720

# 1) dark navy background with a warm glow behind the character
bg = Image.new('RGB', (W, H)); px = bg.load()
for y in range(H):
    for x in range(W):
        t = (x / W) * 0.5 + (y / H) * 0.5
        px[x, y] = (int(20 + 60 * t), int(18 + 10 * t), int(60 + 70 * (1 - t)))
glow = Image.new('RGB', (W, H), (0, 0, 0)); gd = ImageDraw.Draw(glow)
cx, cy, R = 930, 380, 430
for r in range(R, 0, -4):
    k = 1 - r / R
    gd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(int(255 * k**1.6), int(190 * k**1.6), int(40 * k**1.6)))
img = ImageChops.add(bg, glow.filter(ImageFilter.GaussianBlur(20)))

# 2) character panel from the still: head to knees, colour-boosted, edges feathered with a radial mask
raw = Image.open('out/tab01/thumb-raw.png').convert('RGB')
fig = raw.crop((560, 330, 920, 890)).resize((440, 684), Image.LANCZOS)
fig = ImageEnhance.Color(fig).enhance(1.35)
fig = ImageEnhance.Contrast(fig).enhance(1.1)
pw, ph = fig.size
m = Image.new('L', (pw, ph), 0); md = ImageDraw.Draw(m)
rx, ry = pw / 2, ph / 2
for r in range(int(min(rx, ry)), 0, -3):
    md.ellipse((rx - r * 0.95, ry - r, rx + r * 0.95, ry + r), fill=int(255 * min(1.0, (min(rx, ry) - r) / 100)))
m = m.filter(ImageFilter.GaussianBlur(8))
img.paste(fig, (800, 30), m)

# 3) crossed-out moon icon, bottom left under the title (the "no sleep" idea)
d = ImageDraw.Draw(img)
mx, my, mr = 185, 575, 72
d.ellipse((mx - mr, my - mr, mx + mr, my + mr), fill='#ffe98a', outline='black', width=6)
d.ellipse((mx - mr * 0.45, my - mr * 1.1, mx + mr * 1.2, my + mr * 0.7), fill=(20, 18, 60))
for (x1, y1, x2, y2) in [(mx - mr * 1.1, my - mr * 1.1, mx + mr * 1.1, my + mr * 1.1),
                         (mx + mr * 1.1, my - mr * 1.1, mx - mr * 1.1, my + mr * 1.1)]:
    d.line([(x1, y1), (x2, y2)], fill='black', width=30)
    d.line([(x1, y1), (x2, y2)], fill='#ff2d2d', width=18)

# 4) heavy Burmese title with outline and drop shadow
bold = 'public/fonts/NotoSansMyanmar-Black.ttf'  # bundled Burmese font (same as the subtitles)
f = ImageFont.truetype(bold, 124, layout_engine=ImageFont.Layout.RAQM)

def title(xy, s, fill):
    sh = Image.new('L', (W, H), 0)
    ImageDraw.Draw(sh).text((xy[0] + 8, xy[1] + 10), s, font=f, fill=255, stroke_width=18, stroke_fill=255)
    img.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(img).text(xy, s, font=f, fill=fill, stroke_width=18, stroke_fill='black')

title((40, 70), 'ရှစ်နာရီစာ', 'white')
title((40, 240), 'အချိန်တွေဟာ', '#ffe400')
img.save('out/tab01/thumbnail-tab01.png')
print('wrote out/tab01/thumbnail-tab01.png')
