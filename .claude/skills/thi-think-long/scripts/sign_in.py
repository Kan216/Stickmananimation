# Signs in to the YouTube channel the user picks.
#   python3 .claude/skills/thi-think-long/scripts/sign_in.py
#       prints the link to send. The user picks the channel; the last page cannot be reached, which is
#       normal, and they paste its whole address back.
#   ... --address '<what they pasted>'
#       finishes the sign-in and prints the channel's name to read back to them. The code in it works
#       once and for a few minutes, so do this at once.
# The client comes from the environment or a file: see google_client.py.
# The client json and the token are secret: never print, repeat or commit them.
import argparse, json, os, secrets, urllib.error, urllib.parse, urllib.request
from google_client import Client, add_arguments

ap = argparse.ArgumentParser()
ap.add_argument('--address')
add_arguments(ap)
a = ap.parse_args()
os.umask(0o077)
os.makedirs(os.path.dirname(a.token), exist_ok=True)
pending, BACK = os.path.dirname(a.token) + '/state', 'http://localhost:8765/oauth2callback'
client = Client(a)

if not a.address:
    state = secrets.token_urlsafe(16)
    open(pending, 'w').write(state)
    print('https://accounts.google.com/o/oauth2/auth?' + urllib.parse.urlencode({
        'client_id': client.id, 'redirect_uri': BACK, 'response_type': 'code', 'access_type': 'offline',
        'scope': 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',
        'prompt': 'select_account consent', 'state': state}))
    raise SystemExit

q = {k: v[0] for k, v in urllib.parse.parse_qs(urllib.parse.urlparse(a.address.strip()).query).items()}
if 'code' not in q:
    raise SystemExit(f"no code in that address ({q.get('error', 'nothing after the question mark')}); send a new link")
if not os.path.exists(pending) or q.get('state') != open(pending).read():
    raise SystemExit('that address belongs to another link; send a new one')
try:
    got = client.exchange(code=q['code'], redirect_uri=BACK, grant_type='authorization_code')
except urllib.error.HTTPError as e:
    raise SystemExit(f"Google refused the sign-in: {json.load(e).get('error')}; send a new link")
json.dump({'refresh_token': got['refresh_token']}, open(a.token, 'w'))
os.remove(pending)
ask = urllib.request.Request('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,status&mine=true', headers={'Authorization': 'Bearer ' + got['access_token']})
for c in json.load(urllib.request.urlopen(ask, timeout=30)).get('items', []):
    print(f"{c['snippet']['title']} ({c['snippet'].get('customUrl')}), {c['statistics'].get('videoCount')} public videos, {c['statistics'].get('subscriberCount')} subscribers")
    if c['status'].get('longUploadsStatus') != 'allowed':
        print('No confirmed phone number yet: thumbnails will be refused until youtube.com/verify is done.')
print(f"The sign-in lasts {got.get('refresh_token_expires_in', 0) // 86400 or 'many'} days.")
