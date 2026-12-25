# Writes original music for an episode from recorded cellos, violins, horns, tuba, piano and drums.
#   python3 .claude/skills/burmese-mystery-video/scripts/compose_music.py <slug> [mood ...] [--seconds 150] [--seed 1]
#
# Moods: dread (cold open), investigate (the search), theory (cold, unsure), reveal (the answer).
# The recordings are CC0 and the notes are ours, so nobody else can claim the music on YouTube.
# The seed comes from the slug, so each episode gets its own key, tempo and phrases.
# Writes public/mystery/<slug>/music-<mood>.wav and adds the role to episodes/<slug>/sounds.json.
import argparse, glob, json, os, re, subprocess, zlib
import numpy as np
from sound_kit import LIB, R, db, hall, read

ap = argparse.ArgumentParser()
ap.add_argument('slug')
ap.add_argument('moods', nargs='*')
ap.add_argument('--seconds', type=float, default=150)
ap.add_argument('--seed', type=int)
a = ap.parse_args()
STEP = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
V1, V2 = f'{LIB}/players1/VSCO-2-CE', f'{LIB}/players2/VSCO-2-CE'
if not os.path.exists(f'{LIB}/library.json'):
    raise SystemExit('run get_sounds.py first')


def true_pitch(x):
    """MIDI pitch of a recorded note, by autocorrelation."""
    s = x[:, 0][::4]
    r = R // 4
    i = int(np.argmax(np.abs(s) > 0.2 * np.abs(s).max())) + r // 5
    s = s[i:i + 8192] * np.hanning(len(s[i:i + 8192]))
    ac = np.fft.irfft(np.abs(np.fft.rfft(s, 2 * len(s))) ** 2)[:len(s)]
    d = ac[r // 1500:r // 25]
    top = [k for k in range(1, len(d) - 1) if d[k - 1] < d[k] >= d[k + 1] and d[k] > 0.85 * d.max()]
    return 69 + 12 * np.log2(r / (top[0] + r // 1500) / 440) if top else None


class Player:
    """One instrument: picks the nearest recorded note and bends it to the pitch asked for."""

    def __init__(self, pattern, named=True):
        self.takes = {}
        for f in sorted(glob.glob(pattern)):
            if named:
                n, o = re.search(r'_([A-G]#?)(\d)_', os.path.basename(f)).groups()
                midi = 12 * (int(o) + 2) + STEP[n[0]] + ('#' in n)  # the file names are an octave low
            else:
                midi = 21 + 2 * int(re.search(r'_(\d{3})\.wav', f).group(1))
            self.takes.setdefault(midi, []).append(f)
        self.cache, self.turn = {}, 0

    def take(self, midi):
        near = min(self.takes, key=lambda m: abs(m - midi))
        self.turn += 1
        f = self.takes[near][self.turn % len(self.takes[near])]
        if (f, midi) not in self.cache:
            x = read(f)
            heard = true_pitch(x)
            off = heard - near if heard and abs(heard - near) < 0.6 else 0
            i = max(0, int(np.argmax(np.abs(x).max(1) > 0.04 * np.abs(x).max())) - 200)
            x = x[i:]
            ratio = 2 ** ((midi - near - off) / 12)
            at = np.arange(0, len(x) - 1, ratio)
            x = np.stack([np.interp(at, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
            self.cache[(f, midi)] = (x / np.abs(x).max()).astype(np.float32)
        return self.cache[(f, midi)]

    def play(self, midi, sec, attack=0.01, release=0.3):
        """Notes longer than the recording are re-bowed, one take fading into the next."""
        need = int((sec + release) * R)
        out, pos, x = np.zeros((need, 2), np.float32), 0, self.take(midi)
        join = int(1.3 * R)
        while pos < need:
            use = x[:int(len(x) * 0.8)] if len(x) > 4 * R and pos + len(x) < need else x
            part = use[:need - pos].copy()
            if pos:
                part[:join] *= np.linspace(0, 1, len(part[:join]))[:, None] ** 0.5
            if pos + len(part) < need and len(part) > 2 * join:
                part[-join:] *= np.linspace(1, 0, join)[:, None] ** 0.5
            out[pos:pos + len(part)] += part
            if len(x) < 4 * R or pos + len(part) >= need:
                break
            pos += len(part) - join
            x = self.take(midi)
        k, q = max(1, int(attack * R)), max(1, int(release * R))
        out[:k] *= np.linspace(0, 1, k)[:len(out[:k]), None] ** 1.4
        out[-q:] *= np.linspace(1, 0, q)[-len(out[-q:]):, None] ** 1.4
        return out


cello = Player(f'{V2}/Strings/Cello Section/susvib/*_v1_*.wav')
short = Player(f'{V2}/Strings/Cello Section/spic/*_v1_*.wav')
short_loud = Player(f'{V2}/Strings/Cello Section/spic/*_v2_*.wav')
short.takes.pop(24 + 12, None), short_loud.takes.pop(24 + 12, None)
violin = Player(f'{V2}/Strings/Violin Section/susVib/*_v1.wav')
horn = Player(f'{V1}/Brass/F Horn/sus/*_v1_1.wav')
tuba = Player(f'{V1}/Brass/Tuba/sus/*_v1_*.wav')
piano = Player(f'{LIB}/players*/VSCO-2-CE/Keys/Upright Piano/*.wav', named=False)
drum = {k: read(f'{V2}/VSCO 1 Percussion/drums/bass/bdrum_{k}_1.wav') for k in ('mp', 'ff')}
drum = {k: v / np.abs(v).max() for k, v in drum.items()}


class Score:
    def __init__(self, sec, key):
        self.dry, self.key = np.zeros((int((sec + 8) * R), 2), np.float32), key

    def add(self, t, x, gain, pan=0.0):
        i = int(t * R)
        x = x[:max(0, len(self.dry) - i)]
        self.dry[i:i + len(x)] += x * db(gain) * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)], np.float32) * 1.41

    def note(self, who, t, midi, sec, gain, pan=0.0, **shape):
        self.add(t, who.play(midi + self.key, sec, **shape), gain, pan)


def dread(s, sec, rng):
    for t in np.arange(0, sec, 24):  # a floor that never resolves
        s.note(cello, t, 38, 25, -15, -0.2, attack=4, release=3)
        s.note(tuba, t, 38, 25, -20, 0.15, attack=5, release=3)
        s.note(cello, t + 12, 45, 12, -21, 0.25, attack=5, release=4)
    t = 3.0
    pairs = [(69, 70), (76, 77), (74, 75), (81, 82), (64, 65)]
    while t < sec - 9:  # two violins a half step apart: the ear waits for them to agree
        lo, hi = pairs[rng.integers(len(pairs))]
        n = 5 + 3 * rng.random()
        s.note(violin, t, lo, n, -23, -0.5, attack=n * 0.6, release=2)
        s.note(violin, t + 0.8, hi, n - 0.8, -25, 0.5, attack=n * 0.6, release=2)
        t += n + 2 + 4 * rng.random()
    t = 1.0
    while t < sec - 6:
        s.note(piano, t, 38, 5, -9, -0.1, release=2)
        s.note(piano, t, 26, 5, -11, -0.1, release=2)
        if rng.random() < 0.75:
            s.note(piano, t + 2.6 + rng.random(), int(rng.choice([77, 76, 81, 82, 74])), 4, -17, 0.35, release=2)
        t += 8 + 3 * rng.random()
    for t in np.arange(6, sec - 3, 4.6):
        s.add(t, drum['mp'], -17)
        s.add(t + 0.42, drum['mp'], -21)


def investigate(s, sec, rng):
    beat = 60 / (90 + 6 * rng.random())
    bar = 4 * beat
    chords = [(38, 'm'), (38, 'm'), (34, 'M'), (34, 'M'), (31, 'm'), (31, 'm'), (33, 'M'), (33, 'M')]
    shape = [0, 0, 7, 0, 'third', 0, 7, 12] if rng.random() < 0.5 else [0, 7, 0, 'third', 0, 7, 12, 7]
    tune = [(0, 81), (1.5, 77), (2.5, 76), (4, 74)] if rng.random() < 0.5 else [(0, 74), (1, 76), (1.5, 77), (4, 81)]
    for b in range(int(sec / bar)):
        t, (root, kind), part = b * bar, chords[b % 8], (b // 8) % 5
        third, low = (3 if kind == 'm' else 4), root + 12 if root + 12 < 48 else root
        for i, step in enumerate(shape):  # the engine: short bows that never stop
            n = low + (third + 12 if step == 'third' else step)
            hard = i in (0, 4)
            s.note(short_loud if hard else short, t + i * beat / 2 + 0.006 * rng.random(), n, 0.5, (-9 if hard else -14) - (3 if part == 0 else 0), 0.25 if i % 2 else -0.25, release=0.2)
        if b % 2 == 0:
            s.note(cello, t, low, 2 * bar, -20, 0, attack=0.6, release=0.8)
        if part in (1, 2, 3) and b % 4 == 0:
            for at, n in tune:
                fit = n if kind == 'm' or n != 76 else 77
                s.note(piano, t + at * beat, fit, 2.5, -13, 0.2, release=1.5)
        if part in (2, 3) and b % 2 == 0:
            s.note(violin, t, low + 24 + third, 2 * bar, -23, -0.45, attack=1.6, release=1.2)
            s.note(violin, t, low + 31, 2 * bar, -25, 0.45, attack=1.6, release=1.2)
        if part == 3:
            if b % 2 == 0:
                s.note(horn, t, low + 12, 2 * bar, -19, 0.1, attack=0.9, release=1)
            s.add(t, drum['mp'], -12)
            s.add(t + 2.5 * beat, drum['mp'], -18)
        if b % 8 == 0:
            s.note(piano, t, low - 12 if low - 12 >= 26 else low, 5, -9, -0.15, release=2)


def theory(s, sec, rng):
    beat = 60 / (62 + 6 * rng.random())
    bar = 4 * beat
    chords = [[38, 57, 64, 65, 69], [34, 57, 62, 65, 69], [31, 58, 62, 65, 69], [33, 57, 62, 64, 69]]
    for b in range(int(sec / (2 * bar))):
        t, c = 2 * b * bar, chords[b % 4]
        s.note(cello, t, c[0] + (12 if c[0] < 36 else 0), 2 * bar, -20, -0.2, attack=2.2, release=2)
        order = rng.permutation([1, 2, 3, 4])
        for i, k in enumerate(order):  # one piano, unsure of itself
            if rng.random() < 0.85:
                s.note(piano, t + (i * 2 + (0.5 if rng.random() < 0.25 else 0)) * beat, c[k] + 12, 4, -14 - 2 * rng.random(), 0.3 - 0.2 * i, release=2)
        if b % 2:
            s.note(violin, t, c[4] + 12, 2 * bar, -28, 0.4, attack=3, release=2.5)
            s.note(violin, t, c[2] + 12, 2 * bar, -29, -0.4, attack=3.5, release=2.5)


def reveal(s, sec, rng):
    beat = 60 / (68 + 4 * rng.random())
    bar = 4 * beat
    chords = [(38, 3), (34, 4), (41, 4), (36, 4)]
    top = [69, 70, 72, 72] if rng.random() < 0.5 else [74, 74, 69, 67]
    for b in range(int(sec / bar)):
        t, (root, third), grow = b * bar, chords[b % 4], min(1, (b % 16) / 10)
        low = root + 12 if root < 36 else root
        s.note(cello, t, low, bar, -17 + 4 * grow, -0.25, attack=0.5, release=0.9)
        s.note(cello, t, low + 7, bar, -21 + 4 * grow, 0.25, attack=0.6, release=0.9)
        s.note(violin, t, top[b % 4] + 12, bar, -24 + 6 * grow, 0.35, attack=0.8, release=1)
        s.note(violin, t, low + 24 + third, bar, -26 + 6 * grow, -0.4, attack=0.8, release=1)
        for i in range(4):
            s.note(piano, t + i * beat, low + 12 + [0, 7, 12 + third, 7][i], 2.5, -15 + 2 * grow, 0.15, release=1.2)
        if b % 16 >= 4:
            s.note(horn, t, low + 12, bar, -21 + 6 * grow, 0.1, attack=0.5, release=0.8)
            s.note(horn, t, low + 12 + third, bar, -23 + 6 * grow, -0.1, attack=0.5, release=0.8)
        if b % 16 >= 8:
            s.add(t, drum['ff' if b % 4 == 0 else 'mp'], -13)
            s.note(tuba, t, low, bar, -20, 0, attack=0.4, release=0.8)


MOODS = {'dread': (dread, 0.42), 'investigate': (investigate, 0.26), 'theory': (theory, 0.46), 'reveal': (reveal, 0.34)}
seed = a.seed if a.seed is not None else zlib.crc32(a.slug.encode())
os.makedirs(f'public/mystery/{a.slug}', exist_ok=True)
path = f'episodes/{a.slug}/sounds.json'
os.makedirs(f'episodes/{a.slug}', exist_ok=True)
sounds = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
key = int(np.random.default_rng(seed).integers(-2, 4))  # one key an episode, so tracks can follow each other
for mood in a.moods or MOODS:
    make, wet = MOODS[mood]
    s = Score(a.seconds, key)
    make(s, a.seconds, np.random.default_rng([seed, list(MOODS).index(mood)]))
    x = hall(s.dry, 3.4, wet)[:int((a.seconds + 5) * R)]
    q = int(4 * R)
    x[-q:] *= np.linspace(1, 0, q)[:, None] ** 1.5
    x = np.tanh(x / np.abs(x).max() * 1.3) * 0.72
    f = f'public/mystery/{a.slug}/music-{mood}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-af', 'highpass=f=32', '-c:a', 'pcm_s24le', f], input=x.astype(np.float32).tobytes(), check=True)
    sounds[f'music-{mood}'] = {'file': f, 'source': f'compose_music.py, seed {seed}', 'author': 'this channel, on VSCO 2 CE recordings', 'licence': 'own work, CC0 recordings'}
    print(f'{f}: {len(x) / R:.0f} s', flush=True)
json.dump(sounds, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
