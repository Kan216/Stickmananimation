# Builds the 1280x720 thumbnail for tab02 (one step, around the world), same recipe as examples/tab01/build_thumbnail.py.
# Inputs:  out/tab02/thumb-raw.png - a 1920x1080 Remotion still at frame 1650 (scene 12, figure at centre)
# Output:  out/tab02/thumbnail-tab02.png
# Title text: "တစ်လှမ်းတည်း" (white) and "ကမ္ဘာတစ်ပတ်" (yellow). Run from the repo root: python3 examples/tab02/build_thumbnail.py
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops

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

# 2) character panel from the still: head to shoes, colour-boosted, edges feathered with a radial mask
raw = Image.open('out/tab02/thumb-raw.png').convert('RGB')
fig = raw.crop((600, 370, 940, 860)).resize((440, 634), Image.LANCZOS)
fig = ImageEnhance.Color(fig).enhance(1.35)
fig = ImageEnhance.Contrast(fig).enhance(1.1)
pw, ph = fig.size
m = Image.new('L', (pw, ph), 0); md = ImageDraw.Draw(m)
rx, ry = pw / 2, ph / 2
md.rounded_rectangle((pw * 0.12, ph * 0.02, pw * 0.88, ph * 0.99), radius=60, fill=255)  # keep head to feet fully visible
m = m.filter(ImageFilter.GaussianBlur(8))
img.paste(fig, (800, 50), m)

# 3) globe icon bottom-left under the title (the "around the world" idea)
d = ImageDraw.Draw(img)
gx, gy, gr = 185, 575, 72
d.ellipse((gx - gr, gy - gr, gx + gr, gy + gr), fill='#5aa9ee', outline='black', width=6)
d.ellipse((gx - gr * 0.55, gy - gr * 0.5, gx - gr * 0.05, gy + gr * 0.2), fill='#6fc36a')
d.ellipse((gx + gr * 0.05, gy + gr * 0.1, gx + gr * 0.7, gy + gr * 0.7), fill='#6fc36a')
d.arc((gx - gr * 1.2, gy - gr * 0.35, gx + gr * 1.2, gy + gr * 0.35), 0, 360, fill='white', width=8)

# 4) heavy Burmese title with outline and drop shadow
f = ImageFont.truetype('public/fonts/NotoSansMyanmar-Black.ttf', 124, layout_engine=ImageFont.Layout.RAQM)

def title(xy, s, fill):
    sh = Image.new('L', (W, H), 0)
    ImageDraw.Draw(sh).text((xy[0] + 8, xy[1] + 10), s, font=f, fill=255, stroke_width=18, stroke_fill=255)
    img.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(img).text(xy, s, font=f, fill=fill, stroke_width=18, stroke_fill='black')

title((40, 70), 'တစ်လှမ်းတည်း', 'white')
title((40, 240), 'ကမ္ဘာတစ်ပတ်', '#ffe400')
img.save('out/tab02/thumbnail-tab02.png')
print('wrote out/tab02/thumbnail-tab02.png')
