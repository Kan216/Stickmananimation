# Builds the 1280x720 thumbnail for tab04 (if only 100 million people were left), same recipe as examples/tab04/build_thumbnail.py.
# Inputs:  out/tab04/thumb-raw.png - a 1920x1080 frame of out/tab04/tab04.mp4 at frame 360 (scene at 0:12, figure alone in the dark empty city)
# Output:  out/tab04/thumbnail-tab04.png
# Title text: "ကမ္ဘာ့လူဦးရေ" (white) and "သန်း တစ်ရာတည်း" (yellow), wording from examples/tab04/script-my.txt. Run from the repo root: python3 examples/tab04/build_thumbnail.py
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
raw = Image.open('out/tab04/thumb-raw.png').convert('RGB')
fig = raw.crop((527, 360, 867, 850)).resize((440, 634), Image.LANCZOS)
fig = ImageEnhance.Color(fig).enhance(1.35)
fig = ImageEnhance.Contrast(fig).enhance(1.1)
pw, ph = fig.size
m = Image.new('L', (pw, ph), 0); md = ImageDraw.Draw(m)
rx, ry = pw / 2, ph / 2
md.rounded_rectangle((pw * 0.12, ph * 0.02, pw * 0.88, ph * 0.99), radius=60, fill=255)  # keep head to feet fully visible
m = m.filter(ImageFilter.GaussianBlur(8))
img.paste(fig, (800, 50), m)

# 3) people icon bottom-left under the title: one figure left out of five (the "almost everyone gone" idea)
d = ImageDraw.Draw(img)
gx, gy = 80, 590
for i in range(5):
    x = gx + i * 58
    col = '#ffe400' if i == 2 else (90, 90, 120)
    d.ellipse((x - 20, gy - 70, x + 20, gy - 30), fill=col, outline='black', width=4)
    d.rounded_rectangle((x - 22, gy - 26, x + 22, gy + 40), radius=12, fill=col, outline='black', width=4)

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

title((40, 70), 'ကမ္ဘာ့လူဦးရေ', 'white')
title((40, 240), 'သန်း တစ်ရာတည်း', '#ffe400')
img.save('out/tab04/thumbnail-tab04.png')
print('wrote out/tab04/thumbnail-tab04.png')
