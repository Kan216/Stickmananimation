# Finds real photographs on Wikimedia Commons and fetches the ones chosen.
#   python3 .claude/skills/burmese-mystery-video/scripts/find_photos.py <slug> search "Mingun bell" "Tsar bell" ...
#   python3 .claude/skills/burmese-mystery-video/scripts/find_photos.py <slug> get "Mingun Bell 1873.jpg" ...
#
# search lists size, licence, author and date, and keeps the list in out/mystery/<slug>/photos.json.
# get saves the picture in public/mystery/<slug>/ and writes its source and licence into
# episodes/<slug>/assets.json. Only public domain, CC0 and CC BY are fetched: share-alike and
# non-commercial terms do not suit a monetised video.
#
# The site asks for one request at a time and limits busy addresses, so this waits when told to.
# Needs commons.wikimedia.org and upload.wikimedia.org in the environment's allowed hosts.
import html, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.parse

slug, what, names = sys.argv[1], sys.argv[2], sys.argv[3:]
LIST = f'out/mystery/{slug}/photos.json'
SIZES = [1920, 1280, 960, 500]  # the site only serves its standard widths
# The robot policy asks for a way to reach whoever runs this. Only ever an address the user agreed to share.
AGENT = 'video-research/1.0' + (f' ({os.environ["PHOTO_CONTACT"]})' if os.environ.get('PHOTO_CONTACT') else '')
os.makedirs(os.path.dirname(LIST), exist_ok=True)
found = json.load(open(LIST, encoding='utf-8')) if os.path.exists(LIST) else {}


def fetch(url, out):
    head, body = tempfile.mktemp(), tempfile.mktemp()  # a refusal must not be left looking like a picture
    for _ in range(12):
        p = subprocess.run(['curl', '-sS', '-m', '60', '-A', AGENT, '-D', head, '-o', body,
                            '-w', '%{http_code}', url], capture_output=True, text=True)
        if p.stdout == '200':
            shutil.move(body, out)
            time.sleep(3)
            return True
        if os.path.exists(body) and 'robot policy' in open(body, encoding='utf-8', errors='replace').read(20000):
            sys.exit('  The site says these requests do not follow its robot policy (https://w.wiki/4wJS).\n'
                     '  Do not retry. Ask the user to download the picture, or for a contact address they\n'
                     '  agree to share with the site, and set it in PHOTO_CONTACT.')
        if p.stdout != '429':
            print('  refused:', p.stdout, p.stderr.strip()[:120])
            return False
        m = re.search(r'retry-after: (\d+)', open(head).read(), re.I)
        time.sleep((int(m[1]) if m else 20) + 2)
    print('  still busy, try again later')
    return False


def plain(meta, key):
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', meta.get(key, {}).get('value', '')))).strip()


if what == 'search':
    for q in names:
        url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(
            action='query', generator='search', gsrsearch=q + ' filetype:bitmap', gsrnamespace=6, gsrlimit=15,
            prop='imageinfo', iiprop='url|size|extmetadata', format='json',
            iiextmetadatafilter='LicenseShortName|Artist|DateTimeOriginal|ImageDescription'))
        tmp = tempfile.mktemp()
        print('==', q, flush=True)
        answer = {}
        for _ in range(8):
            answer = json.load(open(tmp, encoding='utf-8')) if fetch(url, tmp) else {'error': {'info': 'no answer'}}
            if 'too busy' not in answer.get('error', {}).get('info', ''):
                break
            time.sleep(25)
        if 'error' in answer:
            print('  the site said:', answer['error'].get('info', '')[:160])
            continue
        pages = answer.get('query', {}).get('pages', {})
        if not pages:
            print('  nothing found, try fewer or other words')
        for x in sorted(pages.values(), key=lambda x: x['index']):
            i = x['imageinfo'][0]
            m = i.get('extmetadata', {})
            t = x['title'][5:]
            found[t] = {'width': i['width'], 'height': i['height'], 'licence': plain(m, 'LicenseShortName'),
                        'author': plain(m, 'Artist')[:80], 'date': plain(m, 'DateTimeOriginal')[:30],
                        'about': plain(m, 'ImageDescription')[:160], 'source': i['descriptionurl'], 'url': i['url'].split('?')[0]}
            f = found[t]
            print(f'  {t} | {f["width"]}x{f["height"]} | {f["licence"]} | {f["author"][:30]} | {f["date"]} | {f["about"][:70]}', flush=True)
        json.dump(found, open(LIST, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
elif what == 'get':
    book = f'episodes/{slug}/assets.json'
    assets = json.load(open(book, encoding='utf-8')) if os.path.exists(book) else {}
    for t in names:
        f = found.get(t)
        if not f:
            sys.exit(f'{t}: search for it first')
        if not re.match(r'(public domain|pd|cc0|cc by \d)', f['licence'], re.I):
            print(f'{t}: "{f["licence"]}" does not suit a monetised video, not fetched')
            continue
        name = re.sub(r'[^\w.\-]+', '_', t)
        width = next((w for w in SIZES if w < f['width']), None)
        url = f['url'] if width is None else f['url'].replace('/commons/', '/commons/thumb/') + f'/{width}px-' + f['url'].rsplit('/', 1)[1]
        if fetch(url, f'public/mystery/{slug}/{name}'):
            assets[name] = {'source': f['source'], 'author': ', '.join(x for x in (f['author'], f['date']) if x), 'licence': f['licence']}
            json.dump(assets, open(book, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            print(f'{name}: {width or f["width"]} wide, {f["licence"]}', flush=True)
else:
    sys.exit('search or get?')
