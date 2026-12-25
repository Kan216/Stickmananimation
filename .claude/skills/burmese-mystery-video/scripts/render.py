# Renders a built episode and joins it with its sound.
#   python3 .claude/skills/burmese-mystery-video/scripts/render.py <slug> [--draft] [--thumb] [--jobs-only]
#
# Each shot is drawn to its own file in out/mystery/<slug>/shots/ and kept, so changing one
# shot redraws one shot, and changing only the sound redraws nothing. Every shot is checked
# for spoiled frames and drawn again if one is found. --draft is half size.
import hashlib, json, os, subprocess, sys, time
import numpy as np

slug = sys.argv[1]
draft = '--draft' in sys.argv
OUT = f'out/mystery/{slug}'
here = os.path.dirname(os.path.abspath(__file__))
os.makedirs(f'{OUT}/shots', exist_ok=True)


def run_node(jobs):
    path = f'{OUT}/jobs.json'
    json.dump(jobs, open(path, 'w'))
    subprocess.run(['node', f'{here}/render_shots.mjs', path], check=True)


if '--thumb' in sys.argv:
    run_node({'slug': slug, 'scale': 1, 'crf': 17, 'shots': [], 'thumb': f'{OUT}/thumbnail.png'})
    print(f'{os.path.getsize(f"{OUT}/thumbnail.png") / 1e6:.2f} MB (YouTube allows 2)')
    raise SystemExit

ep = json.load(open(f'public/mystery/{slug}/episode.json', encoding='utf-8'))
fps = ep['fps']


def digest(*parts):
    h = hashlib.sha1()
    for p in parts:
        h.update(p if isinstance(p, bytes) else json.dumps(p, sort_keys=True).encode())
    return h.hexdigest()[:10]


code = b''.join(open(os.path.join(d, f), 'rb').read() for top in ('src/mystery', 'public/mystery-kit') for d, _, fs in sorted(os.walk(top)) for f in sorted(fs))


def files_in(node):
    if isinstance(node, dict):
        for k, v in node.items():
            if k in ('src', 'front', 'scan') and isinstance(v, str):
                yield v
            else:
                yield from files_in(v)
    elif isinstance(node, list):
        for n in node:
            yield from files_in(n)


shots = []
for i, s in enumerate(ep['shots']):
    a, b = round(s['start'] * fps), round(s['end'] * fps) - 1
    after = ep['shots'][i + 1].get('in') if i + 1 < len(ep['shots']) else None
    media = [os.path.getmtime(f'public/{f}') for f in files_in(s)]
    subs = ep['captions'] if ep.get('burnCaptions') else None
    key = digest(code, {k: v for k, v in s.items() if k not in ('start', 'end')}, [a, b, after, media, subs, draft])
    shots.append({'id': s['id'], 'from': a, 'to': b, 'world': s['type'] == 'world', 'file': os.path.abspath(f'{OUT}/shots/{s["id"]}-{key}.raw.mp4'), 'done': os.path.abspath(f'{OUT}/shots/{s["id"]}-{key}.mp4')})


def frames_of(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', 'scale=96:54,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 54, 96).astype(np.float32)


def grain(s):
    # Film grain also hides the banding that dark gradients get on YouTube. It is added here
    # because drawing it in the browser doubles the time per frame.
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s['file'], '-vf', 'noise=c0s=6:c0f=t+u', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24' if draft else '18',
                    '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', '60', '-video_track_timescale', '30000', s['done'] + '.part.mp4'], check=True)
    os.replace(s['done'] + '.part.mp4', s['done'])
    os.remove(s['file'])


def fault(s):
    """A spoiled frame differs from both neighbours while the neighbours agree with each other."""
    f = frames_of(s['file'])
    want = s['to'] - s['from'] + 1
    if len(f) != want:
        return f'{len(f)} frames instead of {want}'
    if len(f) > 2:
        near = np.minimum(np.abs(f[1:-1] - f[:-2]).mean((1, 2)), np.abs(f[1:-1] - f[2:]).mean((1, 2)))
        apart = np.abs(f[2:] - f[:-2]).mean((1, 2))
        bad = np.where((near > 3.5) & (near > 2.2 * apart + 1))[0]
        if len(bad):
            i = int(bad[0]) + 1
            os.makedirs(f'{OUT}/faults', exist_ok=True)  # before, bad, after: to see what went wrong
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s['file'], '-vf', f"select='between(n,{i - 1},{i + 1})',scale=640:-1,tile=3x1", '-frames:v', '1', f'{OUT}/faults/{s["id"]}-{i}.jpg'])
            return f'spoiled frame {i + s["from"]} ({len(bad)} in this shot)'
    return None


t0 = time.time()
todo = [s for s in shots if not os.path.exists(s['done'])]
print(f'{len(shots)} shots, {len(shots) - len(todo)} already drawn, {len(todo)} to draw', flush=True)
tries = {}
while todo:
    batch, todo = todo[:6], todo[6:]  # small groups, so a render that is stopped keeps most of its work
    run_node({'slug': slug, 'scale': 0.5 if draft else 1, 'crf': 20 if draft else 12, 'shots': batch})
    for s in batch:
        why = fault(s)
        if not why:
            grain(s)
            continue
        os.remove(s['file'])
        tries[s['id']] = tries.get(s['id'], 0) + 1
        print(f'{s["id"]}: {why}, drawing it again', flush=True)
        if tries[s['id']] > 3:
            raise SystemExit(f'{s["id"]} keeps failing')
        todo.append(s)
if '--jobs-only' in sys.argv:
    raise SystemExit
listing = f'{OUT}/shots.txt'
open(listing, 'w').write(''.join(f"file '{s['done']}'\n" for s in shots))
final = f'{OUT}/{slug}{"-draft" if draft else ""}.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listing, '-i', f'public/mystery/{slug}/mix.wav', '-map', '0:v', '-map', '1:a',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', final], check=True)
info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'format=duration,size:stream=codec_name,width,height,nb_read_packets', '-of', 'json', final], capture_output=True, text=True).stdout)
v = info['streams'][0]
want = shots[-1]['to'] + 1
print(f'{final}: {v["width"]}x{v["height"]} {v["codec_name"]}, {v["nb_read_packets"]} frames (plan {want}), {float(info["format"]["duration"]):.2f} s, {int(info["format"]["size"]) / 1e6:.0f} MB, {time.time() - t0:.0f} s to make')
if int(v['nb_read_packets']) != want:
    raise SystemExit('frame count does not match the plan')
