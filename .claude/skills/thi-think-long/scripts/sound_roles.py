# Fills episodes/<slug>/sounds.json with every sound role its shots.json uses, from the list shared by all episodes
# (references/sound-roles.json: role -> CC0 file and its settings). Roles the episode already has are kept.
#   python3 .claude/skills/thi-think-long/scripts/sound_roles.py <slug>
import json, os, sys
slug = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
roles = json.load(open(f'{here}/../references/sound-roles.json', encoding='utf-8'))
path = f'episodes/{slug}/sounds.json'
have = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
plan = json.load(open(f'episodes/{slug}/shots.json', encoding='utf-8'))
used = {x['role'] for s in plan['shots'] for x in s.get('sfx', [])} | {m['role'] for m in plan['music']}
out = {'_mix': have.get('_mix', {'fx': 3, 'voicePitch': 1, 'voiceSpeed': 0.9})}
for r in sorted(used):
    if r in have: out[r] = have[r]
    elif r in roles: out[r] = {k: v.replace('<slug>', slug) if isinstance(v, str) else v for k, v in roles[r].items()}
    else: print('no such role:', r)
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(out) - 1} roles in {path}')
