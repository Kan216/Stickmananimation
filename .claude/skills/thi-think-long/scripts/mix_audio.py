# Mixes voice, music and sound effects into public/mystery/<slug>/mix.wav at YouTube's level.
#   python3 .claude/skills/thi-think-long/scripts/mix_audio.py <slug>
#   ... <slug> --voice     only the narrator, at the pitch and speed of the film: narration.mp3 to send to the user
#
# The voice leads. Music sits under it and dips further while someone speaks; effects land on
# their cue by their loudest moment, so an impact hits on the word and not after it.
import json, os, re, subprocess, sys
import numpy as np
from sound_kit import R, db, hall, lowpass, read

slug = sys.argv[1]
OUT = f'public/mystery/{slug}'
sounds = json.load(open(f'episodes/{slug}/sounds.json', encoding='utf-8'))
VOICE_LUFS, MUSIC_LUFS, DUCK_DB = -16, -27, -5
# Optional "_mix" in sounds.json: {"fx": decibels for the effects, "voicePitch": semitones for the
# narrator, "voiceSpeed": 0.9 for slower}. After changing the speed run build_episode.py first: it
# re-times every shot. "fx" leaves the beds alone: louder water or wind would hide the words.
taste = sounds.get('_mix', {})


def lufs(path):
    log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1])


def narrator(path, semitones, speed):
    """The narrator a little higher or slower, in one pass from the recording, with the same mouth and throat."""
    import parselmouth  # pip install praat-parselmouth
    from parselmouth.praat import call
    out = f'{OUT}/voice-mixed.wav'
    s = parselmouth.Sound(path)
    job = call(s, 'To Manipulation', 0.01, 55, 300)
    tier = call(job, 'Extract pitch tier')
    call(tier, 'Multiply frequencies', s.xmin, s.xmax, 2 ** (semitones / 12))
    call([tier, job], 'Replace pitch tier')
    if speed != 1:
        pace = call('Create DurationTier', 'pace', s.xmin, s.xmax)
        call(pace, 'Add point', (s.xmin + s.xmax) / 2, 1 / speed)
        call([pace, job], 'Replace duration tier')
    call(job, 'Get resynthesis (overlap-add)').save(out, 'WAV_24')
    return out


if '--voice' in sys.argv:
    said = narrator(json.load(open(f'{OUT}/timings.json', encoding='utf-8'))['voice'], taste.get('voicePitch', 0), taste.get('voiceSpeed', 1))
    os.makedirs(f'out/mystery/{slug}', exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', said, '-af', f'volume={VOICE_LUFS - lufs(said):.2f}dB', '-b:a', '160k', f'out/mystery/{slug}/narration.mp3'], check=True)
    raise SystemExit(f'out/mystery/{slug}/narration.mp3')

plan = json.load(open(f'{OUT}/mix.json', encoding='utf-8'))
n = int(plan['durationSec'] * R)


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
    pitch, speed = taste.get('voicePitch', 0), plan.get('voiceSpeed', 1)
    said = narrator(plan['voice'], pitch, speed) if pitch or speed != 1 else plan['voice']
    v = read(said)[:n] * db(VOICE_LUFS - lufs(said))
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
    clip = cache[c['role']] * db(s.get('gain', 0) + c['gain'] + (0 if s.get('bed') else taste.get('fx', 0)))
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
if plan.get('voice'):  # places where an effect could hide the words, judged on the range that carries speech
    def loud(x):
        mono = x.mean(1)[:n // R * R].reshape(-1, R)
        band = np.abs(np.fft.rfft(mono, axis=1))[:, 400:4000]
        return 10 * np.log10((band ** 2).sum(1) + 1e-9)
    lv, lf = loud(voice), loud(fx)
    speaking = lv > np.median(lv) - 10
    margin = (lv - lf)[speaking]
    hidden = [f'{i}s' for i in np.where(speaking & (lv - lf < 6))[0]]


def master(x, out, target=-14.0):
    """One steady gain for the whole film, and a limiter for the sharpest peaks. ffmpeg's loudnorm rides the
    volume here instead: about one effect in ten then came out quieter after all effects were raised."""
    raw = out + '.raw.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', raw], input=x.astype(np.float32).tobytes(), check=True)
    gain = target - lufs(raw)
    for _ in range(3):  # the limiter takes a little loudness away: give it back
        # AAC adds up to 1 dB to the peaks, so stop at -2.2
        chain = f'volume={gain:.2f}dB,aresample={R * 4},alimiter=limit={db(-2.3):.4f}:attack=3:release=80:level=0:latency=1,aresample={R}'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', chain, '-c:a', 'pcm_s24le', out], check=True)
        got = lufs(out)
        if abs(got - target) < 0.15:
            break
        gain += target - got
    os.remove(raw)
    return gain


gain = master(mix, f'{OUT}/mix.wav')
gap = 20 * np.log10((np.sqrt((voice ** 2).mean()) + 1e-9) / (np.sqrt((music ** 2).mean()) + 1e-9)) if plan.get('voice') else None
print(f'{OUT}/mix.wav: {n / R:.1f} s, {lufs(f"{OUT}/mix.wav"):.1f} LUFS, {len(plan["cues"])} effects, {len(plan["music"])} music cues' + (f', voice {gap:.0f} dB over music' if gap else ', no voice') + f', raised {gain:.1f} dB')
if plan.get('voice'):
    print(f'words over effects: usually {np.median(margin):.0f} dB, tightest {margin.min():.0f} dB; under 6 dB at', ' '.join(hidden) or 'no point')
