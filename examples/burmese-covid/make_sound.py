#!/usr/bin/env python3
"""Make the sound effects and background music for the explainer, from scratch.

Everything here is synthesised in code (numpy), so there is no third-party audio and nothing
to license. Writes:
  public/sfx/pop.wav     pop-up sound for a prop springing in
  public/sfx/whoosh.wav  swipe sound for a camera pan or a new scene
  public/sfx/bgm.mp3     soft lo-fi background music for the whole video (needs ffmpeg)

Run from the repo root: python3 examples/burmese-covid/make_sound.py
Change DURATION_SEC if the narration length changes (it must match storyboard durationSec).
"""
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 44100
DURATION_SEC = 205.6
TEMPO = 84.0                      # beats per minute
OUT = Path("public/sfx")
OUT.mkdir(parents=True, exist_ok=True)


def write_wav(path, x, sr=SR):
    """x: float array, mono (n,) or stereo (n, 2), values in -1..1."""
    x = np.clip(x, -1.0, 1.0)
    if x.ndim == 1:
        x = x[:, None]
    pcm = (x * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(x.shape[1])
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def pop():
    """A rising 'bloop' (380 -> 980 Hz in 0.14 s) with a tiny click at the start."""
    dur = 0.32
    t = np.arange(int(SR * dur)) / SR
    f = 380.0 * (980.0 / 380.0) ** np.clip(t / 0.14, 0.0, 1.0)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14.0) * np.clip(t / 0.004, 0.0, 1.0)
    rng = np.random.default_rng(1)
    click = rng.uniform(-1.0, 1.0, t.size) * np.exp(-t * 600.0) * 0.5
    x = (tone + click) * 0.8
    return x / np.max(np.abs(x)) * 0.7


def whoosh(dur=0.9, seed=2):
    """Filtered noise that sweeps upward in pitch and swells then fades; panned left to right."""
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.uniform(-1.0, 1.0, n)
    # one-pole low-pass with a rising cutoff (300 Hz -> 4 kHz), minus a fixed low-pass at 200 Hz
    # leaves a band that climbs in pitch, like a swipe
    fc = 300.0 * (4000.0 / 300.0) ** (t / dur)
    a_fixed = 1.0 - np.exp(-2 * np.pi * 200.0 / SR)
    sweep = np.zeros(n)
    fixed = np.zeros(n)
    prev_s = prev_f = 0.0
    for i in range(n):
        a = 1.0 - np.exp(-2 * np.pi * fc[i] / SR)
        prev_s = prev_s + a * (noise[i] - prev_s)
        prev_f = prev_f + a_fixed * (noise[i] - prev_f)
        sweep[i] = prev_s
        fixed[i] = prev_f
    band = sweep - fixed
    env = np.sin(np.pi * t / dur) ** 1.6
    x = band * env
    x = x / np.max(np.abs(x)) * 0.6
    pan = t / dur
    left = x * np.cos(pan * np.pi / 2)
    right = x * np.sin(pan * np.pi / 2)
    return np.stack([left, right], axis=1)


def _tone(f, t, harmonics):
    return sum(a * np.sin(2 * np.pi * f * k * t) for k, a in harmonics)


def background_music(duration=DURATION_SEC, seed=3):
    """Soft lo-fi bed: a four-chord loop (Am F C G), a warm pad, plucked arpeggio, a light kick and hat."""
    rng = np.random.default_rng(seed)
    n = int(duration * SR)
    left = np.zeros(n)
    right = np.zeros(n)

    beat = 60.0 / TEMPO
    eighth = beat / 2
    chord_len = 8 * beat  # two bars
    # pad voicings (roughly C4-B4 register) and the notes the arpeggio picks from
    chords = [
        ("Am", [220.00, 261.63, 329.63], [440.00, 523.25, 659.25]),
        ("F",  [174.61, 220.00, 261.63], [349.23, 440.00, 523.25]),
        ("C",  [261.63, 329.63, 392.00], [523.25, 659.25, 783.99]),
        ("G",  [196.00, 246.94, 293.66], [392.00, 493.88, 587.33]),
    ]
    pattern = [0, 2, 1, 2, 0, 1, 2, 1]

    # pad: each chord sounds for its length with a slow attack and a fade at the end
    k = 0
    start = 0.0
    while start < duration:
        _, pad_notes, _ = chords[k % len(chords)]
        m = min(int(chord_len * SR), n - int(start * SR))
        t = np.arange(m) / SR
        env = np.minimum(t / 1.0, 1.0) * np.clip((chord_len - t) / 1.5, 0.0, 1.0)
        seg = np.zeros(m)
        for f in pad_notes:
            seg += _tone(f, t, [(1, 1.0), (2, 0.35)]) * 0.07
            seg += _tone(f * 1.003, t, [(1, 0.6)]) * 0.04   # slight detune for width
        seg *= env
        i0 = int(start * SR)
        left[i0:i0 + m] += seg
        right[i0:i0 + m] += seg
        start += chord_len
        k += 1

    # plucked arpeggio on eighth notes, alternating left and right
    step = 0
    t_eighth = 0.0
    while t_eighth < duration:
        _, _, pluck_notes = chords[(int(t_eighth / chord_len)) % len(chords)]
        f = pluck_notes[pattern[step % len(pattern)] % len(pluck_notes)]
        m = min(int(1.4 * SR), n - int(t_eighth * SR))
        if m > 0:
            t = np.arange(m) / SR
            y = _tone(f, t, [(1, 1.0), (2, 0.3), (3, 0.08)]) * np.exp(-t * 4.5) * 0.12
            pan = 0.3 if step % 2 == 0 else 0.7
            i0 = int(t_eighth * SR)
            left[i0:i0 + m] += y * np.cos(pan * np.pi / 2)
            right[i0:i0 + m] += y * np.sin(pan * np.pi / 2)
        step += 1
        t_eighth += eighth

    # light kick on beats 1 and 3 of each bar, and a quiet hat on the off-beats
    t_beat = 0.0
    b = 0
    while t_beat < duration:
        i0 = int(t_beat * SR)
        if b % 2 == 0:
            m = min(int(0.45 * SR), n - i0)
            t = np.arange(m) / SR
            f = 110.0 * np.exp(-t * 18.0) + 42.0
            y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.0) * 0.35
            left[i0:i0 + m] += y
            right[i0:i0 + m] += y
        t_beat += beat
        b += 1

    t_hat = eighth
    h = 0
    while t_hat < duration:
        i0 = int(t_hat * SR)
        m = min(int(0.08 * SR), n - i0)
        if m > 0:
            t = np.arange(m) / SR
            noise = rng.uniform(-1.0, 1.0, m)
            hp = np.diff(noise, prepend=0.0)
            y = hp * np.exp(-t * 60.0) * 0.05
            pan = 0.5 + 0.2 * np.sin(h)
            left[i0:i0 + m] += y * np.cos(pan * np.pi / 2)
            right[i0:i0 + m] += y * np.sin(pan * np.pi / 2)
        t_hat += 2 * eighth
        h += 1

    x = np.stack([left, right], axis=1)
    # fade in over 2 s and out over the last 4 s, then scale to a peak of 0.5
    t = np.arange(n) / SR
    fade = np.clip(t / 2.0, 0.0, 1.0) * np.clip((duration - t) / 4.0, 0.0, 1.0)
    x = x * fade[:, None]
    return x / np.max(np.abs(x)) * 0.5


def main():
    # long-form bed for any length:  python3 examples/burmese-covid/make_sound.py --bgm OUT.mp3 SECONDS
    if "--bgm" in sys.argv:
        i = sys.argv.index("--bgm")
        out_path, seconds = Path(sys.argv[i + 1]), float(sys.argv[i + 2])
        out_path.parent.mkdir(parents=True, exist_ok=True)
        bgm_wav = Path(tempfile.mkdtemp()) / "bgm.wav"
        write_wav(bgm_wav, background_music(duration=seconds))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(bgm_wav),
                        "-codec:a", "libmp3lame", "-b:a", "128k", str(out_path)], check=True)
        print("wrote", out_path, f"{seconds:.2f}s")
        return
    write_wav(OUT / "pop.wav", pop())
    write_wav(OUT / "whoosh.wav", whoosh())
    bgm_wav = Path(tempfile.mkdtemp()) / "bgm.wav"
    write_wav(bgm_wav, background_music())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(bgm_wav),
                    "-codec:a", "libmp3lame", "-b:a", "128k", str(OUT / "bgm.mp3")], check=True)
    print("wrote", OUT / "pop.wav", OUT / "whoosh.wav", OUT / "bgm.mp3")


if __name__ == "__main__":
    main()
