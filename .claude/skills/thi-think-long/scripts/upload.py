# Uploads a finished episode to the mystery channel, private until its publish time.
#   python3 .claude/skills/thi-think-long/scripts/upload.py <slug> --channel @handle --secret <client json> \
#       --publish-at 2026-12-27T13:00:00Z                     shows what would be sent, and sends nothing
#   ... --send                                                uploads; only after the user has said yes to all of it
#   upload.py <slug> --channel @handle --secret <client json> --status       how the uploaded video stands
#   upload.py <slug> --channel @handle --secret <client json> --thumbnail    sends the approved picture again
#
# Title, description and tags come from episodes/<slug>/youtube.md, the picture from
# out/mystery/<slug>/thumbnail.png. It stops if the sign-in belongs to another channel.
import argparse, datetime, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

ap = argparse.ArgumentParser()
ap.add_argument('slug')
ap.add_argument('--channel', required=True, help='handle the sign-in must belong to')
ap.add_argument('--secret', required=True)
ap.add_argument('--token', default='/root/.config/burmese-mystery-youtube/token.json')
ap.add_argument('--publish-at', default='', help='UTC, ending in Z')
ap.add_argument('--ai', choices=['yes', 'no'], default='no', help="YouTube's AI label; the user wants it off, so nothing is sent about it unless this is yes")
ap.add_argument('--send', action='store_true')
ap.add_argument('--status', action='store_true')
ap.add_argument('--thumbnail', action='store_true')
a = ap.parse_args()
later = a.status or a.thumbnail
if not later and not a.publish_at:
    ap.error('--publish-at is needed')

out = f'out/mystery/{a.slug}'
video, picture, receipt = f'{out}/{a.slug}.mp4', f'{out}/thumbnail.png', f'{out}/uploaded.json'
notes = open(f'episodes/{a.slug}/youtube.md', encoding='utf-8').read()
part = lambda name: re.search(rf'^## {name}\n(.*?)(?=^## |\Z)', notes, re.M | re.S)[1].strip()
client = json.load(open(a.secret))
client = client.get('web') or client['installed']


def call(url, data=None, method=None, **headers):
    return urllib.request.urlopen(urllib.request.Request(url, data=data, method=method, headers=headers), timeout=300)


def token():
    form = {'client_id': client['client_id'], 'client_secret': client['client_secret'], 'grant_type': 'refresh_token',
            'refresh_token': json.load(open(a.token))['refresh_token']}
    return 'Bearer ' + json.load(call(client['token_uri'], urllib.parse.urlencode(form).encode()))['access_token']


key = token()
channel = json.load(call('https://www.googleapis.com/youtube/v3/channels?part=snippet,status&mine=true', Authorization=key))['items'][0]
handle = channel['snippet'].get('customUrl', '')
if handle.lower() != a.channel.lower():
    raise SystemExit(f'signed in to {handle}, not {a.channel}')

def thumbnail(video_id):
    try:
        call(f'https://www.googleapis.com/upload/youtube/v3/thumbnails/set?uploadType=media&videoId={video_id}', open(picture, 'rb').read(), Authorization=token(), **{'Content-Type': 'image/png'})
        print('thumbnail set')
    except urllib.error.HTTPError as e:
        reason = json.loads(e.read().decode())['error']['message']
        print(f'thumbnail refused ({e.code}): {reason}\nThe usual cause is a channel without a confirmed phone number: youtube.com/verify')


def status(video_id):
    v = json.load(call(f'https://www.googleapis.com/youtube/v3/videos?part=snippet,status,contentDetails,processingDetails&id={video_id}', Authorization=token()))['items'][0]
    print(f"https://youtu.be/{video_id}  {v['snippet']['title']}\n{v['contentDetails'].get('duration')} {v['contentDetails'].get('definition')}, {v['status']}\nprocessing: {v.get('processingDetails', {}).get('processingStatus')}")


if later:
    video_id = json.load(open(receipt))['id']
    if a.thumbnail:
        thumbnail(video_id)
    status(video_id)
    raise SystemExit

title, description, tags = part('Title'), part('Description'), [t.strip() for t in part('Tags').split(',')]
when = datetime.datetime.strptime(a.publish_at, '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=datetime.timezone.utc)

wrong = []
if len(title) > 100: wrong.append(f'the title has {len(title)} characters; 100 at most')
if len(description.encode()) > 5000: wrong.append(f'the description has {len(description.encode())} bytes; 5000 at most')
if re.search('[<>]', title + description): wrong.append('YouTube refuses < and > in the title and description')
if sum(len(t) + 2 * (' ' in t) + 1 for t in tags) > 500: wrong.append('the tags are over 500 characters')
if os.path.getsize(picture) > 2 * 1024 * 1024: wrong.append('the thumbnail is over 2 MB')
if when < datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(minutes=20): wrong.append('the publish time is past, or too close to upload in time')
if os.path.exists(receipt): wrong.append(f'already uploaded: {open(receipt).read()}')

print(f"channel      {channel['snippet']['title']} ({handle})")
print(f"video        {video}, {os.path.getsize(video) / 1e6:.0f} MB")
print(f"title        {title} ({len(title)} characters)")
print(f"goes public  {when:%a %d %b %H:%M} UTC, {when + datetime.timedelta(hours=7):%a %d %b %H:%M} in Thailand")
print(f"AI label     {'on' if a.ai == 'yes' else 'off'}\ntags         {', '.join(tags)}\n\n{description}\n")
if channel['status'].get('longUploadsStatus') != 'allowed':
    print('This channel has not confirmed a phone number (youtube.com/verify), so YouTube may refuse the thumbnail.')
if wrong:
    raise SystemExit('Not ready:\n - ' + '\n - '.join(wrong))
if not a.send:
    raise SystemExit('Nothing sent. Add --send once the user has approved all of the above.')

size = os.path.getsize(video)
about = {'snippet': {'title': title, 'description': description, 'tags': tags, 'categoryId': '27', 'defaultLanguage': 'my', 'defaultAudioLanguage': 'my'},
         'status': {'privacyStatus': 'private', 'publishAt': a.publish_at, 'selfDeclaredMadeForKids': False}}
if a.ai == 'yes':
    about['status']['containsSyntheticMedia'] = True
session = call('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', json.dumps(about).encode(),
               Authorization=key, **{'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)}).headers['Location']
STEP, at, tries, done = 32 * 1024 * 1024, 0, 0, None
with open(video, 'rb') as f:
    while done is None:
        f.seek(at)
        block = f.read(STEP) if tries == 0 else b''  # after a fault, first ask how much arrived
        span = f'bytes {at}-{at + len(block) - 1}/{size}' if block else f'bytes */{size}'
        try:
            done = json.load(call(session, block, 'PUT', **{'Content-Range': span}))
        except urllib.error.HTTPError as e:
            if e.code == 308:
                at, tries = int(e.headers['Range'].split('-')[1]) + 1 if e.headers.get('Range') else 0, 0
                print(f'{at / size:.0%} sent', flush=True)
                continue
            if e.code < 500 or tries > 5:
                raise SystemExit(f'upload refused ({e.code}): {e.read().decode(errors="replace")[:500]}')
            tries += 1
            time.sleep(2 ** tries)
        except OSError as e:
            tries += 1
            if tries > 6:
                raise SystemExit(f'upload stopped at {at / size:.0%}: {e}')
            time.sleep(2 ** tries)
json.dump({'id': done['id'], 'channel': handle, 'publishAt': a.publish_at}, open(receipt, 'w'))
print(f"uploaded: https://youtu.be/{done['id']}")
thumbnail(done['id'])
status(done['id'])
