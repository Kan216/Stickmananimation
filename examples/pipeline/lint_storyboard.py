# Checks the long-form storyboard before rendering. Run from the repo root:
#   python3 examples/<PROJECT>/lint_storyboard.py
import json, os, re, subprocess, sys

PROJECT = os.environ.get('PROJECT', 'burmese-animals')

SB = json.load(open(f'public/projects/{PROJECT}/storyboard.json', encoding='utf-8'))
ERRORS, WARN = [], []
props_src = open('src/remotion/shapes/Props.tsx', encoding='utf-8').read()
KINDS = set(re.findall(r'^  ([a-z]+): \(', props_src, re.M)) | {'waves', 'crowd', 'label', 'card', 'beam', 'bubble', 'passcar', 'passbike', 'passpigeon', 'passwalker'}
CALLOUTS = {'label', 'card', 'bubble'}   # text pinned to a cued word; the text must be a word from that narration
TRANSITIONS = {'cut', 'fade', 'black', 'flash', 'slide-left', 'slide-up'}
_grounded_block = props_src[props_src.index('export const GROUNDED'):]
GROUNDED = set(re.findall(r'([a-z]+): \d+', _grounded_block[:_grounded_block.index('};')]))
POSES = {'stand', 'walk', 'point', 'think', 'wave', 'sad', 'happy', 'sit', 'phone', 'type', 'carry', 'read', 'hold', 'lie', 'sleep', 'wide', 'glance', 'stretch'}
CAMS = {'static', 'push-in', 'pull-out', 'pan-left', 'pan-right'}
BGS = {'street', 'room', 'sky', 'sunset', 'night', 'plain', 'snow', 'hall', 'studio', 'bedroom', 'kitchen', 'nightroom', 'office', 'hospital', 'factory', 'farm', 'classroom', 'sea', 'underwater', 'habitat', 'mars', 'colony', 'space', 'ruins', 'camp', 'oldtown', 'warzone', 'market', 'teashop', 'village', 'powerplant'}

scenes = SB['scenes']
prev_end = scenes[0]['start'] if scenes else 0.0  # narration may start a few hundredths in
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
    if s.get('transitionIn') not in TRANSITIONS:
        ERRORS.append(f"{s['id']}: unknown transition {s.get('transitionIn')}")
    for p in s['props']:
        if p['kind'] not in KINDS:
            ERRORS.append(f"{s['id']}: unknown prop kind {p['kind']}")
        if p['kind'] in CALLOUTS | {'beam'} and 'at' not in p:
            ERRORS.append(f"{s['id']}: {p['kind']} has no cue, so it would show before its word is spoken")
        if p['kind'] in CALLOUTS:
            if not p.get('text'):
                ERRORS.append(f"{s['id']}: {p['kind']} has no text")
            elif p['text'] not in s['narration']:
                ERRORS.append(f"{s['id']}: {p['kind']} text {p['text']!r} is not in the narration")
        if p['kind'] not in GROUNDED | CALLOUTS | {'beam', 'crowd', 'passcar', 'passbike', 'passpigeon', 'passwalker'} and p['y'] > 0.6:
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
# background runs are counted per group in build_storyboard.py (the pieces of a group share a setting)

# richness: every scene needs at least two props tied to its sentence (see the skills' Richness rule)
for s in scenes:
    if len(s.get('props', [])) < 2:
        WARN.append(f"{s['id']}: only {len(s.get('props', []))} prop(s); add props that match the sentence")

# chapter breaks and flashes: a few, so they stay events
blacks = [s['id'] for s in scenes if s['transitionIn'] == 'black']
flashes = [s['id'] for s in scenes if s['transitionIn'] == 'flash']
if len(blacks) > 8:
    WARN.append(f"{len(blacks)} fades to black; the reference uses about one every four minutes")
allowed_flashes = int(SB['durationSec'] / 45) + 2  # retention guidance: one pattern interrupt about every 45 s
if len(flashes) > allowed_flashes:
    WARN.append(f"{len(flashes)} flashes; about one per 45 s is the guide ({allowed_flashes} for this length)")
for s in scenes:
    if s['transitionIn'] == 'black' and s is scenes[0]:
        ERRORS.append(f"{s['id']}: the first scene cannot fade in from black on a chapter break")

# captions are matched to the picture by time (Subtitles.tsx), not by scene index: scenes may merge,
# so check that the captions cover the whole duration instead
if SB['segments'] and abs(SB['segments'][-1]['end'] - SB['durationSec']) > 0.5:
    ERRORS.append(f"captions end at {SB['segments'][-1]['end']}s but the video is {SB['durationSec']}s")

# duration matches the audio
audio = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                              'public/' + SB['audioSrc']], capture_output=True, text=True).stdout)
if abs(audio - SB['durationSec']) > 0.5:
    ERRORS.append(f"storyboard length {SB['durationSec']}s differs from the audio {audio:.2f}s")

props_total = sum(len(s['props']) for s in scenes)
cued = sum(1 for s in scenes for p in s['props'] if 'at' in p)
print(f"scenes: {len(scenes)}  captions: {len(SB['segments'])}  duration: {SB['durationSec']}s  props: {props_total} ({cued} cued to a word)")
kinds_used = {}
for s in scenes:
    for p in s['props']:
        if p['kind'] in CALLOUTS | {'beam'}:
            kinds_used[p['kind']] = kinds_used.get(p['kind'], 0) + 1
print(f"transitions: cut {sum(1 for s in scenes if s['transitionIn']=='cut')}, black {len(blacks)}, flash {len(flashes)}  callouts: {kinds_used}")
for w in WARN:
    print('warning:', w)
for e in ERRORS:
    print('ERROR:', e)
print('OK: all checks pass' if not ERRORS else f'{len(ERRORS)} errors')
sys.exit(1 if ERRORS else 0)
