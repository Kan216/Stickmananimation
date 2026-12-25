# Downloads the channel's sound library once, and searches it.
#   python3 .claude/skills/burmese-mystery-video/scripts/get_sounds.py             download (about 230 MB)
#   python3 .claude/skills/burmese-mystery-video/scripts/get_sounds.py paper wood  search
#
# Everything here is CC0: free for a channel that earns money, no credit needed. Versions and
# checksums are pinned, and only audio files are taken out of the packages; no code is run.
# Files go to .cache/mystery-sounds/ (not committed).
import base64, hashlib, io, json, os, subprocess, sys, tarfile, urllib.request
from sound_kit import LIB

NPM = 'https://registry.npmjs.org'
PACKS = [
    ('fx', f'{NPM}/@fastmotion/sfx/-/sfx-0.7.0.tgz', 'HsjnggdW4k6iZWdWO1Pu1N2jGZm+h7nEI8u7zry20z0G8ftqa7U2R5FEy02jtCbKR3Z+S3cRDS+rCxHPPu2PHQ==', 'SFX Kit by Wyzowl', 'https://github.com/wyzowl/sfx-kit'),
    ('world', f'{NPM}/game-sound-effects/-/game-sound-effects-0.2.5.tgz', 'xDWIZOGOelE/BcsYra4cHv4xZxznXAFlvC4UtQLTHpQ1dUmyQtOsMt0c/S6McVIFMxfx/VKOSMh7qVa0Ednm8g==', 'Kenney, OpenGameArt and FSD50K authors', 'https://www.npmjs.com/package/game-sound-effects'),
    ('players1', f'{NPM}/@minicut/music-samples-1/-/music-samples-1-1.0.0.tgz', 'DIUjmXIgTzib3fxJ4sHPWRfDsabTB/ye+DY3o0rb/wABJPyKmoWFsY6pDMICWDwNq3bVhJx/UpuJ9BViWxrZcg==', 'VSCO 2 CE by Sam Gossner', 'https://github.com/sgossner/VSCO-2-CE'),
    ('players2', f'{NPM}/@minicut/music-samples-2/-/music-samples-2-1.0.0.tgz', 'TETf6WB3y8GYYPDMOE9NWZjXsg4coqSOfr/5USmDjRxztzfD6Kf5obuZlKy5IKbKrjhLwyaWUKr6p9wy3tIeIQ==', 'VSCO 2 CE by Sam Gossner', 'https://github.com/sgossner/VSCO-2-CE'),
]
AUDIO = ('.wav', '.mp3', '.flac', '.ogg')
index = f'{LIB}/library.json'


def fetch():
    items = []
    for name, url, want, author, page in PACKS:
        mark = f'{LIB}/{name}.json'
        if not os.path.exists(mark):
            data = urllib.request.urlopen(url, timeout=120).read()
            if base64.b64encode(hashlib.sha512(data).digest()).decode() != want:
                raise SystemExit(f'{url} does not match its checksum; not used')
            mine, notes = [], {}
            with tarfile.open(fileobj=io.BytesIO(data)) as tar:
                for m in tar:
                    rel = m.name.split('/', 1)[-1]
                    if name == 'fx' and rel == 'sounds.json':
                        listed = json.load(tar.extractfile(m))
                        notes = {s['file']: s for s in (listed if isinstance(listed, list) else listed['sounds'])}
                    if not m.isfile() or not rel.lower().endswith(AUDIO) or '..' in rel or rel.startswith('/'):
                        continue
                    path = f'{LIB}/{name}/{rel}'
                    os.makedirs(os.path.dirname(path), exist_ok=True)
                    open(path, 'wb').write(tar.extractfile(m).read())
                    mine.append(rel)
            out = []
            for rel in sorted(mine):
                s = notes.get(rel, {})
                out.append({'id': os.path.splitext(os.path.basename(rel))[0], 'file': f'{LIB}/{name}/{rel}', 'seconds': s.get('duration'), 'sync': (s.get('sync') or {}).get('at'),
                            'about': s.get('description', ''), 'useFor': s.get('useFor', []), 'source': page, 'author': author, 'licence': 'CC0 1.0'})
            json.dump(out, open(mark, 'w'), indent=0)
        items += json.load(open(mark))
        print(f'{name}: ready', flush=True)
    json.dump(items, open(index, 'w'), indent=0)
    print(f'{len(items)} recordings in {LIB}')


def seconds(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
    return float(r or 0)


if __name__ == '__main__':
    os.makedirs(LIB, exist_ok=True)
    words = [w.lower() for w in sys.argv[1:]]
    if not os.path.exists(index) or not words:
        fetch()
    if words:
        found = [s for s in json.load(open(index)) if '/players' not in s['file'] and all(w in f'{s["file"]} {s["about"]} {" ".join(s["useFor"])}'.lower() for w in words)]
        for s in found[:60]:
            print(f'{s["seconds"] or seconds(s["file"]):6.2f} s  {s["file"][len(LIB) + 1:]}  {s["about"]}')
        print(f'{len(found)} found')
