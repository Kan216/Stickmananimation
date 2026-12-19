# Builds the 1280x720 thumbnail for tab10 (if Myanmar had electricity 24 hours a day), same recipe as examples/tab05/build_thumbnail.py.
# Inputs:  out/tab10/thumb-raw.png - a 1920x1080 frame of tab10 at frame 456 (scene at 0:15, figure in the dark room at night with the fan stopped)
# Output:  out/tab10/thumbnail-tab10.png
# Title text: "လျှပ်စစ်မီး ၂၄ နာရီ" (white) and "အမြဲရခဲ့ရင်" (yellow), wording from the tab10 narration script. Run from the repo root: python3 examples/tab10/build_thumbnail.py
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
raw = Image.open('out/tab10/thumb-raw.png').convert('RGB')
fig = raw.crop((577, 370, 917, 860)).resize((440, 634), Image.LANCZOS)
fig = ImageEnhance.Color(fig).enhance(1.35)
fig = ImageEnhance.Contrast(fig).enhance(1.1)
pw, ph = fig.size
m = Image.new('L', (pw, ph), 0); md = ImageDraw.Draw(m)
rx, ry = pw / 2, ph / 2
md.rounded_rectangle((pw * 0.12, ph * 0.02, pw * 0.88, ph * 0.99), radius=60, fill=255)  # keep head to feet fully visible
m = m.filter(ImageFilter.GaussianBlur(8))
img.paste(fig, (800, 50), m)

# 3) glowing light bulb icon bottom-left under the title (the "power on" idea)
d = ImageDraw.Draw(img)
gx, gy, gr = 170, 560, 62
for r in range(gr + 50, gr, -6):
    d.ellipse((gx - r, gy - r, gx + r, gy + r), outline=(255, 228, 0), width=2)
d.ellipse((gx - gr, gy - gr, gx + gr, gy + gr), fill='#ffe400', outline='black', width=6)
d.rectangle((gx - 28, gy + gr - 8, gx + 28, gy + gr + 40), fill='#9aa3ad', outline='black', width=5)

# 4) heavy Burmese title with outline and drop shadow
def font(s, size=124, width=740):  # shrink a long line so it ends before the character panel
    while True:
        f = ImageFont.truetype('public/fonts/NotoSansMyanmar-Black.ttf', size, layout_engine=ImageFont.Layout.RAQM)
        if ImageDraw.Draw(img).textlength(s, font=f) <= width or size <= 70:
            return f
        size -= 4

def title(xy, s, fill):
    f = font(s)
    sh = Image.new('L', (W, H), 0)
    ImageDraw.Draw(sh).text((xy[0] + 8, xy[1] + 10), s, font=f, fill=255, stroke_width=18, stroke_fill=255)
    img.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(img).text(xy, s, font=f, fill=fill, stroke_width=18, stroke_fill='black')

title((40, 70), 'လျှပ်စစ်မီး ၂၄ နာရီ', 'white')
title((40, 240), 'အမြဲရခဲ့ရင်', '#ffe400')
img.save('out/tab10/thumbnail-tab10.png')
print('wrote out/tab10/thumbnail-tab10.png')
