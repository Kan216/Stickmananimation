# Mixes voice, music and sound effects into public/mystery/<slug>/mix.wav at YouTube's level.
#   python3 .claude/skills/burmese-mystery-video/scripts/mix_audio.py <slug>
#
# The voice leads. Music sits under it and dips further while someone speaks; effects land on
# their cue by their loudest moment, so an impact hits on the word and not after it.
import json, os, re, subprocess, sys
import numpy as np
from sound_kit import R, db, hall, lowpass, read

slug = sys.argv[1]
OUT = f'public/mystery/{slug}'
plan = json.load(open(f'{OUT}/mix.json', encoding='utf-8'))
sounds = json.load(open(f'episodes/{slug}/sounds.json', encoding='utf-8'))
n = int(plan['durationSec'] * R)
VOICE_LUFS, MUSIC_LUFS, DUCK_DB = -16, -27, -5


def lufs(path):
    log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1])


def smooth(x, sec):
    k = max(1, int(sec * 100))
    pad = np.pad(x, (k, k), mode='edge')
    return np.convolve(pad, np.ones(2 * k + 1) / (2 * k + 1), 'valid')


def fit(clip, need):
    """Cuts a sound to length, or loops it with a long crossfade so the join is not heard."""
    x = min(int(3 * R), len(clip) // 3)
    while x and len(clip) < need:
        k = np.linspace(0, 1, x, dtype=np.float32)[:, None]
        src = clip[:max(need, 2 * x)]
        clip = np.concatenate([clip[:-x], clip[-x:] * np.sqrt(1 - k) + src[:x] * np.sqrt(k), src[x:]])
    return clip[:need].copy()


voice, duck = np.zeros((n, 2), np.float32), np.ones(n, np.float32)
if plan.get('voice'):
    v = read(plan['voice'])[:n] * db(VOICE_LUFS - lufs(plan['voice']))
    voice[:len(v)] = v
    hop = R // 100
    frames = n // hop
    level = np.sqrt((voice[:frames * hop, 0].reshape(frames, hop) ** 2).mean(1))
    talk = smooth(smooth((level > 0.012).astype(np.float32), 0.25), 0.15)  # rises a little before the words
    duck = np.interp(np.arange(n) / hop, np.arange(frames), db(DUCK_DB * np.clip(talk * 1.4, 0, 1))).astype(np.float32)

music = np.zeros((n, 2), np.float32)
for m in plan['music']:
    f = sounds[m['role']]['file']
    clip = read(f)[int(m['offset'] * R):] * db(MUSIC_LUFS - lufs(f) + m['gain'])
    a, b = int(m['start'] * R), min(n, int((m['end'] + 0.8) * R))
    clip = fit(clip, b - a)
    fi, fo = min(len(clip) // 3, int(1.6 * R)), min(len(clip) // 3, int(1.8 * R))
    clip[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)[:, None] ** 1.5
    clip[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)[:, None] ** 1.5
    music[a:a + len(clip)] += clip
music *= duck[:, None]
for h in plan.get('hushes', []):
    a, b = int(h['from'] * R), int(h['to'] * R)
    curve = np.full(b - a, 0.03, np.float32)
    k = min(len(curve), int(0.35 * R))
    curve[:k] = np.linspace(1, 0.03, k)
    music[a:b] *= curve[:, None]

fx = np.zeros((n, 2), np.float32)
cache = {}
for c in plan['cues']:
    s = sounds[c['role']]
    if c['role'] not in cache:
        clip = read(s['file'], s.get('rate', 1))
        if s.get('lowpass'):  # under water, behind a wall, far away
            clip = lowpass(clip, s['lowpass'])
        if s.get('hall'):  # seconds of ring: a bell in a pagoda, a hit in the dark
            clip = hall(clip, s['hall'], s.get('wet', 0.35))
        # A place is set by how loud it is overall, 16 dB under the voice; an effect by its peak.
        level = np.sqrt((clip ** 2).mean()) / db(-32) if s.get('bed') else np.abs(clip).max() / db(-9)
        cache[c['role']] = clip / max(1e-6, level)
    clip = cache[c['role']] * db(s.get('gain', 0) + c['gain'])
    if s.get('bed'):  # places (wind, water) start softly at the cue and last as long as the shot
        lead = 0
        clip = fit(clip, max(1, int((c['until'] - c['at'] + 0.5) * R)))
        k = min(len(clip) // 3, R)
        clip[:k] *= np.linspace(0, 1, k, dtype=np.float32)[:, None]
        clip[-k:] *= np.linspace(1, 0, k, dtype=np.float32)[:, None]
    else:
        lead = int(s['sync'] / s.get('rate', 1) * R) if s.get('sync') is not None else int(np.abs(clip[:int(1.5 * R)]).max(1).argmax())
    a = int(c['at'] * R) - lead
    cut = max(0, -a)
    a = max(0, a)
    part = clip[cut:cut + max(0, n - a)]
    fx[a:a + len(part)] += part

mix = voice + music + fx
tmp = f'{OUT}/mix-raw.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', tmp], input=mix.astype(np.float32).tobytes(), check=True)
target = 'loudnorm=I=-14:TP=-2.2:LRA=14'  # AAC adds up to 1 dB to the peaks
log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', tmp, '-af', f'{target}:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
q = json.loads(log[log.rindex('{'):log.rindex('}') + 1])
second = f'{target}:measured_I={q["input_i"]}:measured_TP={q["input_tp"]}:measured_LRA={q["input_lra"]}:measured_thresh={q["input_thresh"]}:offset={q["target_offset"]}:linear=true'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', second, '-ar', str(R), '-c:a', 'pcm_s24le', f'{OUT}/mix.wav'], check=True)
os.remove(tmp)
gap = 20 * np.log10((np.sqrt((voice ** 2).mean()) + 1e-9) / (np.sqrt((music ** 2).mean()) + 1e-9)) if plan.get('voice') else None
print(f'{OUT}/mix.wav: {n / R:.1f} s, {lufs(f"{OUT}/mix.wav"):.1f} LUFS, {len(plan["cues"])} effects, {len(plan["music"])} music cues' + (f', voice {gap:.0f} dB over music' if gap else ', no voice'))
