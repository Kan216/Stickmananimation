# Checks the long-form storyboard before rendering. Run from the repo root:
#   python3 examples/burmese-internet/lint_storyboard.py
import json, re, subprocess, sys

SB = json.load(open('public/projects/burmese-internet/storyboard.json', encoding='utf-8'))
ERRORS, WARN = [], []
props_src = open('src/remotion/shapes/Props.tsx', encoding='utf-8').read()
KINDS = set(re.findall(r'^  ([a-z]+): \(', props_src, re.M)) | {'waves', 'crowd'}
_grounded_block = props_src[props_src.index('export const GROUNDED'):]
GROUNDED = set(re.findall(r'([a-z]+): \d+', _grounded_block[:_grounded_block.index('};')]))
POSES = {'stand', 'walk', 'point', 'think', 'wave', 'sad', 'happy', 'sit'}
CAMS = {'static', 'push-in', 'pull-out', 'pan-left', 'pan-right'}
BGS = {'street', 'room', 'sky', 'sunset', 'night', 'plain'}

scenes = SB['scenes']
prev_end = 0.0
for i, s in enumerate(scenes):
    d = s['end'] - s['start']
    if abs(s['start'] - prev_end) > 0.02:
        ERRORS.append(f"{s['id']}: starts at {s['start']} but the previous scene ends at {prev_end}")
    prev_end = s['end']
    if d < 1.5:
        ERRORS.append(f"{s['id']}: only {d:.1f}s long")
    if d > 9.0:
        WARN.append(f"{s['id']}: {d:.1f}s long")
    if s['background'] not in BGS:
        ERRORS.append(f"{s['id']}: unknown background {s['background']}")
    if s['camera']['move'] not in CAMS:
        ERRORS.append(f"{s['id']}: unknown camera {s['camera']['move']}")
    for c in s['characters']:
        if c['pose'] not in POSES:
            ERRORS.append(f"{s['id']}: unknown pose {c['pose']}")
    for p in s['props']:
        if p['kind'] not in KINDS:
            ERRORS.append(f"{s['id']}: unknown prop kind {p['kind']}")
        if p['kind'] not in GROUNDED and p['y'] > 0.6:
            WARN.append(f"{s['id']}: floating {p['kind']} at y={p['y']} sits low")
        if 'at' in p:
            if not (0 <= p['at'] < d):
                ERRORS.append(f"{s['id']}: {p['kind']} pops in at {p['at']}s, outside the scene")
            if p.get('cue') and p['cue'] not in s['narration']:
                ERRORS.append(f"{s['id']}: cue {p['cue']!r} is not in the narration")

# camera and background runs
run = 1
for a, b in zip(scenes, scenes[1:]):
    run = run + 1 if a['camera']['move'] == b['camera']['move'] else 1
    if run > 2:
        WARN.append(f"{b['id']}: {run} scenes in a row with camera {b['camera']['move']}")
run = 1
for a, b in zip(scenes, scenes[1:]):
    run = run + 1 if a['background'] == b['background'] else 1
    if run > 3:
        WARN.append(f"{b['id']}: {run} scenes on the {b['background']} background in a row")

# captions match scenes
if len(SB['segments']) != len(scenes):
    ERRORS.append(f"{len(SB['segments'])} captions for {len(scenes)} scenes")

# duration matches the audio
audio = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                              'public/' + SB['audioSrc']], capture_output=True, text=True).stdout)
if abs(audio - SB['durationSec']) > 0.5:
    ERRORS.append(f"storyboard length {SB['durationSec']}s differs from the audio {audio:.2f}s")

props_total = sum(len(s['props']) for s in scenes)
cued = sum(1 for s in scenes for p in s['props'] if 'at' in p)
print(f"scenes: {len(scenes)}  captions: {len(SB['segments'])}  duration: {SB['durationSec']}s  props: {props_total} ({cued} cued to a word)")
for w in WARN:
    print('warning:', w)
for e in ERRORS:
    print('ERROR:', e)
print('OK: all checks pass' if not ERRORS else f'{len(ERRORS)} errors')
sys.exit(1 if ERRORS else 0)
