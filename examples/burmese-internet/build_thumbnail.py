# Builds the 1280x720 thumbnail for the Burmese internet-blackout video.
# Style: dark, saturated background with a sunset glow; a large expressive close-up figure; heavy
# black-outlined hook text; a small "NEW" badge (the channel's reference thumbnails use the same markers).
# Inputs:  out/figs/<expression>.png - transparent Remotion stills of the close-up figure (ThumbFig-<expression>):
#              npx remotion still src/remotion/index.ts ThumbFig-shock out/figs/shock.png --image-format=png
#          LOGO - channel logo, optional (argv[1]); skipped if missing
# Output:  out/thumbnail-internet-1yr.png
# Run from the repo root: python3 examples/burmese-internet/build_thumbnail.py [logo.webp]
#          THUMB_EXPR=smug python3 ... picks another face (shock, smug, angry, worried, happy).
# Burmese text is drawn with PIL + Raqm (ffmpeg drawtext breaks the medial marks).
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont, features

assert features.check('raqm'), 'Raqm is required for Burmese text'

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1280, 720
EXPR = os.environ.get('THUMB_EXPR', 'shock')
FIG = f'out/figs/{EXPR}.png'
LOGO = sys.argv[1] if len(sys.argv) > 1 else None
OUT = 'out/thumbnail-internet-1yr.png'
# Hook font: Noto Sans Myanmar Black (SIL OFL, fonts/OFL-NotoMyanmar.txt). THUMB_FONT overrides it.
FONT = os.environ.get('THUMB_FONT') or os.path.join(HERE, 'fonts', 'NotoSansMyanmar-Black.ttf')
LATIN_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

# 1) dark navy-to-violet background with a warm sunset glow behind the figure (the logo's colours)
img = Image.new('RGB', (W, H)); px = img.load()
for y in range(H):
    for x in range(W):
        t = (x / W) * 0.35 + (y / H) * 0.65
        px[x, y] = (int(18 + 46 * t), int(18 + 4 * t), int(70 + 40 * (1 - t)))
glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
cx, cy, R = 1040, 330, 580
for r in range(R, 0, -4):
    k = 1 - r / R
    gd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, int(120 + 90 * k), int(30 * k), int(200 * k ** 1.6)))
glow = glow.filter(ImageFilter.GaussianBlur(36))
img = Image.alpha_composite(img.convert('RGBA'), glow)

# 2) the figure: transparent Remotion still, cropped to its own bounds and placed on the right
fig_full = Image.open(FIG).convert('RGBA')
fig = fig_full.crop(fig_full.getchannel('A').getbbox())
FIG_X, FIG_Y = W - fig.width - 10, 56
img.alpha_composite(fig, (FIG_X, FIG_Y))
img = img.convert('RGB')

# 3) a big crossed-out phone beside the figure's head: the "no signal" idea, drawn as one icon
def phone(d, x, y, w, h):
    d.rounded_rectangle((x, y, x + w, y + h), radius=24, fill=(26, 26, 36), outline=(236, 238, 248), width=9)
    d.rounded_rectangle((x + 16, y + 26, x + w - 16, y + h - 26), radius=12, fill=(214, 226, 242))
    wx, wy = x + w / 2, y + h * 0.56
    for r in (26, 46, 66):
        d.arc((wx - r, wy - r, wx + r, wy + r), start=215, end=325, fill=(120, 130, 152), width=12)
    d.ellipse((wx - 8, wy - 8, wx + 8, wy + 8), fill=(120, 130, 152))
    a, b = (x - 18, y + 10), (x + w + 18, y + h - 10)
    d.line([a, b], fill='black', width=40)
    d.line([a, b], fill=(255, 84, 46), width=22)

phone(ImageDraw.Draw(img), 604, 176, 146, 236)

# 4) hook text on the left: the script's own words, one phrase per line
#    "အင်တာနက် တစ်နှစ်လုံး ပြတ်တောက်သွားရင်"
LINES = ['တစ်နှစ်လုံး', 'ပြတ်တောက်', 'သွားရင်?']
FILLS = [(255, 255, 255), (255, 214, 0), (255, 128, 20)]
STROKE = 16
max_w = 540

def widest(f, lines):
    boxes = [f.getbbox(s, stroke_width=STROKE) for s in lines]
    return max(b[2] - b[0] for b in boxes)

size = 170
while size > 40:
    f = ImageFont.truetype(FONT, size, layout_engine=ImageFont.Layout.RAQM)
    if widest(f, LINES) <= max_w:
        break
    size -= 4

LEAD = 1.28
y = 178
for s, fill in zip(LINES, FILLS):
    sh = Image.new('L', (W, H), 0)
    ImageDraw.Draw(sh).text((44 + 6, y + 8), s, font=f, fill=255, stroke_width=STROKE, stroke_fill=255)
    img.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(8)))
    ImageDraw.Draw(img).text((44, y), s, font=f, fill=fill, stroke_width=STROKE, stroke_fill=(0, 0, 0))
    y += int(f.size * LEAD)

# 5) channel logo top-left, a red "NEW" badge beside it
if LOGO and os.path.exists(LOGO):
    lg = Image.open(LOGO).convert('RGBA')
    lw = 160
    lg = lg.resize((lw, int(lg.height * lw / lg.width)), Image.LANCZOS)
    img.paste(lg, (40, 24), lg)

d = ImageDraw.Draw(img)
badge = (222, 40, 40)
d.rounded_rectangle((226, 44, 336, 100), radius=14, fill=badge)
badge_font = ImageFont.truetype(LATIN_BOLD, 34)
d.text((281, 72), 'NEW', font=badge_font, fill='white', anchor='mm')

img.save(OUT)
print('wrote', OUT, 'expression', EXPR, 'hook font size', f.size, 'hook bottom y', y)
