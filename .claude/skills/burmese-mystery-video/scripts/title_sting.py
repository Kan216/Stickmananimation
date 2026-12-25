# Renders the 4-second title sting with HyperFrames, on this machine and with no account.
#   python3 .claude/skills/burmese-mystery-video/scripts/title_sting.py <slug> "<title>" ["<small line above>"]
# Writes public/mystery/<slug>/title-sting.mp4 and lists it in the episode's assets.json.
# In the plan: {"dur": 4, "type": "clip", "src": "mystery/<slug>/title-sting.mp4", "natural": true, "recreated": false, "credit": " "}
import glob, html, json, os, shutil, subprocess, sys

VERSION = '0.10.70'  # pinned: the composition is tested with this one
slug, title = sys.argv[1], sys.argv[2]
kicker = sys.argv[3] if len(sys.argv) > 3 else ''
here = os.path.dirname(os.path.abspath(__file__))
work = os.path.abspath(f'out/mystery/{slug}/title-sting')
os.makedirs(f'{work}/assets', exist_ok=True)
N = 'node_modules'
for src, name in [(f'{N}/gsap/dist/gsap.min.js', 'gsap.min.js'),
                  (f'{N}/@fontsource/noto-serif-myanmar/files/noto-serif-myanmar-myanmar-900-normal.woff2', 'title.woff2'),
                  (f'{N}/@fontsource/noto-sans-myanmar/files/noto-sans-myanmar-myanmar-500-normal.woff2', 'text.woff2'),
                  *[(f'public/mystery-kit/{t}.webp', f'{t}.webp') for t in ('lacquer', 'gold', 'wash')]]:
    shutil.copy(src, f'{work}/assets/{name}')
size = 190 if len(title) <= 16 else 150 if len(title) <= 24 else 112
page = open(f'{here}/../assets/title-sting/index.html', encoding='utf-8').read()
for k, v in (('SIZE', str(size)), ('TITLE', html.escape(title)), ('KICKER', html.escape(kicker))):
    page = page.replace('{{' + k + '}}', v)
open(f'{work}/index.html', 'w', encoding='utf-8').write(page)
env = {**os.environ, 'DO_NOT_TRACK': '1', 'HYPERFRAMES_NO_TELEMETRY': '1'}
shell = sorted(glob.glob('/opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell'))
if shell:
    env['PRODUCER_HEADLESS_SHELL_PATH'] = shell[-1]
    env['HYPERFRAMES_BROWSER_PATH'] = '/opt/pw-browsers/chromium'
out = os.path.abspath(f'public/mystery/{slug}/title-sting.mp4')
os.makedirs(os.path.dirname(out), exist_ok=True)
r = subprocess.run(['npx', '--yes', f'hyperframes@{VERSION}', 'render', '-o', out], cwd=work, env=env, capture_output=True, text=True)
if r.returncode or not os.path.exists(out):
    raise SystemExit((r.stdout + r.stderr)[-3000:])
path = f'episodes/{slug}/assets.json'
assets = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
assets['title-sting.mp4'] = {'source': 'made with title_sting.py', 'author': 'this channel', 'licence': 'own work'}
json.dump(assets, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out)
