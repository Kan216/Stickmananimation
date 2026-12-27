# Checks a finished film and makes the small copy to send to the user.
#   python3 .claude/skills/thi-think-long/scripts/check.py <slug>
#
# Writes out/mystery/<slug>/<slug>-small.mp4 (about 9 MB a minute) and check/sheet1.jpg ... with one
# picture from every shot. Look at every sheet: the numbers cannot see words on top of each other.
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw

slug = sys.argv[1]
out, public = f'out/mystery/{slug}', f'public/mystery/{slug}'
film, small, sheets = f'{out}/{slug}.mp4', f'{out}/{slug}-small.mp4', f'{out}/check'
ep, mix = (json.load(open(f'{public}/{f}.json', encoding='utf-8')) for f in ('episode', 'mix'))
shots, fps = ep['shots'], ep['fps']
os.makedirs(sheets, exist_ok=True)
bad = []


def run(*cmd):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *cmd], capture_output=True, text=True, check=True).stderr


def picture(s):
    at = s['start'] + (s['end'] - s['start']) * 0.72
    run('-ss', f'{at:.3f}', '-i', film, '-frames:v', '1', '-vf', 'scale=640:-1', f'{sheets}/{s["id"]}.jpg')


def copy():
    run('-i', film, '-vf', 'hqdn3d=3:2:6:4', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-maxrate', '1800k', '-bufsize', '3600k',
        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', small)
    return run('-i', small, '-an', '-vf', 'scale=320:-1,blackdetect=d=0.25:pix_th=0.03,freezedetect=n=-62dB:d=1.5', '-f', 'null', '-')


def sound(path):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)


with ThreadPoolExecutor(1) as slow:
    copying = slow.submit(copy)
    frames, seconds = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets,duration', '-of', 'csv=p=0', film],
                                     capture_output=True, text=True, check=True).stdout.strip().split(',')[::-1]
    want = round(shots[-1]['end'] * fps)
    print(f'length       {float(seconds):.1f} s, {frames} frames, {want} in the plan')
    if int(frames) != want:
        bad.append('the length does not match the plan')

    level = run('-i', film, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-')
    loud, peak = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', level)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', level)[-1])
    print(f'loudness     {loud} LUFS (wanted -14), peak {peak} dB (under -1)')
    if abs(loud + 14) > 1 or peak > -1:
        bad.append('the loudness is off; run mix_audio.py, then render.py again')

    if mix.get('voice'):
        said = f'{public}/voice-mixed.wav' if os.path.exists(f'{public}/voice-mixed.wav') else mix['voice']
        voice, whole, R = sound(said), sound(film), 16000
        late = []
        for part in (0.02, 0.25, 0.5, 0.75, 0.93):
            i = int(len(voice) * part)
            late.append(max(range(-3200, 3201, 16), key=lambda k: float(np.dot(voice[i:i + 4 * R], whole[i + k:i + k + 4 * R])) if i + k >= 0 else -1e9) / 16)
        print('voice        off by', ', '.join(f'{x:.0f}' for x in late), 'ms at five places')
        if max(map(abs, late)) > 40:
            bad.append('the voice is out of time with the picture')

    with ThreadPoolExecutor(2) as pool:
        list(pool.map(picture, shots))
    for n in range(0, len(shots), 18):
        sheet = Image.new('RGB', (1920, 6 * 376))
        for k, s in enumerate(shots[n:n + 18]):
            x, y = k % 3 * 640, k // 3 * 376
            sheet.paste(Image.open(f'{sheets}/{s["id"]}.jpg'), (x, y + 16))
            ImageDraw.Draw(sheet).text((x + 4, y + 2), f'{s["id"]}  {s["start"]:.1f} s', fill='white')
        sheet.save(f'{sheets}/sheet{n // 18 + 1}.jpg', quality=85)
    print(f'pictures     {len(shots)} shots on {(len(shots) + 17) // 18} sheets in {sheets}/')

    faults = copying.result()
    for start, kind in [(float(x), 'black') for x in re.findall(r'black_start:([\d.]+)', faults)] + [(float(x), 'still') for x in re.findall(r'freeze_start: ([\d.]+)', faults)]:
        s = next((s for s in shots if s['start'] <= start < s['end']), shots[-1])
        print(f'{kind}        at {start:.1f} s in {s["id"]} ({s["type"]}): look at it; a slow map or board can be fine')
print(f'small copy   {small}, {os.path.getsize(small) / 1e6:.0f} MB')
print('\n'.join(f'PROBLEM: {b}' for b in bad) or 'no problems in the numbers; now look at the sheets')
sys.exit(bool(bad))
