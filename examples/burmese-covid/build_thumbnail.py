# Builds the 1280x720 thumbnail for the Burmese 3-minute video.
# Inputs:  out/thumb-raw.png  - a 1920x1080 still of the sunset scene (Remotion still, frame 6000)
# Output:  out/thumbnail-viral.png
# Run from the repo root: python3 examples/burmese-covid/build_thumbnail.py
# Burmese text is drawn with PIL + Raqm (ffmpeg drawtext breaks the medial marks).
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

# 2) character panel, colour-boosted, edges feathered with a radial mask
raw = Image.open('out/thumb-raw.png').convert('RGB')
# tighter crop on head and torso, enlarged so the character dominates the right half
fig = raw.crop((630, 420, 1010, 800)).resize((660, 660), Image.LANCZOS)
fig = ImageEnhance.Color(fig).enhance(1.35)
fig = ImageEnhance.Contrast(fig).enhance(1.1)
m = Image.new('L', (660, 660), 0); md = ImageDraw.Draw(m)
for r in range(330, 0, -3):
    md.ellipse((330 - r, 330 - r, 330 + r, 330 + r), fill=int(255 * min(1.0, (330 - r) / 130)))
m = m.filter(ImageFilter.GaussianBlur(8))
img.paste(fig, (600, 40), m)

# 3) crossed-out virus icon, bottom left under the title (the COVID idea)
d = ImageDraw.Draw(img)
vx, vy, vr = 185, 575, 72
for k in range(12):
    a = k * math.pi / 6
    d.line([(vx + math.cos(a) * vr * 0.7, vy + math.sin(a) * vr * 0.7),
            (vx + math.cos(a) * vr * 1.05, vy + math.sin(a) * vr * 1.05)], fill='#7CFF6B', width=10)
d.ellipse((vx - vr * 0.7, vy - vr * 0.7, vx + vr * 0.7, vy + vr * 0.7), fill='#7CFF6B', outline='black', width=6)
for (x1, y1, x2, y2) in [(vx - vr * 1.1, vy - vr * 1.1, vx + vr * 1.1, vy + vr * 1.1),
                         (vx + vr * 1.1, vy - vr * 1.1, vx - vr * 1.1, vy + vr * 1.1)]:
    d.line([(x1, y1), (x2, y2)], fill='black', width=30)
    d.line([(x1, y1), (x2, y2)], fill='#ff2d2d', width=18)

# 4) heavy Burmese title with outline and drop shadow
bold = '/usr/share/fonts/truetype/noto/NotoSansMyanmar-Bold.ttf'
f = ImageFont.truetype(bold, 140, layout_engine=ImageFont.Layout.RAQM)

def title(xy, s, fill):
    sh = Image.new('L', (W, H), 0)
    ImageDraw.Draw(sh).text((xy[0] + 8, xy[1] + 10), s, font=f, fill=255, stroke_width=18, stroke_fill=255)
    img.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(img).text(xy, s, font=f, fill=fill, stroke_width=18, stroke_fill='black')

title((40, 70), 'ကိုဗစ်သာ', 'white')
title((40, 255), 'မဖြစ်ခဲ့ရင်?', '#ffe400')
img.save('out/thumbnail-viral.png')
print('wrote out/thumbnail-viral.png')
