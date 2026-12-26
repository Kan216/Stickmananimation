# Turns an episode's shot plan into what Remotion and the sound mix read.
#   python3 .claude/skills/burmese-mystery-video/scripts/build_episode.py <slug> [--draft]
#
# Reads   episodes/<slug>/shots.json          the plan (see references/shot-plan.md)
#         episodes/<slug>/sounds.json         sound roles -> files, with licences
#         episodes/<slug>/assets.json         pictures and clips, with licences
#         public/mystery/<slug>/timings.json  from align.py (not needed if shots use "dur")
# Writes  public/mystery/<slug>/episode.json, mix.json and captions.srt
#
# Stops on errors. --draft allows stand-in sounds and turns pacing problems into notes.
import json, os, re, sys

slug = sys.argv[1]
draft = '--draft' in sys.argv
SRC, OUT = f'episodes/{slug}', f'public/mystery/{slug}'
os.makedirs(OUT, exist_ok=True)


def load(path, default=None):
    if not os.path.exists(path):
        if default is None:
            raise SystemExit(f'missing {path}')
        return default
    return json.load(open(path, encoding='utf-8'))


plan = load(f'{SRC}/shots.json')
sounds = load(f'{SRC}/sounds.json', {})
assets = load(f'{SRC}/assets.json', {})
timings = load(f'{OUT}/timings.json', {})
sents = timings.get('sentences', [])
runs = timings.get('runs', [])
errors, notes = [], []
CONTROL = {'say', 'dur', 'sfx', 'hush', 'sequence'}
TIMED = {'at', 'sinkAt', 'eventAt'}


def speech(a, b):
    """Seconds of actual speech between two times: pauses do not count."""
    return sum(max(0, min(b, y) - max(a, x)) for x, y in runs)


def phrase_time(phrase, shot_id, first, last):
    """When a phrase is spoken: found in the shot's sentences, placed by its share of the characters."""
    for s in sents[first:last + 1]:
        i = s['text'].find(phrase)
        if i < 0:
            continue
        want = speech(s['start'], s['end']) * len(s['text'][:i].replace(' ', '')) / max(1, len(s['text'].replace(' ', '')))
        for x, y in runs:
            x, y = max(x, s['start']), min(y, s['end'])
            if y <= x:
                continue
            if want <= y - x:
                return x + want
            want -= y - x
        return s['start']
    errors.append(f'{shot_id}: "{phrase}" is not in the narration of this shot')
    return None


def resolve(value, shot_id, start, say, length, spare):
    """'@phrase' or '@phrase+0.3' -> seconds from the start of the shot."""
    m = re.fullmatch(r'@(.+?)([+-]\d+(?:\.\d+)?)?', value)
    if not say:
        errors.append(f'{shot_id}: "{value}" needs a "say" range')
        return 0
    at = phrase_time(m.group(1), shot_id, *say)
    at = round(max(0, (at or start) - start + float(m.group(2) or 0)), 3)
    if at > length - spare:
        errors.append(f'{shot_id}: "{value}" comes {at:.1f} s in, but the shot is {length:.1f} s long; too late to take in')
    return at


def walk(node, *where):
    if isinstance(node, list):
        return [walk(n, *where) for n in node]
    if isinstance(node, dict):
        return {k: resolve(v, *where) if k in TIMED and isinstance(v, str) else walk(v, *where) for k, v in node.items()}
    return node


shots, cues, hushes, clock = [], [], [], 0.0
for i, p in enumerate(plan['shots']):
    sid = p.setdefault('id', f's{i + 1:02d}')
    say = p.get('say')
    if say is not None:
        say = [say, say] if isinstance(say, int) else say
        if not sents:
            raise SystemExit(f'{sid} uses "say" but there is no timings.json; run align.py {slug} first')
        if say[1] >= len(sents):
            raise SystemExit(f'{sid}: sentence {say[1]} does not exist; the last is {len(sents) - 1}')
        part = p.get('part', [0, 1])  # several shots may share one long sentence
        a, b = sents[say[0]]['start'], sents[say[1]]['end']
        start, end = a + (b - a) * part[0], a + (b - a) * part[1]
        if i == 0:
            start = 0.0
    else:
        start, end = clock, clock + p['dur']
    if abs(start - clock) > 0.05:
        errors.append(f'{sid}: starts at {start:.2f} s but the shot before ends at {clock:.2f} s')
    start, clock = clock, end
    body = walk({k: v for k, v in p.items() if k not in CONTROL | {'part'}}, sid, start, say, end - start, 0.8)
    shots.append({**body, 'start': round(start, 3), 'end': round(end, 3)})
    for c in walk(p.get('sfx', []), sid, start, say, end - start, 0.2):
        cues.append({'shot': sid, 'role': c['role'], 'at': round(start + c.get('at', 0), 3), 'until': round(end, 3), 'gain': c.get('gain', 0)})
    if p.get('hush'):  # the music drops away for this long before the shot, and comes back on its first frame
        hushes.append({'from': round(max(0, start - p['hush']), 3), 'to': round(start, 3)})

total = max(clock, timings.get('durationSec', 0)) if any('say' in p for p in plan['shots']) else clock
shots[-1]['end'] = round(total, 3)
by_id = {s['id']: s for s in shots}
if len(by_id) != len(shots):
    errors.append('two shots share an id')

# --- pictures and sounds must exist and have a known licence ---


def used_files(node):
    if isinstance(node, dict):
        for k, v in node.items():
            if k in ('src', 'front', 'scan') and isinstance(v, str):
                yield v
            else:
                yield from used_files(v)
    elif isinstance(node, list):
        for n in node:
            yield from used_files(n)


for f in sorted(set(used_files(shots)) | set(used_files(plan.get('thumb', {})))):
    if not os.path.exists(f'public/{f}'):
        errors.append(f'picture not found: public/{f}')
    info = assets.get(os.path.basename(f))
    if not info or not info.get('licence') or not info.get('source'):
        errors.append(f'{os.path.basename(f)}: no source and licence in {SRC}/assets.json')

music = []
for m in plan.get('music', []):
    a = by_id[m['from']]['start'] if 'from' in m else 0
    b = by_id[m['to']]['end'] if 'to' in m else total
    music.append({'role': m['role'], 'start': a, 'end': b, 'gain': m.get('gain', 0), 'offset': m.get('offset', 0)})
for role in sorted({c['role'] for c in cues} | {m['role'] for m in music}):
    s = sounds.get(role)
    if not s:
        errors.append(f'sound role "{role}" is not in {SRC}/sounds.json')
        continue
    if not os.path.exists(s['file']):
        errors.append(f'sound not found: {s["file"]}')
    if s.get('standin'):
        (notes if draft else errors).append(f'"{role}" is still a stand-in sound')
    elif not s.get('licence') or not s.get('source'):
        errors.append(f'sound "{role}": no source and licence')

# --- pacing and variety ---
pace = notes if draft else errors
lens = [s['end'] - s['start'] for s in shots]
for s, n in zip(shots, lens):
    if n < 0.8:
        pace.append(f'{s["id"]}: {n:.1f} s is too short to read')
    if n > (9.5 if s['type'] in ('board', 'timeline', 'map', 'world') else 7):
        pace.append(f'{s["id"]}: {n:.1f} s on one {s["type"]} picture; split it')
    if s['type'] in ('document', 'photo', 'clip', 'world') and not (s.get('credit') or s.get('recreated')):
        errors.append(f'{s["id"]}: say where the picture comes from ("credit") or mark it "recreated"')
story = {p['id']: p.get('sequence') for p in plan['shots']}  # one event told in several shots may stay in one place
for a, b, c in zip(shots, shots[1:], shots[2:]):
    if story[a['id']] and story[a['id']] == story[b['id']] == story[c['id']]:
        continue
    if a['type'] == b['type'] == c['type'] and a['type'] not in ('photo', 'clip'):
        pace.append(f'{a["id"]}-{c["id"]}: three {a["type"]} shots in a row')
if len(plan['title']) > 100:
    errors.append(f'title is {len(plan["title"])} characters; YouTube allows 100')

captions = [{'start': s['start'], 'end': s['end'], 'text': s['text']} for s in sents]


def stamp(t):
    ms = round(t * 1000)
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


episode = {'slug': slug, 'title': plan['title'], 'fps': 30, 'width': 1920, 'height': 1080, 'durationSec': round(total, 3),
           'shots': shots, 'captions': captions, 'burnCaptions': plan.get('burnCaptions', False), 'thumb': plan.get('thumb')}
for n in notes:
    print('note:', n)
if errors:
    print(f'\n{len(errors)} problem(s):')
    for e in errors:
        print(' -', e)
    raise SystemExit(1)
json.dump(episode, open(f'{OUT}/episode.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'durationSec': round(total, 3), 'voice': timings.get('voice'), 'cues': cues, 'music': music, 'hushes': hushes}, open(f'{OUT}/mix.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if captions:
    open(f'{OUT}/captions.srt', 'w', encoding='utf-8').write('\n'.join(f'{i}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}\n' for i, c in enumerate(captions, 1)))
# Lines for the video's description. CC BY asks for the author, the licence, a link and a word on changes.
owed = []
for name in sorted({os.path.basename(f) for f in used_files(shots)} | {os.path.basename(f) for f in used_files(plan.get('thumb', {}))}):
    a = assets[name]
    if 'own work' not in a['licence']:
        owed.append(f'{a.get("author", "unknown")} ({a["licence"]}{"" if re.search("public domain|CC0", a["licence"], re.I) else ", cropped and recoloured"}): {a["source"]}')
owed += sorted({f'{sounds[r].get("author", "")} ({sounds[r]["licence"]}): {sounds[r]["source"]}'
                for r in {c['role'] for c in cues} | {m['role'] for m in music}
                if r in sounds and not re.search('own work|CC0', sounds[r].get('licence', ''), re.I)})
open(f'{OUT}/credits.txt', 'w', encoding='utf-8').write('\n'.join(owed) + '\n')
kinds = {}
for s in shots:
    kinds[s['type']] = kinds.get(s['type'], 0) + 1
print(f'OK: {len(shots)} shots, {total:.1f} s, average {sum(lens) / len(lens):.1f} s a shot, {len(cues)} sound cues, {kinds}')
