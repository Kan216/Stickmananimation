# Builds the 1280x720 thumbnail for tab07 (if only a thousand people were left), same recipe as examples/tab05/build_thumbnail.py.
# Inputs:  out/tab07/thumb-raw.png - a 1920x1080 frame of tab07 at frame 375 (scene at 0:12, figure at the night riverside camp with tents and a campfire)
# Output:  out/tab07/thumbnail-tab07.png
# Title text: "လူတစ်ထောင်ပဲ" (white) and "ကျန်ရစ်ခဲ့ရင်" (yellow), wording from the tab07 narration script. Run from the repo root: python3 examples/tab07/build_thumbnail.py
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
raw = Image.open('out/tab07/thumb-raw.png').convert('RGB')
fig = raw.crop((403, 370, 743, 860)).resize((440, 634), Image.LANCZOS)
fig = ImageEnhance.Color(fig).enhance(1.35)
fig = ImageEnhance.Contrast(fig).enhance(1.1)
pw, ph = fig.size
m = Image.new('L', (pw, ph), 0); md = ImageDraw.Draw(m)
rx, ry = pw / 2, ph / 2
md.rounded_rectangle((pw * 0.12, ph * 0.02, pw * 0.88, ph * 0.99), radius=60, fill=255)  # keep head to feet fully visible
m = m.filter(ImageFilter.GaussianBlur(8))
img.paste(fig, (800, 50), m)

# 3) campfire icon bottom-left under the title (the "survivors' camp" idea)
d = ImageDraw.Draw(img)
gx, gy = 170, 600
d.rounded_rectangle((gx - 80, gy + 20, gx + 80, gy + 42), radius=10, fill='#7a4a2a', outline='black', width=5)
d.polygon([(gx - 55, gy + 22), (gx, gy - 110), (gx + 55, gy + 22)], fill='#ff7a1a', outline='black', width=6)
d.polygon([(gx - 26, gy + 20), (gx, gy - 50), (gx + 26, gy + 20)], fill='#ffe400')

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

title((40, 70), 'လူတစ်ထောင်ပဲ', 'white')
title((40, 240), 'ကျန်ရစ်ခဲ့ရင်', '#ffe400')
img.save('out/tab07/thumbnail-tab07.png')
print('wrote out/tab07/thumbnail-tab07.png')
