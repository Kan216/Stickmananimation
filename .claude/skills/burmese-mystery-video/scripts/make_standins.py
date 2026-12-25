# Makes rough stand-in sounds for every role an episode uses, so a draft can be timed by ear
# before the real sounds are chosen. They are marked "standin", and the final build refuses them.
#   python3 .claude/skills/burmese-mystery-video/scripts/make_standins.py <slug>
import json, os, subprocess, sys
import numpy as np

slug = sys.argv[1]
R = 48000
rng = np.random.default_rng(1608)
OUT = f'public/mystery/{slug}/standins'
os.makedirs(OUT, exist_ok=True)


def T(sec):
    return np.arange(int(sec * R)) / R


def band(sec, lo, hi, seed_gain=1.0):
    f = np.fft.rfftfreq(int(sec * R), 1 / R)
    shape = np.exp(-0.5 * (np.log(np.maximum(f, 1) / np.sqrt(lo * hi)) / (np.log(hi / lo) / 2)) ** 2)
    x = np.fft.irfft(np.fft.rfft(rng.normal(size=int(sec * R))) * shape, int(sec * R))
    return seed_gain * x / np.abs(x).max()


def sway(sec, period, depth):
    pts = rng.random(int(sec / period) + 3)
    return 1 - depth * np.interp(T(sec) / period, np.arange(len(pts)), pts)


def env(t, rise, fall):
    return np.clip(t / rise, 0, 1) * np.exp(-np.maximum(0, t - rise) / fall)


def bell():
    t = T(7)
    return sum(a * np.sin(2 * np.pi * 92 * r * t + r) * np.exp(-t / d) for r, a, d in [(1, 1, 3.2), (2.0, .7, 2.4), (2.41, .6, 1.8), (3.02, .4, 1.3), (4.5, .25, .8), (5.7, .16, .5)]) * np.clip(t / .004, 0, 1)


def hit():
    t = T(3.5)
    return np.sin(2 * np.pi * (34 * t + 9 * (1 - np.exp(-t * 9)))) * env(t, .006, .9) + .25 * band(3.5, 60, 300) * env(t, .003, .16)


def dread():
    t = T(40)
    pad = sum(np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * .05 * k * t)) * sway(40, 5, .8) / k for k, f in enumerate([55, 82.4, 110.3, 130.8, 164.2], 1))
    return pad + .5 * band(40, 90, 500) * sway(40, 6, .9)


def search():
    t = T(40)
    beat = sum(np.where(t >= q, np.sin(2 * np.pi * 73.4 * (t - q)) * np.exp(-np.maximum(0, t - q) / .11), 0) for q in np.arange(0, 40, .75))
    pluck = np.zeros_like(t)
    for i, q in enumerate(np.arange(0, 39, 1.5)):
        a = int(q * R); u = T(1.4)[: len(t) - a]
        f = [293.7, 349.2, 440, 329.6][i % 4]
        pluck[a:a + len(u)] += np.sin(2 * np.pi * f * u) * np.exp(-u / .35)
    return .7 * beat + .22 * pluck + .5 * dread()[: len(t)] / 2.5


def ticks(n, gap, lo, hi, fall):
    x = np.zeros(int((n * gap + .5) * R))
    for i in range(n):
        a = int(i * gap * R * (0.8 + .4 * rng.random())); c = band(.2, lo, hi) * env(T(.2), .001, fall)
        x[a:a + len(c)] += c * (0.5 + .5 * rng.random())
    return x


MAKE = {
    'water': (lambda: band(12, 180, 1400) * sway(12, .7, .8), True), 'wind': (lambda: band(12, 120, 600) * sway(12, 1.6, .9), True),
    'underwater': (lambda: band(12, 40, 220) * sway(12, 1.1, .7), True), 'night-insects': (lambda: band(12, 3800, 5200) * (.6 + .4 * np.sin(2 * np.pi * 17 * T(12))) * sway(12, 1.3, .6), True),
    'sub-hit': (hit, False), 'low-pulse': (hit, False), 'bell-toll': (bell, False), 'whoosh': (lambda: band(.9, 250, 2600) * np.exp(-((T(.9) - .42) / .16) ** 2), False),
    'tick': (lambda: ticks(1, .1, 1800, 5000, .012), False), 'paper-slide': (lambda: band(.6, 1500, 7000) * np.exp(-((T(.6) - .2) / .12) ** 2), False),
    'paper-unfold': (lambda: ticks(9, .13, 1200, 6500, .05), False), 'marker': (lambda: band(.7, 2200, 6000) * sway(.7, .05, .5) * np.clip(T(.7) / .05, 0, 1) * np.clip((.7 - T(.7)) / .1, 0, 1), False),
    'thread': (lambda: band(.5, 900, 3000) * np.exp(-((T(.5) - .2) / .09) ** 2), False), 'card-place': (lambda: ticks(3, .18, 200, 1800, .04), False),
    'wood-creak': (lambda: ticks(26, .045, 300, 1100, .03), False), 'music-dread': (dread, True), 'music-investigate': (search, True),
}
path = f'episodes/{slug}/sounds.json'
sounds = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
plan = json.load(open(f'episodes/{slug}/shots.json', encoding='utf-8'))
roles = {c['role'] for s in plan['shots'] for c in s.get('sfx', [])} | {m['role'] for m in plan.get('music', [])}
for role in sorted(roles):
    if role in sounds and not sounds[role].get('standin'):
        continue
    make, bed = MAKE.get(role, MAKE['tick'])
    x = make()
    x = (x / np.abs(x).max() * .7).astype(np.float32)
    f = f'{OUT}/{role}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', f], input=x.tobytes(), check=True)
    sounds[role] = {'file': f, 'standin': True, 'bed': bed, 'gain': -9 if bed else 0}
    if role not in MAKE:
        print(f'no recipe for "{role}": used a tick')
json.dump(sounds, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(roles)} roles ready')
