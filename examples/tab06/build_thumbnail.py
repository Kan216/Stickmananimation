# Builds the 1280x720 thumbnail for tab06 (if people lived on Mars), same recipe as examples/tab05/build_thumbnail.py.
# Inputs:  out/tab06/thumb-raw.png - a 1920x1080 frame of tab06 at frame 254 (scene at 0:08, figure at the Mars-base window with the rover and rocket outside)
# Output:  out/tab06/thumbnail-tab06.png
# Title text: "အင်္ဂါဂြိုဟ်ပေါ်မှာ" (white) and "လူသားတွေ နေထိုင်ရင်" (yellow), wording from the tab06 narration script. Run from the repo root: python3 examples/tab06/build_thumbnail.py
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
raw = Image.open('out/tab06/thumb-raw.png').convert('RGB')
fig = raw.crop((406, 370, 746, 860)).resize((440, 634), Image.LANCZOS)
fig = ImageEnhance.Color(fig).enhance(1.35)
fig = ImageEnhance.Contrast(fig).enhance(1.1)
pw, ph = fig.size
m = Image.new('L', (pw, ph), 0); md = ImageDraw.Draw(m)
rx, ry = pw / 2, ph / 2
md.rounded_rectangle((pw * 0.12, ph * 0.02, pw * 0.88, ph * 0.99), radius=60, fill=255)  # keep head to feet fully visible
m = m.filter(ImageFilter.GaussianBlur(8))
img.paste(fig, (800, 50), m)

# 3) red planet icon bottom-left under the title (the "Mars" idea)
d = ImageDraw.Draw(img)
gx, gy, gr = 170, 580, 78
d.ellipse((gx - gr, gy - gr, gx + gr, gy + gr), fill='#d9542f', outline='black', width=6)
for cx_, cy_, cr in ((gx - 30, gy - 25, 16), (gx + 28, gy + 10, 22), (gx - 10, gy + 40, 11)):
    d.ellipse((cx_ - cr, cy_ - cr, cx_ + cr, cy_ + cr), fill='#a83a20')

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

title((40, 70), 'အင်္ဂါဂြိုဟ်ပေါ်မှာ', 'white')
title((40, 240), 'လူသားတွေ နေထိုင်ရင်', '#ffe400')
img.save('out/tab06/thumbnail-tab06.png')
print('wrote out/tab06/thumbnail-tab06.png')
