# Short ways to write a shot plan. An episode's plan is a small Python file, episodes/<slug>/plan.py:
#
#   import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
#   from plan_kit import *
#   sh('a01', 0, WORLD, set='glass', in_='dip', eventAt='@ကွဲ', sfx=[('glass-break', '@ကွဲ')])
#   sh('a02', 1, 'number', [0, .45], value=90, unit='တန်ကျော်', label='...', sfx=[('sub-hit', 0.2)])
#   save('<slug>', title='...', music=[('music-dread', 'a01', 'a08', 0, 0)])
#
# Run it from the repo root; it writes episodes/<slug>/shots.json. episodes/mingun-bell/plan.py is a full example.
import json

S, WORLD = [], 'world'


def sh(id, say, type, part=None, sfx=(), **fields):
    """One shot. say: sentence number, [first, last], or {'dur': seconds}. part: share of that range.
    A field that is a Python word takes a trailing underscore: in_, from_. sfx: (role, when[, dB])."""
    shot = {'id': id, **(say if isinstance(say, dict) else {'say': say})}
    if part:
        shot['part'] = part
    shot['type'] = type
    shot.update({k.rstrip('_'): v for k, v in fields.items()})
    if type in ('world', 'document'):
        shot.setdefault('recreated', True)  # drawn, so it carries the "recreation" label
    if sfx:
        shot['sfx'] = [dict(zip(('role', 'at', 'gain'), x)) for x in sfx]
    S.append(shot)


def cam(start, end, look, look_to=None):
    """A camera move in a 3D place: from one point to another, looking at a third."""
    return {'from': start, 'to': end, 'look': look, **({'lookTo': look_to} if look_to else {})}


def T(*lines):
    """Large words: (text, when[, True for the gold line])."""
    return [dict(zip(('text', 'at', 'hot'), x)) for x in lines]


def save(slug, title, music, subtitles=True, **top):
    """music: (role, first shot, last shot, dB, seconds into the track)."""
    plan = {'title': title, 'burnCaptions': subtitles, 'shots': S,
            'music': [dict(zip(('role', 'from', 'to', 'gain', 'offset'), m)) for m in music], **top}
    json.dump(plan, open(f'episodes/{slug}/shots.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'{len(S)} shots; sounds needed:', ', '.join(sorted({x['role'] for s in S for x in s.get('sfx', [])})))
