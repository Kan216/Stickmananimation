# Builds the 1280x720 thumbnail for the Burmese internet-blackout video.
# Inputs:  out/thumb-raw-g07.png - a 1920x1080 Remotion still of group 7 (frame 964): phone with no signal, figure
#          LOGO               - channel logo (optional; skipped if missing)
# Output:  out/thumbnail-internet-1yr.png
# Run from the repo root: python3 examples/burmese-internet/build_thumbnail.py
# Burmese text is drawn with PIL + Raqm (ffmpeg drawtext breaks the medial marks).
import os
import sys

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, features

assert features.check('raqm'), 'Raqm is required for Burmese text'

W, H = 1280, 720
RAW = 'out/thumb-raw-g07.png'
LOGO = sys.argv[1] if len(sys.argv) > 1 else None
OUT = 'out/thumbnail-internet-1yr.png'

# 1) white background with a soft sunset glow behind the subject (orange fades to transparent)
NAVY = (11, 31, 77)
glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
cx, cy, R = 960, 330, 520
for r in range(R, 0, -4):
    k = 1 - r / R
    gd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, int(150 + 60 * k), int(60 * k), int(170 * k ** 1.5)))
glow = glow.filter(ImageFilter.GaussianBlur(24))
img = Image.alpha_composite(Image.new('RGBA', (W, H), (255, 255, 255, 255)), glow).convert('RGB')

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
# Hook font. Default: Noto Sans Myanmar Black (SIL OFL, see fonts/OFL-NotoMyanmar.txt): the heaviest
# option that stays readable at phone size. Alternatives in fonts/: Padauk-Bold.ttf (lighter).
# Override with THUMB_FONT=/path/to/font.ttf to compare other Burmese faces.
bold = os.environ.get('THUMB_FONT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'NotoSansMyanmar-Black.ttf')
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

def shadowed(xy, s, font, fill, stroke):
    # no drop shadow on white: a grey shadow reads as blur on a light background
    ImageDraw.Draw(img).text(xy, s, font=font, fill=fill, stroke_width=12, stroke_fill=stroke)

# navy text on white; the last line in orange with a navy outline so it stays readable
y = 215
for i, s in enumerate(LINES):
    if i < 2:
        shadowed((44, y), s, f, NAVY, 'white')
    else:
        shadowed((44, y), s, f, (255, 122, 0), NAVY)
    y += int(f.size * 1.3)   # Burmese medial marks rise and fall; tight leading makes lines collide

# 4) channel logo, top-left above the hook (the bottom-right corner is kept clear for the duration badge)
if LOGO and os.path.exists(LOGO):
    lg = Image.open(LOGO).convert('RGBA')
    lw = 200
    lg = lg.resize((lw, int(lg.height * lw / lg.width)), Image.LANCZOS)
    img.paste(lg, (44, 36), lg)

img.save(OUT)
print('wrote', OUT, 'font size', f.size, 'text bottom y', y)
