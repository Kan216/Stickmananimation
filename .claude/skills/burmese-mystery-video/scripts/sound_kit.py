# Shared audio helpers for the sound scripts.
import subprocess
import numpy as np

R = 48000
LIB = '.cache/mystery-sounds'


def read(path, rate=1.0):
    """Stereo float audio at 48 kHz. `rate` under 1 plays slower and lower, like a slowed tape."""
    pitch = ['-af', f'aresample={R},asetrate={int(R * rate)},aresample={R}'] if rate != 1 else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, *pitch, '-ac', '2', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def db(x):
    return 10 ** (x / 20)


def hall(x, seconds=3.0, wet=0.3, dark=3800):
    """Adds the ring of a large room: early quiet, then a dense tail that loses its highs first."""
    n = int(seconds * R)
    rng = np.random.default_rng(7)
    t = np.arange(n) / R
    ir = rng.normal(size=(n, 2)) * np.exp(-6.9 * t / seconds)[:, None]
    f = np.fft.rfftfreq(n, 1 / R)
    ir = np.fft.irfft(np.fft.rfft(ir, axis=0) * (1 / (1 + (f / dark) ** 2) * (f / (f + 130)))[:, None], n, axis=0)
    ir *= np.clip(t / 0.03, 0, 1)[:, None]
    ir = np.concatenate([np.zeros((int(0.018 * R), 2)), ir])
    ir /= np.sqrt((ir ** 2).sum(0)).max()
    size = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    tail = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)[:len(x) + len(ir)]
    out = tail * wet
    out[:len(x)] += x * (1 - wet * 0.5)
    return out.astype(np.float32)


def lowpass(x, hz):
    f = np.fft.rfftfreq(len(x), 1 / R)
    return np.fft.irfft(np.fft.rfft(x, axis=0) / np.sqrt(1 + (f / hz) ** 6)[:, None], len(x), axis=0).astype(np.float32)
