# Draws the surface textures the engine uses (lacquer, gold leaf, paper) into
# public/mystery-kit/. They are generated, so there is no licence to track. Re-run only to
# change the look:  python3 .claude/skills/burmese-mystery-video/scripts/make_textures.py
import os
import numpy as np
from PIL import Image

OUT = 'public/mystery-kit'
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(1484)


def noise(w, h, cell_w, cell_h, octaves=4):
    """Smooth value noise in 0..1; a wide cell with a short height gives brushed streaks."""
    total = np.zeros((h, w), np.float32)
    amp, norm = 1.0, 0.0
    for _ in range(octaves):
        gw, gh = max(2, int(w / cell_w) + 2), max(2, int(h / cell_h) + 2)
        small = Image.fromarray((rng.random((gh, gw)) * 255).astype(np.uint8))
        total += amp * np.asarray(small.resize((w, h), Image.BICUBIC), np.float32) / 255
        norm += amp
        amp *= 0.5
        cell_w, cell_h = max(1, cell_w / 2), max(1, cell_h / 2)
    total /= norm
    return (total - total.min()) / (total.max() - total.min())


def save(name, rgb, alpha=None, q=82):
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    if alpha is not None:
        im.putalpha(Image.fromarray(np.clip(alpha * 255, 0, 255).astype(np.uint8)))
    im.save(f'{OUT}/{name}.webp', quality=q, method=5)


# polished lacquer: long brushed streaks, slow colour drift, fine scratches
w, h = 1920, 1080
streak = noise(w, h, 900, 14)
drift = noise(w, h, 700, 500, 3)
v = 0.55 * drift + 0.45 * streak
dark, light = np.array([15, 9, 8]), np.array([66, 27, 20])
lac = dark + (light - dark) * (v[..., None] ** 2.0)
save('lacquer', lac)
dark, light = np.array([6, 17, 21]), np.array([27, 66, 74])
save('lacquer-cold', dark + (light - dark) * (v[..., None] ** 2.0))

# gold leaf: beaten squares laid edge over edge, crinkled like foil and lit from the upper left
S = 216
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
wob = (noise(w, h, 90, 90, 4) - 0.5) * 16
col, row = np.floor((xx + wob) / S).astype(int), np.floor((yy + wob) / S).astype(int)
cell = rng.random((row.max() + 2, col.max() + 2))
tone = cell[row, col]
height = np.zeros((h, w), np.float32)
for size, amp in ((260, 4.0), (110, 2.6), (44, 1.0), (14, 0.35)):
    height += amp * (1 - np.abs(2 * noise(w, h, size, size, 2) - 1)) ** 3
gy, gx = np.gradient(height * 7)
light = np.clip(0.5 - 0.42 * (gx + gy), 0, 1.6)
fx, fy = ((xx + wob) / S) % 1, ((yy + wob) / S) % 1
lap = np.exp(-(np.minimum(fx, fy) / 0.012) ** 2)  # the doubled edge where one square overlaps the next
v = 0.42 + 0.30 * light + 0.16 * (tone - 0.5) + 0.16 * lap
stops = np.array([[60, 32, 8], [146, 88, 20], [214, 148, 44], [250, 206, 104], [255, 238, 178]], np.float32)
q = np.clip(v, 0, 1) * 4
lo = np.minimum(q.astype(int), 3)
gold = stops[lo] + (stops[lo + 1] - stops[lo]) * (q - lo)[..., None]
save('gold', gold)
# the same leaf worn away: whole squares missing, torn edges, thin places
wear = noise(w, h, 520, 420, 3) * 0.5 + noise(w, h, 46, 46, 5) * 0.34 + cell[row, col] * 0.3
save('leaf', gold, np.clip((wear - 0.62) * 16, 0, 1))
# order in which the leaf washes off in the title sting (dark goes first)
wash = noise(w, h, 300, 240, 3) * 0.45 + noise(w, h, 34, 34, 5) * 0.35 + cell[row, col] * 0.2
wash = (wash - wash.min()) / (wash.max() - wash.min())
Image.fromarray((wash * 255).astype(np.uint8)).save(f'{OUT}/wash.webp', quality=88)

# palm-leaf paper: fibres and foxing
fib = noise(w, h, 260, 5, 3)
blot = noise(w, h, 320, 320, 5)
fox = np.clip((noise(w, h, 60, 60, 3) - 0.74) * 5, 0, 1)
p0, p1 = np.array([196, 168, 116]), np.array([235, 217, 175])
pap = p0 + (p1 - p0) * (0.7 * blot + 0.3 * fib)[..., None]
pap = pap * (1 - 0.22 * fox[..., None]) + np.array([120, 74, 34]) * 0.22 * fox[..., None]
save('paper', pap)

print({f: os.path.getsize(f'{OUT}/{f}') // 1024 for f in sorted(os.listdir(OUT))}, 'KB')
